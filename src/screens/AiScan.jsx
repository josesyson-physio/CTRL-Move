import { useEffect, useRef, useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { cameraSupported, engineAvailable, frameToCanvas, getPose, loadImageFile, openCamera, stopStream, thumbnail } from '../lib/pose.js';
import { LIVE_URL } from '../lib/config.js';
import { analyzeFront, analyzeSide, bandOf, cvaFrom, describe, detectView, findings, median, NORMS, scoreLabel, scoreScan, scoreTone } from '../lib/posture.js';
import { playLink } from '../data/routines.js';
import { beep, buzz, say, unlockAudio } from '../lib/coach.js';
import { Icon, Ring, TopBar } from '../components/ui.jsx';
import PoseOverlay, { drawLive, TONE_COLOR } from '../components/PoseOverlay.jsx';
import { MOVES } from '../data/routines.js';

const VIEW_TEXT = {
  side: { title: 'Side view', how: 'Stand side-on to the camera, arms relaxed, looking straight ahead. Stand as you normally do; don\u2019t correct yourself.' },
  front: { title: 'Front view', how: 'Face the camera, feet hip-width apart, arms by your sides, looking straight ahead.' },
};

const REF = {
  headForward: 'Normal: under 12°', trunk: 'Aligned: within 5°', knee: 'Neutral: within 5°',
  headTilt: 'Normal: within 3°', shoulderLevel: 'Level: within 2° (clinic photos: 1°)', hipLevel: 'Level: within 2°',
  cva: 'Typical: 50° or more',
};

const round = (v, n = 1) => Math.round(v * 10 ** n) / 10 ** n;
const fmtDate = (ms) => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/* ================= hub + flow ================= */

export default function AiScan() {
  const { s } = useStore();
  const [step, setStep] = useState('intro');
  const [mode, setMode] = useState('self');
  const [subject, setSubject] = useState('');
  const [plan, setPlan] = useState('both');
  const [vi, setVi] = useState(0);
  const [shots, setShots] = useState({});
  const views = plan === 'both' ? ['side', 'front'] : [plan];

  const begin = () => { unlockAudio(); setShots({}); setVi(0); setStep('capture'); };
  const onCaptured = (view, data) => {
    const next = { ...shots, [view]: data };
    setShots(next);
    const i = views.indexOf(view);
    if (i < views.length - 1 && !next[views[i + 1]]) { setVi(i + 1); setStep('capture'); } else setStep('review');
  };

  if (step === 'capture') {
    return <Capture key={views[vi]} view={views[vi]} index={vi} total={views.length} mode={mode} onDone={(d) => onCaptured(views[vi], d)} onCancel={() => setStep(Object.keys(shots).length ? 'review' : 'intro')} />;
  }
  if (step === 'review') {
    return <Review shots={shots} views={views} mode={mode} subject={subject.trim()} onRetake={(v) => { setVi(views.indexOf(v)); setStep('capture'); }} onBack={() => setStep('intro')} />;
  }

  const mine = (s.aiScans || []).slice().reverse();
  return (
    <main className="screen">
      <TopBar title="AI Posture Scan" sub="On-device · photos never leave your phone" />

      <section className="card dark mx mt18 scan-hero">
        <div className="scan-hero-art" aria-hidden="true"><ScanArt /></div>
        <span className="eyebrow" style={{ color: 'var(--lime)' }}>Detect early</span>
        <h2 className="scan-hero-title">See your posture the way a physio does</h2>
        <p className="scan-hero-sub">The camera finds 33 points on your body and measures the angles physios measure on posture photos: how far your head sits forward, and whether your shoulders, head and hips are level.</p>
      </section>

      <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>Who are you scanning?</h2></div>
      <div className="seg-ctl small mx" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }} role="group" aria-label="Scan mode">
        <button className={mode === 'self' ? 'on' : ''} aria-pressed={mode === 'self'} onClick={() => setMode('self')}>Myself</button>
        <button className={mode === 'clinic' ? 'on' : ''} aria-pressed={mode === 'clinic'} onClick={() => setMode('clinic')}>Someone else</button>
      </div>
      {mode === 'clinic' && (
        <section className="card mx mt12 stack" style={{ gap: 10 }}>
          <div className="field">
            <label htmlFor="subj">Client name or code (optional)</label>
            <input id="subj" className="input" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={40} placeholder="e.g. Camp #24" />
          </div>
          <p className="sub" style={{ margin: 0, lineHeight: 1.5 }}>Camp and clinic mode: uses the back camera, adds physio tools for the CVA, and keeps these scans out of your own plan. Ask the person for consent before taking photos.</p>
        </section>
      )}

      <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>What to measure</h2></div>
      <section className="stack mx" style={{ gap: 10 }}>
        {[['both', 'Full scan', 'Side + front · about 1 minute', 'Head, upper body, knees, shoulders and hips'], ['side', 'Side only', 'Quickest · 30 seconds', 'Forward head and upper-body lean'], ['front', 'Front only', '30 seconds', 'Head tilt, shoulder and hip level']].map(([id, t, d, m]) => (
          <button key={id} className={'choice' + (plan === id ? ' on' : '')} aria-pressed={plan === id} onClick={() => setPlan(id)}>
            <span className="grow"><b>{t}</b><span>{m}</span></span>
            <span className="choice-min">{d.split(' · ')[0]}</span>
          </button>
        ))}
      </section>

      <section className="card mx mt14 setup-tips">
        <span className="eyebrow">Set up in 20 seconds</span>
        <ol>
          <li><b>Prop the phone upright</b> at chest height, about 2–3 metres away. Keep it level.</li>
          <li><b>Whole body in frame</b>, head to feet, in fitted clothes. Tie long hair back so your ear shows.</li>
          <li><b>Stand naturally.</b> The scan measures your usual posture, not your best one.</li>
        </ol>
      </section>

      <div className="mx mt18 stack" style={{ gap: 10 }}>
        <button className="btn ink block" onClick={begin}>
          <Icon name="scan" size={20} /> {cameraSupported() ? 'Start camera scan' : 'Start scan'}
        </button>
        <p className="sub" style={{ textAlign: 'center', margin: 0 }}>You can also upload photos on the next screen.</p>
      </div>

      {mine.length > 0 && (
        <>
          <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>Your scans</h2><Link to="/progress">Progress</Link></div>
          <section className="card list mx">
            {mine.slice(0, 12).map((x) => (
              <Link key={x.id} to={`/ai-scan/${x.id}`} className="routine-row">
                <span className={'score-chip ' + scoreTone(x.score)}>{x.score ?? '–'}</span>
                <span className="grow">
                  <b style={{ display: 'block', fontSize: 15 }}>{x.subject ? x.subject : 'My posture'}</b>
                  <span className="sub">{fmtDate(x.at)} · {Object.keys(x.views || {}).map((v) => VIEW_TEXT[v].title.split(' ')[0]).join(' + ')}{x.metrics && x.metrics.cva != null ? ' · CVA' : ''}</span>
                </span>
                <Icon name="next" size={18} width={2} />
              </Link>
            ))}
          </section>
        </>
      )}

      <p className="muted mx mt18" style={{ fontSize: 12, lineHeight: 1.5 }}>
        A screening tool, not a diagnosis. Camera angles are estimates; a physiotherapist can confirm them in person. <Link to="/science" style={{ fontWeight: 700 }}>The research behind it</Link>
      </p>
      <div className="spacer" />
    </main>
  );
}

