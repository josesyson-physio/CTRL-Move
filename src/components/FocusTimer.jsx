import { useState } from 'react';
import { Link } from '../lib/router.jsx';
import { useStore, useTicker } from '../lib/store.jsx';
import { clock } from '../data/breaks.js';

// Focus timer: reminds you to take a break after 20, 30, 45 or 60 minutes.
export default function FocusTimer() {
  const { s, actions } = useStore();
  const sit = s.sit;
  const [open, setOpen] = useState(false);
  const [perm, setPerm] = useState(() => (typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'));
  const on = !!sit.start;
  useTicker(on && !sit.notified, 1000);
  const left = on ? Math.max(0, Math.ceil((sit.start + sit.goal * 60000 - Date.now()) / 1000)) : sit.goal * 60;
  return (
    <section className="focusClock">
      <div className="pLine">
        <button className="focusInfo" aria-expanded={open} onClick={() => setOpen(!open)}>
          <small>{on ? (left ? 'Next break' : 'Break due') : 'Focus timer'} ▾</small>
          <b>{clock(left)}</b>
        </button>
        <button className="pSmall" onClick={() => { if (on) actions.stopSit(); else actions.startSit(); setOpen(false); }}>{on ? 'Stop timer' : 'Start focus'}</button>
      </div>
      {on && <progress max={sit.goal * 60} value={sit.goal * 60 - left} aria-label="Focus time elapsed" />}
      {on && !left && (
        <div className="pLine">
          <Link to="/move">Pick a break</Link>
          <button onClick={actions.snooze}>Remind in 5 min</button>
        </div>
      )}
      {open && (
        <>
          {!on && (
            <div className="pLine">
              {[20, 30, 45, 60].map((m) => (
                <button key={m} aria-pressed={sit.goal === m} onClick={() => actions.setSitGoal(m)}>{m}m</button>
              ))}
            </div>
          )}
          <p>Keep this tab open. Finishing a break restarts a running timer. Background alerts depend on your browser.</p>
          {perm === 'default' && (
            <button onClick={async () => { try { setPerm(await Notification.requestPermission()); } catch (e) { setPerm('denied'); } }}>Allow reminders</button>
          )}
          {perm === 'granted' && <p>Browser reminders are on.</p>}
          {perm === 'denied' && <p>In-app reminders only.</p>}
        </>
      )}
    </section>
  );
}
