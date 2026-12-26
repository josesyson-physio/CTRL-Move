import { useEffect, useRef, useState } from 'react';
import { Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { beep, buzz, hush, say, unlockAudio } from '../lib/coach.js';
import { allDoneFor, buildPlan, slotProgress } from '../lib/plan.js';
import { dayKey } from '../lib/score.js';
import { BREAKS, PAUSE_AT, breakById, breakLength, clock } from '../data/breaks.js';
import { guideById } from '../data/library.js';
import { Icon } from './ui.jsx';
import Valley from './Valley.jsx';
import GuideSources from './GuideSources.jsx';

const reduceMotion = (s) => !!(s.settings && s.settings.still) || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);

// Bottom sheet built on <dialog>: Escape, a tap on the backdrop or a drag down closes it.
export function BottomSheet({ title, onClose, children }) {
  const ref = useRef(null);
  const startY = useRef(null);
  useEffect(() => {
    const d = ref.current;
    try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; try { d.close(); } catch (e) { /* already closed */ } };
  }, []);
  const reset = () => { startY.current = null; if (ref.current) ref.current.style.transform = ''; };
  return (
    <dialog
      ref={ref}
      className="pSheet"
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current && e.clientY < ref.current.getBoundingClientRect().top) onClose(); }}
    >
      <header
        onPointerDown={(e) => { startY.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (startY.current !== null) ref.current.style.transform = `translateY(${Math.max(0, e.clientY - startY.current)}px)`; }}
        onPointerCancel={reset}
        onPointerUp={(e) => { const moved = startY.current !== null && e.clientY - startY.current > 75; reset(); if (moved) onClose(); }}
      >
        <h2>{title}</h2>
        <button aria-label="Close sheet" onPointerDown={(e) => e.stopPropagation()} onClick={onClose}><Icon name="close" /></button>
      </header>
      {children}
    </dialog>
  );
}

