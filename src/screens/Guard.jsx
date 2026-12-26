import { useEffect, useRef, useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { cameraSupported, engineAvailable, getPose, openCamera, stopStream } from '../lib/pose.js';
import { NoEngine } from './AiScan.jsx';
import { liveSample, liveScore, median, SENSITIVITY } from '../lib/posture.js';
import { beep, buzz, say, unlockAudio } from '../lib/coach.js';
import { playLink } from '../data/routines.js';
import { buildPlan } from '../lib/plan.js';
import { Icon, Ring, TopBar } from '../components/ui.jsx';
import { drawLive } from '../components/PoseOverlay.jsx';

const mmss = (ms) => { const t = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const COLORS = { good: '#4FE3C1', drift: '#FFC857', slouch: '#FF8A6B', away: '#9FB3C8' };

export default function Guard() {
  const { s, actions } = useStore();
  const set = s.settings || {};
  const [phase, setPhase] = useState('intro'); // intro | calibrate | live | summary
  const [summary, setSummary] = useState(null);

  if (phase === 'calibrate' || phase === 'live') {
    return <Live onEnd={(sum) => { setSummary(sum); setPhase('summary'); }} onCancel={() => setPhase('intro')} />;
  }
  if (phase === 'summary' && summary) {
    return <Summary sum={summary} onSave={() => { if (summary.mins >= 1) actions.saveGuard(summary); go('/home'); }} onAgain={() => setPhase('live')} />;
  }

  const history = (s.guard || []).slice(-5).reverse();
  return (
    <main className="screen">
      <TopBar title="Posture Guard" sub="Live, private posture feedback while you work" />
      <section className="card dark mx mt18 guard-hero">
        <div className="guard-hero-ring" aria-hidden="true"><Ring size={96} stroke={8} pct={82} color="#4FE3C1"><span style={{ fontFamily: 'var(--f-display)', fontWeight: 800, fontSize: 26 }}>82</span></Ring></div>
        <span className="eyebrow" style={{ color: 'var(--lime)' }}>Monitor</span>
        <h2 className="scan-hero-title">Your webcam spots the slump before your neck does</h2>
        <p className="scan-hero-sub">It learns your good posture, then gives a gentle nudge when your head drifts forward or you slouch for too long. Real-time feedback like this reduced neck flexion during long typing sessions.</p>
      </section>

      <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>Settings</h2></div>
      <section className="card mx stack" style={{ gap: 16 }}>
        <div className="field">
          <span className="lbl">Sensitivity</span>
          <div className="seg-ctl small" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {[['relaxed', 'Relaxed'], ['balanced', 'Balanced'], ['strict', 'Strict']].map(([k, l]) => (
              <button key={k} className={set.guardSens === k ? 'on' : ''} aria-pressed={set.guardSens === k} onClick={() => actions.setSetting('guardSens', k)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="lbl">Nudge me after slouching for</span>
          <div className="seg-ctl small" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {[10, 20, 40].map((t) => <button key={t} className={set.guardHold === t ? 'on' : ''} aria-pressed={set.guardHold === t} onClick={() => actions.setSetting('guardHold', t)}>{t} s</button>)}
          </div>
        </div>
        <div className="field">
          <span className="lbl">Movement break every</span>
          <div className="seg-ctl small" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {[30, 45, 60].map((t) => <button key={t} className={(set.guardBreak || 45) === t ? 'on' : ''} aria-pressed={(set.guardBreak || 45) === t} onClick={() => actions.setSetting('guardBreak', t)}>{t} min</button>)}
          </div>
        </div>
        <label className="check" style={{ margin: 0 }}>
          <input type="checkbox" checked={set.guardSound !== false} onChange={() => actions.setSetting('guardSound', set.guardSound === false)} />
          <span>Soft sound with each nudge</span>
        </label>
        <label className="check" style={{ margin: 0 }}>
          <input type="checkbox" checked={set.guardEyes !== false} onChange={() => actions.setSetting('guardEyes', set.guardEyes === false)} />
          <span>20-20-20 eye-break reminders</span>
        </label>
      </section>

      <section className="card mx mt14 setup-tips">
        <span className="eyebrow">For best results</span>
        <ol>
          <li><b>Webcam at the top of your screen</b>, facing you, with your head and shoulders in view.</li>
          <li><b>Keep this tab open.</b> Use "Float" to keep a small posture buddy on top of other apps.</li>
          <li><b>Private by design.</b> Video is analysed on this device and never recorded or uploaded.</li>
        </ol>
      </section>

      <div className="mx mt18">
        <button className="btn ink block" disabled={!cameraSupported()} onClick={() => { unlockAudio(); setPhase('calibrate'); }}>
          <Icon name="shield" size={20} /> {cameraSupported() ? 'Start Posture Guard' : 'Camera not available here'}
        </button>
      </div>

      {history.length > 0 && (
        <>
          <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>Recent sessions</h2><Link to="/progress">Progress</Link></div>
          <section className="card list mx">
            {history.map((g) => (
              <div key={g.at} className="routine-row">
                <span className={'score-chip ' + (g.upright >= 80 ? 'good' : g.upright >= 60 ? 'mild' : 'moderate')}>{g.upright}%</span>
                <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{g.mins} min guarded</b><span className="sub">{new Date(g.at).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })} · {g.nudges} nudge{g.nudges === 1 ? '' : 's'} · {g.breaks} break{g.breaks === 1 ? '' : 's'}</span></span>
              </div>
            ))}
          </section>
        </>
      )}
      <p className="muted mx mt18" style={{ fontSize: 12, lineHeight: 1.5 }}>Posture Guard compares you with your own calibrated posture. It is a habit tool, not a medical device. <Link to="/science" style={{ fontWeight: 700 }}>The research</Link></p>
      <div className="spacer" />
    </main>
  );
}

function Live({ onEnd, onCancel }) {
  const { s, toast } = useStore();
  const set = s.settings || {};
  const sens = SENSITIVITY[set.guardSens] || SENSITIVITY.balanced;
  const hold = (set.guardHold || 20) * 1000;
  const breakMs = (set.guardBreak || 45) * 60000;
  const sound = set.guardSound !== false;
  const eyes = set.guardEyes !== false;

  const video = useRef(null);
  const canvas = useRef(null);
  const pipCanvas = useRef(null);
  const pipVideo = useRef(null);
  const stream = useRef(null);
  const st = useRef(null); // mutable session state
  const [ui, setUi] = useState({ phase: 'starting', msg: 'Starting the camera…' });
  const [err, setErr] = useState('');
  const [pip, setPip] = useState(false);

  const plan = buildPlan(s);
  const micro = plan.slots && plan.slots.find((x) => x.id === 'micro');

  useEffect(() => {
    let alive = true;
    const S = {
      base: null, cal: [], calUntil: 0, start: 0, last: 0, present: 0, upright: 0,
      slouchSince: 0, lastNudge: 0, nudges: 0, sitStart: 0, awaySince: 0, breaks: 0,
      lastEye: 0, ema: 100, state: 'good', bestRun: 0, run: 0, paused: false,
    };
    st.current = S;
    (async () => {
      try {
        if (!(await engineAvailable())) { if (alive) setUi({ phase: 'noengine' }); return; }
        const pose = await getPose({ complexity: 0, smooth: true });
        const str = await openCamera('user');
        if (!alive) { stopStream(str); return; }
        stream.current = str;
        video.current.srcObject = str;
        await video.current.play().catch(() => {});
        setUi({ phase: 'calibrate', msg: 'Sit tall and look at your screen' });
        if (sound) say('Sit tall in your best comfortable posture, and look at your screen.');
        S.calUntil = Date.now() + 4000;
        const tick = async () => {
          if (!alive) return;
          const now = Date.now();
          const v = video.current;
          if (!S.paused && v && v.readyState >= 2) {
            const r = await pose.detect(v);
            if (!alive) return;
            const sample = r && r.found ? liveSample(r.points) : null;
            if (!S.base) {
              drawLive(canvas.current, v, r, { mirror: true });
              if (sample) S.cal.push(sample);
              const left = Math.max(0, S.calUntil - now);
              if (left <= 0) {
                if (S.cal.length >= 5) {
                  S.base = { neck: median(S.cal.map((x) => x.neck)), head: median(S.cal.map((x) => x.head)), tilt: median(S.cal.map((x) => x.tilt)) };
                  S.start = now; S.last = now; S.sitStart = now; S.lastEye = now;
                  if (sound) beep('done');
                  setUi({ phase: 'live' });
                } else {
                  S.calUntil = now + 3000; S.cal = [];
                  setUi({ phase: 'calibrate', msg: 'Can\u2019t see your head and shoulders. Move into view.' });
                }
              } else setUi({ phase: 'calibrate', msg: `Hold your good posture… ${Math.ceil(left / 1000)}` });
            } else {
              const dt = Math.min(5000, now - S.last);
              S.last = now;
              let state = 'away';
              let score = null;
              if (sample) {
                const ls = liveScore(sample, S.base, sens);
                score = ls.score;
                S.ema = S.ema * 0.65 + ls.score * 0.35;
                state = ls.slouch ? 'slouch' : S.ema < 75 ? 'drift' : 'good';
                if (S.awaySince) {
                  if (now - S.awaySince >= 60000) {
                    S.breaks += 1; S.sitStart = now;
                    toast('Welcome back. That break counted.');
                  }
                  S.awaySince = 0;
                }
                S.present += dt;
                if (state !== 'slouch') { S.upright += dt; S.run += dt; S.bestRun = Math.max(S.bestRun, S.run); } else S.run = 0;
                if (state === 'slouch') {
                  if (!S.slouchSince) S.slouchSince = now;
                  if (now - S.slouchSince >= hold && now - S.lastNudge > 90000) {
                    S.lastNudge = now; S.nudges += 1;
                    nudge('Sit tall: ears over shoulders', 'Your head is drifting forward.');
                  }
                } else S.slouchSince = 0;
                if (now - S.sitStart >= breakMs && now - S.lastNudge > 60000) {
                  S.lastNudge = now; S.sitStart = now - breakMs + 5 * 60000; // remind again in 5 min
                  nudge('Time for a micro-break', 'Stand up and move for a minute.');
                }
                if (eyes && now - S.lastEye >= 20 * 60000) {
                  S.lastEye = now;
                  nudge('Eye break: 20-20-20', 'Look about 6 metres away for 20 seconds.', true);
                }
              } else if (!S.awaySince) S.awaySince = now;
              S.state = state;
              drawLive(canvas.current, v, r, { mirror: true, tone: COLORS[state] });
              drawPip(pipCanvas.current, S, score);
              setUi({ phase: 'live', score: Math.round(S.ema), state, t: now });
            }
          }
          setTimeout(tick, document.hidden ? 900 : 260);
        };
        tick();
      } catch (e) {
        if (alive) setErr(e.message || 'Posture Guard could not start.');
      }
    })();
    return () => { alive = false; stopStream(stream.current); try { if (document.pictureInPictureElement) document.exitPictureInPicture(); } catch (e) { /* ignore */ } };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function nudge(title, body, soft = false) {
    if (sound) beep(soft ? 'tick' : 'nudge');
    buzz(soft ? 30 : [60, 60, 60]);
    toast(`${title}. ${body}`);
    try {
      if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body, icon: './icon.svg', tag: 'ctrlmove-guard', silent: !sound });
      }
    } catch (e) { /* service-worker-only notifications */ }
  }

  const end = () => {
    const S = st.current;
    const secs = S && S.start ? Math.round((Date.now() - S.start) / 1000) : 0;
    const mins = Math.round(secs / 60);
    const upright = S && S.present ? Math.round((S.upright / S.present) * 100) : 0;
    onEnd({ secs, mins, upright, uprightMins: Math.round((S ? S.upright : 0) / 60000), nudges: S ? S.nudges : 0, breaks: S ? S.breaks : 0, bestRun: Math.round((S ? S.bestRun : 0) / 60000) });
  };

  const recal = () => { const S = st.current; if (!S) return; S.base = null; S.cal = []; S.calUntil = Date.now() + 4000; setUi({ phase: 'calibrate', msg: 'Sit tall and look at your screen' }); };
  const togglePause = () => { const S = st.current; if (!S) return; S.paused = !S.paused; S.last = Date.now(); setUi((u) => ({ ...u, paused: S.paused })); };

  const floatIt = async () => {
    try {
      if (document.pictureInPictureElement) { await document.exitPictureInPicture(); setPip(false); return; }
      const c = pipCanvas.current;
      drawPip(c, st.current, null);
      const vstream = c.captureStream(4);
      pipVideo.current.srcObject = vstream;
      await pipVideo.current.play();
      await pipVideo.current.requestPictureInPicture();
      setPip(true);
      pipVideo.current.addEventListener('leavepictureinpicture', () => setPip(false), { once: true });
      if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    } catch (e) { toast('Floating window isn\u2019t supported in this browser.'); }
  };

  if (ui.phase === 'noengine') return <NoEngine onBack={onCancel} what="Posture Guard" />;
  const S = st.current;
  const elapsed = S && S.start ? Date.now() - S.start : 0;
  const uprightPct = S && S.present ? Math.round((S.upright / S.present) * 100) : 100;
  const nextBreak = S && S.sitStart ? breakMs - (Date.now() - S.sitStart) : breakMs;
  const label = { good: 'Upright', drift: 'Drifting', slouch: 'Slouching', away: 'Away' }[ui.state || 'good'];
  const canPip = typeof document !== 'undefined' && document.pictureInPictureEnabled && HTMLCanvasElement.prototype.captureStream;

  return (
    <main className="screen dark">
      <header className="topbar dark">
        <button className="icon-btn" onClick={ui.phase === 'live' ? end : onCancel} aria-label="End session"><Icon name="close" width={2} /></button>
        <div className="topbar-text">
          <h1 className="h-screen">Posture Guard</h1>
          <div className="sub">{ui.phase === 'live' ? `Guarding · ${mmss(elapsed)}` : 'Calibrating'}</div>
        </div>
      </header>

      {err ? (
        <section className="card mx mt24" style={{ background: 'var(--night)', borderColor: 'var(--night-line)', color: '#fff' }}>
          <b>Posture Guard couldn't start</b>
          <p style={{ color: 'var(--night-soft)', fontSize: 14, lineHeight: 1.5 }}>{err}</p>
          <button className="btn lime sm" onClick={onCancel}>Back</button>
        </section>
      ) : (
        <>
          <section className="guard-live mx mt12">
            <div className="guard-cam">
              <video ref={video} playsInline muted autoPlay className="mirror" />
              <canvas ref={canvas} className="cam-overlay" />
              {ui.phase !== 'live' && <div className="cam-busy">{ui.phase === 'starting' ? <><span className="spinner" />{ui.msg}</> : ui.msg}</div>}
            </div>
            {ui.phase === 'live' && (
              <div className="guard-status" style={{ '--tone': COLORS[ui.state || 'good'] }}>
                <Ring size={130} stroke={10} pct={ui.state === 'away' ? 0 : ui.score || 0} color={COLORS[ui.state || 'good']}>
                  <span style={{ fontFamily: 'var(--f-display)', fontSize: 40, fontWeight: 800 }}>{ui.state === 'away' ? '–' : ui.score}</span>
                </Ring>
                <b className="guard-label">{ui.paused ? 'Paused' : label}</b>
              </div>
            )}
          </section>

          {ui.phase === 'live' && (
            <>
              <section className="guard-stats mx">
                <div><b>{uprightPct}%</b><span>upright</span></div>
                <div><b>{S ? S.nudges : 0}</b><span>nudges</span></div>
                <div><b>{mmss(nextBreak)}</b><span>to a break</span></div>
              </section>
              <div className="mx mt14 grid2">
                <button className="btn ghost-dark sm" onClick={recal}><Icon name="refresh" size={16} /> Recalibrate</button>
                <button className="btn ghost-dark sm" onClick={togglePause}>{ui.paused ? 'Resume' : 'Pause'}</button>
              </div>
              {canPip && <button className="btn lime block mx mt12" style={{ width: 'calc(100% - 40px)' }} onClick={floatIt}>{pip ? 'Close floating buddy' : 'Float on top of other apps'}</button>}
              {micro && <Link to={playLink(micro.moves, 'Micro-break', 'micro')} className="btn ghost-dark block mx mt12" style={{ width: 'calc(100% - 40px)' }}>Take a micro-break now</Link>}
            </>
          )}
          <canvas ref={pipCanvas} width="320" height="180" style={{ display: 'none' }} />
          <video ref={pipVideo} muted playsInline style={{ display: 'none' }} />
        </>
      )}
      <div className="spacer" />
      {ui.phase === 'live' && <div className="mx" style={{ paddingBottom: 28 }}><button className="btn block" onClick={end}>End session</button></div>}
    </main>
  );
}

// The floating picture-in-picture buddy.
function drawPip(c, S, score) {
  if (!c || !S) return;
  const g = c.getContext('2d');
  const color = COLORS[S.state] || COLORS.good;
  g.fillStyle = '#102D33';
  g.fillRect(0, 0, 320, 180);
  const sc = S.state === 'away' ? 0 : Math.round(S.ema);
  g.lineWidth = 14;
  g.strokeStyle = '#1D5756';
  g.beginPath(); g.arc(90, 90, 58, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = color;
  g.beginPath(); g.arc(90, 90, 58, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * sc) / 100); g.stroke();
  g.fillStyle = '#fff';
  g.font = '800 40px system-ui, sans-serif';
  g.textAlign = 'center';
  g.fillText(S.state === 'away' ? '–' : String(sc), 90, 104);
  g.textAlign = 'left';
  g.font = '800 22px system-ui, sans-serif';
  g.fillStyle = color;
  g.fillText({ good: 'Upright', drift: 'Drifting', slouch: 'Sit tall', away: 'Away' }[S.state] || '', 172, 82);
  g.font = '600 15px system-ui, sans-serif';
  g.fillStyle = '#9FB3C8';
  g.fillText('Ctrl+Move Guard', 172, 108);
}

function Summary({ sum, onSave, onAgain }) {
  return (
    <main className="screen dark">
      <TopBar title="Session done" dark close backTo="/home" />
      <section className="mx stack" style={{ marginTop: 32, gap: 12 }}>
        <span className="eyebrow" style={{ color: 'var(--lime)' }}>Posture Guard</span>
        <h1 style={{ margin: 0, fontFamily: 'var(--f-display)', fontSize: 40, fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.05 }}>{sum.upright}% upright over {sum.mins >= 1 ? `${sum.mins} min` : `${sum.secs || 0} seconds`}</h1>
        <p style={{ margin: 0, color: 'var(--night-soft)', fontSize: 15, lineHeight: 1.5 }}>
          {sum.upright >= 85 ? 'Excellent. Your posture held up well.' : sum.upright >= 65 ? 'Good. The nudges are building a habit.' : 'Your head drifted a lot today. Try a stronger screen setup and more breaks.'}
        </p>
      </section>
      <section className="guard-stats mx mt24">
        <div><b>{sum.nudges}</b><span>nudges</span></div>
        <div><b>{sum.breaks}</b><span>breaks</span></div>
        <div><b>{sum.bestRun}m</b><span>best streak</span></div>
      </section>
      <div className="stack mx" style={{ marginTop: 'auto', paddingBottom: 28, gap: 10 }}>
        {sum.mins >= 1
          ? <button className="btn lime block" onClick={onSave}>Save session {sum.uprightMins >= 5 ? `· +${Math.min(30, Math.floor(sum.uprightMins / 5))} XP` : ''}</button>
          : <p style={{ margin: 0, textAlign: 'center', fontSize: 13, color: 'var(--night-text)' }}>Guard for at least a minute to save a session.</p>}
        <button className="btn ghost-dark block md" onClick={onAgain}>Keep guarding</button>
        {sum.mins < 1 && <button className="btn text block" style={{ color: 'var(--night-soft)' }} onClick={() => go('/home')}>Done</button>}
      </div>
    </main>
  );
}