function ScanArt() {
  return (
    <svg viewBox="0 0 160 160" width="100%" height="100%">
      <defs>
        <linearGradient id="sa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4FE3C1" /><stop offset="1" stopColor="#096D5D" /></linearGradient>
      </defs>
      <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="2" />
      <line x1="80" y1="10" x2="80" y2="150" stroke="rgba(255,255,255,.35)" strokeDasharray="4 5" />
      <g stroke="url(#sa)" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M92 40 L84 64 L82 98 L86 126 L84 146" />
        <path d="M84 64 L70 92 L74 112" />
      </g>
      <circle cx="96" cy="32" r="11" fill="url(#sa)" />
      {[[92, 40], [84, 64], [82, 98], [86, 126], [84, 146]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="4" fill="#fff" />)}
      <path d="M84 64 L96 32" stroke="#FFC857" strokeWidth="2.5" />
      <path d="M84 46 A 18 18 0 0 1 90 47" stroke="#FFC857" strokeWidth="2" fill="none" />
    </svg>
  );
}

/* ================= capture ================= */

function Capture({ view, index, total, mode, onDone, onCancel }) {
  const { s } = useStore();
  const video = useRef(null);
  const canvas = useRef(null);
  const live = useRef(true);
  const streamRef = useRef(null);
  const [phase, setPhase] = useState('loading'); // loading | ready | count | analyzing | error
  const [msg, setMsg] = useState('Starting the camera…');
  const [hint, setHint] = useState('');
  const [count, setCount] = useState(0);
  const [timer, setTimer] = useState(mode === 'clinic' ? 0 : 5);
  const [facing, setFacing] = useState(mode === 'clinic' ? 'environment' : 'user');
  const [camOk, setCamOk] = useState(cameraSupported());
  const [err, setErr] = useState('');
  const voice = s.settings ? s.settings.voice : true;

  // Camera + engine.
  useEffect(() => {
    let alive = true;
    live.current = true;
    (async () => {
      try {
        if (!(await engineAvailable())) { if (alive) setPhase('noengine'); return; }
        setMsg('Loading the AI posture engine…');
        const enginePromise = getPose({ complexity: 1 });
        if (camOk) {
          setMsg('Starting the camera…');
          try {
            const st = await openCamera(facing);
            if (!alive) { stopStream(st); return; }
            streamRef.current = st;
            video.current.srcObject = st;
            await video.current.play().catch(() => {});
          } catch (e) {
            setCamOk(false);
            setErr(e.message);
          }
        }
        setMsg('Loading the AI posture engine…');
        const pose = await enginePromise;
        if (!alive) return;
        setPhase('ready');
        // Live preview: skeleton + framing hints, a few times a second.
        const loop = async () => {
          while (alive && live.current) {
            const v = video.current;
            if (v && v.readyState >= 2 && v.videoWidth) {
              const r = await pose.detect(v);
              if (!alive) break;
              drawLive(canvas.current, v, r, { mirror: facing === 'user' });
              setHint(framingHint(r, view));
            }
            await new Promise((res) => setTimeout(res, 300));
          }
        };
        if (streamRef.current) loop();
      } catch (e) {
        if (alive) { setPhase('error'); setErr(e.message || 'The posture engine could not start.'); }
      }
    })();
    return () => { alive = false; live.current = false; stopStream(streamRef.current); streamRef.current = null; };
  }, [facing]); // eslint-disable-line react-hooks/exhaustive-deps

  const analyzeFrames = async (frames, kind) => {
    setPhase('analyzing');
    live.current = false;
    try {
      const pose = await getPose({ complexity: 1 });
      while (pose.busy) await new Promise((r) => setTimeout(r, 40));
      const results = [];
      for (const c of frames) {
        pose.reset();
        const r = await pose.detect(c);
        if (r && r.found) results.push({ r, c });
      }
      if (!results.length) throw new Error('No person was found in the photo. Step back so your whole body is in frame, in good light.');
      const per = results.map(({ r }) => (view === 'side' ? analyzeSide(r.points) : analyzeFront(r.points)));
      const keys = Object.keys(NORMS).filter((k) => NORMS[k].view === view && k !== 'cva');
      const metrics = {};
      keys.forEach((k) => {
        const m = median(per.map((p) => p.metrics[k]));
        if (m != null) metrics[k] = round(m, 1);
      });
      const need = view === 'side' ? 'headForward' : 'shoulderLevel';
      if (metrics[need] == null) {
        throw new Error(view === 'side'
          ? 'Your ear and shoulder weren\u2019t clear enough. Stand side-on, tie long hair back and keep your head in frame.'
          : 'Both shoulders need to be visible. Face the camera with your arms relaxed by your sides.');
      }
      const mid = results[Math.floor(results.length / 2)];
      const shot = per[Math.floor(per.length / 2)];
      const th = thumbnail(mid.c, 560, 0.74);
      const k = th.scale;
      const pts = mid.r.points.map((p) => [round(p.x * k), round(p.y * k), round(p.v, 2)]);
      const seen = detectView(mid.r.points);
      onDone({
        view, kind, metrics, pts,
        thumb: { url: th.url, w: th.w, h: th.h },
        side: shot.side, dir: shot.dir,
        headPair: shot.points && shot.points.head ? shot.points.head[2] : undefined,
        c7Guess: shot.c7Guess ? { x: round(shot.c7Guess.x * k), y: round(shot.c7Guess.y * k) } : null,
        viewWarning: (view === 'side' && seen === 'front') ? 'This looks like a front view. For the side scan, turn side-on.'
          : (view === 'front' && seen === 'side') ? 'This looks like a side view. For the front scan, face the camera.' : null,
      });
      buzz([30, 40, 30]);
      if (voice) beep('done');
    } catch (e) {
      setErr(e.message || 'Something went wrong. Try again.');
      setPhase(camOk ? 'ready' : 'error');
      live.current = true;
    }
  };

  const shoot = async () => {
    unlockAudio();
    setErr('');
    if (timer > 0) {
      setPhase('count');
      for (let n = timer; n > 0; n--) {
        setCount(n);
        if (voice) { if (n <= 3) say(String(n)); beep('tick'); }
        await new Promise((r) => setTimeout(r, 1000));
      }
      if (voice) say('Hold still');
    }
    setCount(0);
    // Three frames a third of a second apart; the median smooths out wobble.
    const frames = [];
    for (let i = 0; i < 3; i++) {
      frames.push(frameToCanvas(video.current, 1280, false));
      await new Promise((r) => setTimeout(r, 330));
    }
    if (voice) beep('go');
    analyzeFrames(frames, 'camera');
  };

  const upload = async (file) => {
    if (!file) return;
    setErr('');
    try {
      const img = await loadImageFile(file);
      await getPose({ complexity: 1 });
      analyzeFrames([frameToCanvas(img, 1600, false)], 'upload');
    } catch (e) { setErr(e.message); }
  };

  const vt = VIEW_TEXT[view];
  if (phase === 'noengine') return <NoEngine onBack={onCancel} />;
  return (
    <main className="screen dark capture-screen">
      <header className="topbar dark">
        <button className="icon-btn" onClick={onCancel} aria-label="Close camera"><Icon name="close" width={2} /></button>
        <div className="topbar-text">
          <h1 className="h-screen">{vt.title}</h1>
          <div className="sub">Step {index + 1} of {total}</div>
        </div>
        {camOk && phase !== 'analyzing' && (
          <button className="icon-btn" onClick={() => setFacing(facing === 'user' ? 'environment' : 'user')} aria-label="Switch camera"><Icon name="refresh" /></button>
        )}
      </header>

      <section className="cam-box mx mt12">
        {camOk ? (
          <>
            <video ref={video} playsInline muted autoPlay className={facing === 'user' ? 'mirror' : ''} />
            <canvas ref={canvas} className="cam-overlay" />
            <CamGuide view={view} />
          </>
        ) : (
          <div className="cam-off">
            <Icon name="video" size={34} color="#6B8AA6" />
            <span>{err || 'Camera not available on this device.'}</span>
          </div>
        )}
        {phase === 'count' && <div className="cam-count" aria-live="assertive">{count}</div>}
        {(phase === 'loading' || phase === 'analyzing') && (
          <div className="cam-busy"><span className="spinner" />{phase === 'analyzing' ? 'Measuring your posture…' : msg}</div>
        )}
        {phase === 'ready' && hint && <div className={'cam-hint ' + (hint.ok ? 'ok' : '')}>{hint.text}</div>}
      </section>

      <p className="mx mt12" style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--night-soft)', margin: '12px 20px 0' }}>{vt.how}</p>
      {err && camOk && <p className="mx" style={{ color: '#FFB4A3', fontSize: 13, margin: '8px 20px 0' }}>{err}</p>}

      <div className="cam-ctl mx">
        {camOk && (
          <div className="seg-ctl small dark-seg" role="group" aria-label="Timer" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {[0, 5, 10].map((t) => <button key={t} className={timer === t ? 'on' : ''} aria-pressed={timer === t} onClick={() => setTimer(t)}>{t ? `${t}s` : 'No timer'}</button>)}
          </div>
        )}
        <div className="row" style={{ gap: 12, justifyContent: 'center', marginTop: 14 }}>
          <label className="btn ghost-dark sm" style={{ cursor: 'pointer' }}>
            <Icon name="upload" size={18} /> Upload photo
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => upload(e.target.files && e.target.files[0])} />
          </label>
          {camOk && (
            <button className="shutter" disabled={phase !== 'ready'} onClick={shoot} aria-label={timer ? `Start ${timer} second timer` : 'Take photo'}>
              <span />
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function framingHint(r, view) {
  if (!r || !r.found) return { text: 'Step into the frame' };
  const P = r.points; const h = r.h;
  const nose = P[0]; const ankles = [P[27], P[28]].filter((p) => p && p.v > 0.4);
  if (nose.y < h * 0.03) return { text: 'Move back: keep your head in frame' };
  if (!ankles.length || Math.max(...ankles.map((a) => a.y)) > h * 0.98) return { text: 'Step back until your feet are in frame' };
  const seen = detectView(P);
  if (view === 'side' && seen === 'front') return { text: 'Turn side-on to the camera' };
  if (view === 'front' && seen === 'side') return { text: 'Turn to face the camera' };
  return { text: 'Great. Hold still for the photo', ok: true };
}

function CamGuide({ view }) {
  return (
    <svg className="cam-guide" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <line x1="150" y1="12" x2="150" y2="388" stroke="rgba(79,227,193,.5)" strokeDasharray="6 7" />
      {view === 'side' ? (
        <path d="M156 40 a20 20 0 1 1 -1 0 M150 80 C 146 120, 144 170, 150 210 C 152 250, 152 300, 150 372" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="3" />
      ) : (
        <path d="M150 40 a20 20 0 1 1 -0.1 0 M110 92 H190 M150 82 V 220 M120 220 H180 M126 220 L122 372 M174 220 L178 372" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="3" />
      )}
    </svg>
  );
}

/* ================= review ================= */

function Review({ shots, views, mode, subject, onRetake, onBack }) {
  const { actions } = useStore();
  const side = shots.side;
  const [tools, setTools] = useState(mode === 'clinic');
  const [c7, setC7] = useState(side && side.c7Guess ? side.c7Guess : null);
  const sideEar = side ? (() => { const i = side.side === 'right' ? 8 : 7; return side.pts[i] ? { x: side.pts[i][0], y: side.pts[i][1] } : null; })() : null;
  const [ear, setEar] = useState(sideEar);

  const cva = tools && side && c7 && ear ? round(cvaFrom(ear, c7, side.dir || 1), 1) : null;
  const metrics = {};
  views.forEach((v) => { if (shots[v]) Object.assign(metrics, shots[v].metrics); });
  if (cva != null) metrics.cva = cva;
  const score = scoreScan(Object.fromEntries(Object.entries(metrics).filter(([k]) => k !== 'cva')));

  const save = () => {
    const id = 'ai-' + Date.now();
    const vs = {};
    views.forEach((v) => {
      if (!shots[v]) return;
      const { view, viewWarning, c7Guess, ...rest } = shots[v];
      vs[v] = rest;
    });
    if (vs.side && cva != null) vs.side = { ...vs.side, c7, ear, metrics: { ...vs.side.metrics, cva } };
    actions.saveAiScan({ id, subject: mode === 'clinic' ? (subject || 'Client') : null, views: vs, metrics, score, kind: views.map((v) => shots[v] && shots[v].kind).join('+') });
    go(`/ai-scan/${id}`);
  };

  return (
    <main className="screen">
      <TopBar title="Check your photos" sub="Retake any view before saving" backTo="/ai-scan" />
      {views.map((v) => shots[v] && (
        <section key={v} className="card mx mt14" style={{ padding: 12 }}>
          <div className="row between" style={{ padding: '2px 4px 10px' }}>
            <b style={{ fontFamily: 'var(--f-display)', fontSize: 17 }}>{VIEW_TEXT[v].title}</b>
            <button className="btn sm" onClick={() => onRetake(v)}><Icon name="refresh" size={16} /> Retake</button>
          </div>
          {shots[v].viewWarning && <p className="warn-line">{shots[v].viewWarning}</p>}
          <div className="photo-frame">
            <PoseOverlay view={v} data={{ ...shots[v], metrics: v === 'side' && cva != null ? { ...shots[v].metrics, cva } : shots[v].metrics }}
              c7={v === 'side' && tools ? c7 : null} ear={v === 'side' && tools ? ear : null}
              onDrag={v === 'side' && tools ? (which, p) => (which === 'c7' ? setC7(p) : setEar(p)) : null} />
          </div>
          <MetricList metrics={shots[v].metrics} />
          {v === 'side' && (
            <div className="physio-tools">
              <label className="check" style={{ margin: 0 }}>
                <input type="checkbox" checked={tools} onChange={() => setTools(!tools)} />
                <span><b>Physio tools: measure the CVA</b><br /><span className="sub">Drag the purple point onto C7 (a marker sticker helps) and the green point onto the tragus.</span></span>
              </label>
              {tools && cva != null && <MetricRow k="cva" v={cva} />}
            </div>
          )}
        </section>
      ))}

      {views.some((v) => !shots[v]) && (
        <div className="mx mt12">
          {views.filter((v) => !shots[v]).map((v) => <button key={v} className="btn block" onClick={() => onRetake(v)}>Add {VIEW_TEXT[v].title.toLowerCase()}</button>)}
        </div>
      )}

      <section className="card dark mx mt14 row" style={{ gap: 16, padding: 18 }}>
        <Ring size={84} stroke={7} pct={score || 0} color={TONE_COLOR[scoreTone(score)]}>
          <span style={{ fontFamily: 'var(--f-display)', fontSize: 26, fontWeight: 800 }}>{score ?? '–'}</span>
        </Ring>
        <span className="grow">
          <span className="eyebrow" style={{ color: 'var(--lime)' }}>Posture score</span>
          <b style={{ display: 'block', fontSize: 18, marginTop: 4 }}>{scoreLabel(score)}</b>
          <span style={{ fontSize: 13, color: 'var(--night-text)' }}>Save to see what it means and your fixes.</span>
        </span>
      </section>
      <div className="spacer" />
      <div className="dock">
        <button className="btn ink block" disabled={!Object.keys(shots).length} onClick={save}>Save scan</button>
        <button className="btn text block" onClick={onBack}>Start over</button>
      </div>
    </main>
  );
}

function MetricRow({ k, v }) {
  const n = NORMS[k];
  const b = bandOf(k, v);
  return (
    <div className="metric-row">
      <span className="grow">
        <b>{n.name}</b>
        <span className="sub" style={{ display: 'block' }}>{describe(k, v)} · {REF[k]}</span>
      </span>
      <span className={'band ' + (b ? b.tone : '')}>{b ? b.label : '–'}</span>
    </div>
  );
}

function MetricList({ metrics }) {
  const keys = Object.keys(metrics || {}).filter((k) => k !== 'cva' && NORMS[k]);
  if (!keys.length) return null;
  return <div className="metric-list">{keys.map((k) => <MetricRow key={k} k={k} v={metrics[k]} />)}</div>;
}

/* ================= result ================= */

export function AiScanResult({ id }) {
  const { s, actions, toast } = useStore();
  const scan = (s.aiScans || []).find((x) => x.id === id);
  const [open, setOpen] = useState(null);
  if (!scan) {
    return (
      <main className="screen">
        <TopBar title="Posture scan" backTo="/ai-scan" />
        <p className="mx mt24 muted">This scan is no longer on this device.</p>
      </main>
    );
  }
  const mine = (s.aiScans || []).filter((x) => !x.subject === !scan.subject && (!scan.subject || x.subject === scan.subject));
  const idx = mine.findIndex((x) => x.id === id);
  const prev = idx > 0 ? mine[idx - 1] : null;
  const first = idx > 0 ? mine[0] : null;
  const list = findings(scan.metrics || {});
  const tone = scoreTone(scan.score);
  const delta = prev && prev.score != null && scan.score != null ? scan.score - prev.score : null;
  const views = Object.keys(scan.views || {});

  return (
    <main className="screen">
      <TopBar title={scan.subject ? scan.subject : 'Your posture'} sub={`AI Posture Scan · ${fmtDate(scan.at)}`} backTo="/ai-scan" />

      <section className="card dark mx mt18 result-hero">
        <Ring size={118} stroke={9} pct={scan.score || 0} color={TONE_COLOR[tone]}>
          <span style={{ fontFamily: 'var(--f-display)', fontSize: 38, fontWeight: 800, letterSpacing: '-.03em' }}>{scan.score ?? '–'}</span>
        </Ring>
        <div className="grow">
          <span className="eyebrow" style={{ color: 'var(--lime)' }}>Posture score</span>
          <b className="result-label">{scoreLabel(scan.score)}</b>
          {delta != null && (
            <span className={'delta ' + (delta >= 0 ? 'up' : 'down')}>{delta >= 0 ? '▲' : '▼'} {Math.abs(delta)} since {fmtDate(prev.at)}</span>
          )}
          <span style={{ display: 'block', fontSize: 13, color: 'var(--night-text)', marginTop: 6 }}>
            {list.length ? `${list.length} thing${list.length === 1 ? '' : 's'} to work on` : 'Everything measured is within the normal range.'}
          </span>
        </div>
      </section>

      {views.map((v) => (
        <section key={v} className="card mx mt14" style={{ padding: 12 }}>
          <b style={{ display: 'block', fontFamily: 'var(--f-display)', fontSize: 17, padding: '2px 4px 10px' }}>{VIEW_TEXT[v].title}</b>
          {scan.views[v].thumb ? (
            <div className="photo-frame">
              <PoseOverlay view={v} data={scan.views[v]} c7={v === 'side' ? scan.views[v].c7 : null} ear={null} />
            </div>
          ) : <p className="sub" style={{ padding: '0 4px' }}>Photo removed to save space; measurements kept.</p>}
          <div className="metric-list">
            {Object.keys(scan.views[v].metrics || {}).filter((k) => NORMS[k]).map((k) => (
              <div key={k}>
                <button className="metric-btn" onClick={() => setOpen(open === k ? null : k)} aria-expanded={open === k}>
                  <MetricRow k={k} v={scan.views[v].metrics[k]} />
                </button>
                {open === k && (
                  <div className="metric-more">
                    <p>{NORMS[k].what}</p>
                    <p className="sub">{NORMS[k].note} <Link to="/science" style={{ fontWeight: 700 }}>Sources</Link></p>
                    {first && first.metrics && first.metrics[k] != null && first.id !== scan.id && (
                      <p className="sub">First scan ({fmtDate(first.at)}): {describe(k, first.metrics[k])}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      {list.length > 0 && (
        <>
          <div className="section-head"><h2 className="h-section">What to work on</h2><span className="eyebrow">Most important first</span></div>
          <section className="stack mx" style={{ gap: 12 }}>
            {list.map((f) => (
              <article key={f.key} className="card finding">
                <div className="row between" style={{ alignItems: 'flex-start', gap: 10 }}>
                  <b className="finding-title">{f.title}</b>
                  <span className={'band ' + f.band.tone}>{f.band.label}</span>
                </div>
                <p className="finding-detail">{f.detail}</p>
                <p className="muted" style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.55 }}>{f.why}</p>
                <div className="move-chips">
                  {f.moves.filter((m) => MOVES[m]).map((m) => (
                    <Link key={m} to={playLink([m], f.title)} className="move-chip"><Icon name="playCircle" size={16} /> {MOVES[m].name}</Link>
                  ))}
                </div>
                <Link to={playLink(f.moves.filter((m) => MOVES[m]), `${f.title} fix`)} className="btn sm ink mt12">Do all {f.moves.filter((m) => MOVES[m]).length} now</Link>
                {f.tips && <ul className="tips">{f.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
              </article>
            ))}
          </section>
        </>
      )}

      <div className="mx mt18 stack" style={{ gap: 10 }}>
        {!scan.subject && (
          <button className="btn lime block" onClick={() => { actions.startPlan(); go('/plan'); }}>
            {s.plan && s.plan.startedAt ? 'Update my Move Plan' : 'Build my Move Plan'} <Icon name="arrow" size={18} width={2} />
          </button>
        )}
        <div className="grid2">
          <Link to={`/report?id=${scan.id}`} className="btn"><Icon name="download" size={18} /> Report</Link>
          <Link to="/ai-scan" className="btn"><Icon name="refresh" size={18} /> Rescan</Link>
        </div>
        <button className="btn text" onClick={() => { actions.deleteAiScan(scan.id); toast('Scan deleted from this device'); go('/ai-scan'); }}>Delete this scan</button>
      </div>
      <p className="muted mx" style={{ fontSize: 12, lineHeight: 1.5, marginTop: 8 }}>
        Screening only, not a diagnosis. Rescan in 2 weeks to see the change. If you have pain that spreads, numbness or weakness, see a physiotherapist.
      </p>
      <div className="spacer" />
    </main>
  );
}

// Shown where this copy of the app doesn't carry the AI engine (a preview).
export function NoEngine({ onBack, what = 'The AI Posture Scan' }) {
  return (
    <main className="screen dark">
      <header className="topbar dark">
        <button className="icon-btn" onClick={onBack} aria-label="Back"><Icon name="back" width={2} /></button>
        <div className="topbar-text"><h1 className="h-screen">Open the full app</h1></div>
      </header>
      <section className="card mx mt24" style={{ background: 'var(--night)', borderColor: 'var(--night-line)', color: '#fff', padding: 22 }}>
        <span className="eyebrow" style={{ color: 'var(--lime)' }}>Preview</span>
        <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 24, lineHeight: 1.15, margin: '8px 0 10px' }}>{what} runs in the full app</h2>
        <p style={{ margin: 0, color: 'var(--night-soft)', fontSize: 15, lineHeight: 1.55 }}>
          This preview doesn't include the on-device AI engine. Open Ctrl+Move from its website on your phone or laptop, allow the camera, and everything works offline after the first load.
        </p>
        <a className="btn lime block mt18" href={LIVE_URL} target="_blank" rel="noopener noreferrer">Open Ctrl+Move</a>
        <p style={{ margin: '12px 0 0', fontSize: 13, color: 'var(--night-text)', textAlign: 'center' }}>{LIVE_URL.replace('https://', '')}</p>
      </section>
    </main>
  );
}