// Slide the knob, or tap, to start.
function SlideStart({ onStart }) {
  const [drag, setDrag] = useState(0);
  const from = useRef(null);
  const down = useRef(null);
  return (
    <button
      className="push"
      style={{ '--drag': drag + 'px' }}
      onPointerDown={(e) => { down.current = from.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { if (from.current !== null) setDrag(Math.min(e.currentTarget.clientWidth - 58, Math.max(0, e.clientX - from.current))); }}
      onPointerCancel={() => { from.current = null; setDrag(0); }}
      onPointerUp={(e) => { const dx = e.clientX - from.current; from.current = null; setDrag(0); if (dx > e.currentTarget.clientWidth * 0.68) onStart(); }}
      onClick={(e) => { if (e.detail === 0 || down.current === null || Math.abs(e.clientX - down.current) < 9) onStart(); down.current = null; }}
    >
      <span><Icon name="arrow" size={22} /></span>
      Slide or tap to start
    </button>
  );
}

// Optional 0–10 discomfort rating.
export function Rating({ value, set, label }) {
  return (
    <div className="rating">
      <div className="pLine"><b>{label}</b><b>{value === null ? 'Optional' : `${value}/10`}</b></div>
      <div className="pLine adjust">
        <button aria-label="Decrease discomfort" onClick={() => set(Math.max(0, (value ?? 0) - 1))}>−</button>
        <input type="range" min="0" max="10" value={value ?? 0} aria-label={label} onChange={(e) => set(+e.target.value)} onPointerUp={(e) => set(+e.currentTarget.value)} />
        <button aria-label="Increase discomfort" onClick={() => set(Math.min(10, (value ?? 0) + 1))}>+</button>
      </div>
      <div className="pLine">
        <button onClick={() => set(0)}>0 · None</button>
        <button onClick={() => set(null)}>Skip rating</button>
        <button onClick={() => set(10)}>10 · Worst</button>
      </div>
    </div>
  );
}

// One guided break: ready → running → done, logged to the journal and counted in the Move Plan.
export function BreakSession({ breakId, onClose }) {
  const b = breakById(breakId) || BREAKS[0];
  const index = BREAKS.indexOf(b);
  const guide = guideById(b.guide);
  const { s, actions } = useStore();
  const [phase, setPhase] = useState('ready'); // ready | run | pause | end
  const [before, setBefore] = useState(null);
  const [after, setAfter] = useState(null);
  const [left, setLeft] = useState(b.seconds);
  const [muted, setMuted] = useState(s.settings.voice === false);
  const [earned, setEarned] = useState('');
  const endsAt = useRef(0);
  const loggedAt = useRef(null);
  const running = phase === 'run';
  const ended = phase === 'end';
  const high = before != null && before >= PAUSE_AT;

  const finish = () => {
    if (loggedAt.current) return;
    const at = Date.now();
    loggedAt.current = at;
    const plan = buildPlan(s);
    const slot = !plan.paused && s.plan && s.plan.startedAt ? plan.slots.find((x) => x.id === b.slot) : null;
    const xp = slot ? 0 : b.slot === 'eyes' ? 3 : 5;
    actions.logBreak({ at, id: b.id, title: b.title, seconds: b.seconds, before, after: null }, xp);
    if (slot) {
      const today = ((s.plan.done || {})[dayKey()]) || {};
      const p = slotProgress(slot, { ...today, [slot.id]: (today[slot.id] || 0) + 1 });
      actions.planTick(slot.id, 1, slot.xp, slot.target, allDoneFor(plan));
      setEarned(`Counted in your plan · ${slot.title.toLowerCase()} ${Math.min(p.value, slot.target)} of ${slot.target} today`);
    } else setEarned(`+${xp} XP`);
    setPhase('end');
    hush();
    if (!muted) beep('done');
    if (s.settings.haptics !== false) buzz([90, 70, 90]);
  };

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => {
      const sec = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      setLeft(sec);
      if (!sec) finish();
    }, 200);
    return () => clearInterval(t);
  }, [running, muted]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => hush(), []);

  function toggle() {
    if (running) { hush(); setPhase('pause'); return; }
    if (!muted) { unlockAudio(); if (phase === 'ready') say(b.cue); }
    endsAt.current = Date.now() + left * 1000;
    setPhase('run');
  }
  function close() {
    if (ended) actions.rateBreak(loggedAt.current, after);
    else if (high) actions.pauseForDiscomfort();
    onClose();
  }

  // Space starts or pauses, except while typing or on a button.
  useEffect(() => {
    const onKey = (e) => {
      if (high || ended || e.code !== 'Space' || e.repeat || ['BUTTON', 'INPUT', 'A'].includes(e.target.tagName)) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Keep the screen awake while the timer runs.
  useEffect(() => {
    if (!running || !navigator.wakeLock) return undefined;
    let live = true;
    let lock;
    navigator.wakeLock.request('screen').then((l) => { if (live) lock = l; else l.release(); }).catch(() => {});
    return () => { live = false; if (lock) lock.release(); };
  }, [running]);

  const soundToggle = (
    <button className="soundToggle" aria-pressed={!muted} onClick={() => { if (muted) unlockAudio(); else hush(); actions.setSetting('voice', muted); setMuted(!muted); }}>
      <Icon name={muted ? 'mute' : 'sound'} size={18} />{muted ? 'Silent' : 'Voice on'}
    </button>
  );

  return (
    <BottomSheet title={ended ? 'Break complete' : b.title} onClose={close}>
      {phase === 'ready' && (
        <>
          <div className="pLine"><b>{breakLength(b.seconds)} · {b.label}</b>{soundToggle}</div>
          <p>{b.cue}</p>
          {guide && (
            <details className="checkRefs">
              <summary>Sources and background</summary>
              <GuideSources guide={guide} />
            </details>
          )}
          {guide && <div className="sessionCaution">{guide.limit}</div>}
          <Rating value={before} set={setBefore} label="Discomfort now" />
          <div className="pNote">
            {high
              ? 'You selected 7/10 or above. Ctrl+Move pauses here as a precaution. Seek medical advice before exercising.'
              : 'Only start if comfortable. Stop if symptoms worsen. Seek medical advice for new, severe or unexplained symptoms.'}
            {' '}<Link to="/checkin">Safety check</Link>
          </div>
          {high ? <Link to="/checkin" className="pPrimary" onClick={() => actions.pauseForDiscomfort()}>Pause and review symptoms</Link> : <SlideStart onStart={toggle} />}
        </>
      )}
      {ended && (
        <>
          <p>{b.title} · {breakLength(b.seconds)} logged{earned ? ` · ${earned}` : ''}</p>
          <Rating value={after} set={setAfter} label="Discomfort after" />
          <p aria-live="polite">
            {after >= PAUSE_AT || (after != null && before != null && after > before)
              ? 'Stop here. If symptoms are severe or getting worse, seek medical advice.'
              : before != null && after != null
                ? before === after ? 'Same as before.' : `${before - after} point${before - after === 1 ? '' : 's'} lower than before.`
                : 'Your rating is optional.'}
          </p>
          <button className="pPrimary" onClick={close}>Done</button>
          <Link to="/journal" className="pQuiet" onClick={close}>Review my week</Link>
        </>
      )}
      {(running || phase === 'pause') && (
        <>
          <div className="pScene">
            <Valley index={index} />
            <strong role="timer">{clock(left)}</strong>
          </div>
          <p>{b.cue}</p>
          {soundToggle}
          <small>{muted ? 'Sound is off.' : b.tip}</small>
          <button className="pPrimary" onClick={toggle}>{running ? 'Pause' : 'Resume'}</button>
          <button className="pQuiet" onClick={onClose}>End without logging</button>
        </>
      )}
    </BottomSheet>
  );
}

// Swipeable rail of break postcards. The preferred break comes first.
export function BreakRail({ onOpen }) {
  const { s } = useStore();
  const order = BREAKS.map((_, i) => i);
  const pref = BREAKS.findIndex((x) => x.id === s.settings.preferredBreak);
  if (pref > 0) order.unshift(...order.splice(pref, 1));
  const rail = useRef(null);
  const [at, setAt] = useState(0);
  const show = (i) => rail.current && rail.current.children[i] && rail.current.children[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion(s) ? 'instant' : 'smooth' });
  return (
    <>
      <div className="pLine">
        <h2>Choose a break</h2>
        <span className="swipeHint">Swipe or use arrows</span>
      </div>
      <div
        className="rail"
        ref={rail}
        role="region"
        aria-label="Desk breaks"
        onScroll={(e) => {
          const r = e.currentTarget;
          const step = r.children[1] ? r.children[1].offsetLeft - r.children[0].offsetLeft : 1;
          setAt(Math.max(0, Math.min(order.length - 1, Math.round(r.scrollLeft / step))));
        }}
        onKeyDown={(e) => {
          if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
          e.preventDefault();
          const n = Math.max(0, Math.min(order.length - 1, at + (e.key === 'ArrowLeft' ? -1 : 1)));
          rail.current.children[n].focus({ preventScroll: true });
          show(n);
        }}
      >
        {order.map((i) => {
          const b = BREAKS[i];
          return (
            <button key={b.id} className="postcard" onClick={() => onOpen(b.id)} onFocus={(e) => { if (e.target.matches(':focus-visible')) show(order.indexOf(i)); }}>
              <Valley index={i} />
              <span className="pCaption"><small>{breakLength(b.seconds)} · {b.label}</small><strong>{b.title}</strong></span>
              <span className="pPlay"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z" /></svg></span>
            </button>
          );
        })}
      </div>
      <div className="pLine deckControls">
        <button aria-label="Previous break" disabled={!at} onClick={() => show(at - 1)}><Icon name="back" /></button>
        <span aria-live="polite">{BREAKS[order[at]].intro}</span>
        <button aria-label="Next break" disabled={at === order.length - 1} onClick={() => show(at + 1)}><Icon name="next" /></button>
      </div>
    </>
  );
}
