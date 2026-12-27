import { useState } from 'react';
import { Link } from '../lib/router.jsx';
import { useStore, useTicker } from '../lib/store.jsx';
import { clock } from '../data/breaks.js';
import { askToNotify, notifyState } from '../lib/notify.js';

// What the user sees about system reminders on this device.
export function ReminderStatus() {
  const [perm, setPerm] = useState(notifyState);
  if (perm === 'default') return <button onClick={async () => setPerm(await askToNotify())}>Allow reminders</button>;
  const text = {
    granted: 'Reminders are on. They arrive while Ctrl+Move is open or was used recently; a locked phone can delay them.',
    denied: 'Notifications are blocked for this site. Turn them on in your browser\'s site settings to get reminders.',
    'ios-home-screen': 'On iPhone, add Ctrl+Move to your Home Screen (Share, then Add to Home Screen) and open it from there to allow reminders.',
    unsupported: 'This browser cannot show notifications. Reminders appear inside the app.',
  }[perm];
  return <p>{text}</p>;
}

// Focus timer: reminds you to take a break after 20, 30, 45 or 60 minutes.
export default function FocusTimer() {
  const { s, actions } = useStore();
  const sit = s.sit;
  const [open, setOpen] = useState(false);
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
          <p>Finishing a break restarts a running timer.</p>
          <ReminderStatus />
        </>
      )}
    </section>
  );
}
