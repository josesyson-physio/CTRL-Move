import { useEffect, useRef, useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { routineById } from '../data/routines.js';
import { buildPlan } from '../lib/plan.js';
import { beep, buzz, hush, say, unlockAudio } from '../lib/coach.js';
import MotionFigure from '../components/MotionFigure.jsx';
import { allDoneFor } from './Plan.jsx';

const clock = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`);
import { Icon, PlayGlyph, Ring, Segs, TopBar } from '../components/ui.jsx';

export default function Player({ id, postId, slot }) {
  const { s, actions, toast } = useStore();
  const voice = !s.settings || s.settings.voice !== false;
  const spoken = useRef(-1);
  const routine = routineById(id) || routineById('desk-reset');
  const moves = routine.moves;
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(moves[0].sec);
  const [running, setRunning] = useState(false);
  const skipped = useRef(false);
  const [done, setDone] = useState(false);
  const m = moves[i];

  // Count down while running.
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  // Voice coach: read each move once when it starts; count down the last 3 s.
  useEffect(() => {
    if (!running || !voice) return;
    if (spoken.current !== i) {
      spoken.current = i;
      say(`${m.name}. ${m.cue}`, { rate: 1.02 });
    }
  }, [running, i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (running && voice && left > 0 && left <= 3) beep('tick');
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => hush(), []);

  // When a move hits zero, advance or finish.
  useEffect(() => {
    if (!running || left > 0) return;
    if (i < moves.length - 1) {
      buzz(60);
      if (voice) beep('go');
      setI(i + 1);
      setLeft(moves[i + 1].sec);
    } else {
      setRunning(false);
      setDone(true);
    }
  }, [left, running]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!done) return;
    if(skipped.current){
      toast('Session ended with skipped moves. No completion recorded.');
      return;
    }
    actions.completeRoutine(routine.id, postId);
    if (slot) {
      const plan = buildPlan(s);
      const sl = plan.slots.find((x) => x.id === slot);
      if (sl) actions.planTick(sl.id, 1, sl.xp, sl.target, allDoneFor(plan));
    }
    toast(postId ? '+45 XP · routine complete' : slot ? 'Plan step done · XP added' : '+20 XP · routine complete');
    buzz(120);
    if (voice) { beep('done'); say('Great work. Routine complete.'); }
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = (j) => { setI(j); setLeft(moves[j].sec); };

  if (m.locked) {
    return (
      <main className="screen dark">
        <TopBar title={m.name} close dark backTo="/relief" />
        <p className="mx mt24" style={{ color: 'var(--night-soft)' }}>This video guide is coming soon.</p>
      </main>
    );
  }

  if (done && skipped.current) {
    return <main className="screen dark">
      <TopBar title="Session ended" close dark backTo="/home"/>
      <section className="mx stack mt24"><h1>Take it at your pace.</h1>
        <p>You skipped a move, so this session is not marked complete.</p>
        <Link className="btn block lime" to="/home">Back to today</Link>
      </section>
    </main>;
  }
  if (done) {
    return (
      <main className="screen dark">
        <TopBar title={routine.name} close dark backTo={slot ? '/plan' : '/home'} />
        <section className="mx stack" style={{ marginTop: 48, gap: 12 }}>
          <span className="eyebrow" style={{ color: 'var(--lime)' }}>Routine complete</span>
          <h1 style={{ margin: 0, fontFamily: 'var(--f-display)', fontSize: 44, fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1 }}>How do you feel?</h1>
          <p style={{ margin: 0, fontSize: 15, color: 'var(--night-soft)', lineHeight: 1.5 }}>Log how you feel now so we can see what is working for you.</p>
        </section>
        <div className="stack mx" style={{ marginTop: 'auto', paddingBottom: 28 }}>
          {slot ? <Link to="/plan" className="btn lime block">Back to my plan</Link> : <Link to="/track" className="btn lime block">Log how I feel</Link>}
          <button className="btn ghost-dark block md" onClick={() => go(slot ? '/track' : '/home')}>{slot ? 'Log how I feel' : 'Back to home'}</button>
        </div>
      </main>
    );
  }

  return (
    <main className="screen dark">
      <header className="topbar dark">
        <Link to={slot ? '/plan' : '/relief'} className="icon-btn" aria-label="Close routine"><Icon name="close" width={2} /></Link>
        <div className="grow">
          <div className="eyebrow">{routine.name} · Move {i + 1} of {moves.length}</div>
          <div className="mt8"><Segs count={moves.length} done={i} current={i} dark height={4} /></div>
        </div>
        <button className="icon-btn" onClick={() => { if (voice) hush(); actions.setSetting('voice', !voice); }} aria-label={voice ? 'Turn voice coach off' : 'Turn voice coach on'} aria-pressed={voice}>
          <Icon name={voice ? 'sound' : 'mute'} />
        </button>
      </header>

      <div className="video-box mx mt18">
        {m.video ? (
          <video src={m.video} autoPlay={running} muted loop playsInline />
        ) : m.motion ? (
          <div className="player-fig"><MotionFigure motion={m.motion} tempo={m.sec >= 60 ? 'slow' : 'normal'} dark label={`Animated demonstration: ${m.name}`} /></div>
        ) : (
          <>
            <Icon name="video" size={40} color="#6B707A" width={1.5} />
            <span style={{ fontSize: 13, color: 'var(--night-text)' }}>Physio video for {m.name}</span>
          </>
        )}
        <span className="badge tag lime">{m.video ? 'Physio video' : m.motion ? 'Animated guide' : 'Physio guided'}</span>
      </div>

      <section className="mx" style={{ marginTop: 22 }}>
        <span className="eyebrow">{m.tag} · {m.focus}</span>
        <h1 style={{ margin: '6px 0 0', fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 800, letterSpacing: '-.03em', lineHeight: 1.05 }}>{m.name}</h1>
        <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.55, color: 'var(--night-soft)', minHeight: 70 }}>{m.cue}</p>
      </section>

      <div style={{ marginTop: 'auto', padding: '0 20px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <Ring size={132} stroke={8} pct={(1 - left / m.sec) * 100} track="#1B3249">
          <span style={{ fontFamily: 'var(--f-display)', fontSize: 40, fontWeight: 800, letterSpacing: '-.03em' }} aria-live="off">{clock(left)}</span>
        </Ring>
        <div className="controls">
          <button className="ctl" onClick={() => jump(Math.max(0, i - 1))} aria-label="Previous move"><Icon name="prev" width={2} /></button>
          <button className="ctl main" onClick={() => { unlockAudio(); if (running) hush(); setRunning(!running); }} aria-label={running ? 'Pause' : 'Start'}>
            {running
              ? <svg width="26" height="26" viewBox="0 0 24 24" fill="#0B1B2B" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
              : <PlayGlyph size={26} color="#0B1B2B" />}
          </button>
          <button className="ctl" onClick={() => { skipped.current=true; hush(); if(i<moves.length-1)jump(i+1);else{setRunning(false);setDone(true)} }} aria-label="Skip move"><Icon name="skip" width={2} /></button>
        </div>
        <div style={{ fontSize: 13, color: 'var(--night-text)' }}>
          {i < moves.length - 1 ? `Up next: ${moves[i + 1].name}` : 'Last move. Finish strong.'}
        </div>
      </div>
    </main>
  );
}
