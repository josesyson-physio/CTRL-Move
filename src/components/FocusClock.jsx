import { useState } from 'react';
import { useStore, useTicker } from '../lib/personal.jsx';
import { Link } from '../lib/router.jsx';
import { time } from '../lib/pocket.js';

export function FocusClock(){
  const {s:{sit},actions}=useStore();
  const [show,toggle]=useState(false);
  const [permission,notify]=useState(()=>window.Notification?.permission);
  const active=!!sit.start;
  useTicker(active&&!sit.notified);
  const left=active?Math.max(0,Math.ceil((sit.start+sit.goal*60000-Date.now())/1000)):sit.goal*60;
  return <section className="focusClock">
    <div className="pLine">
      <button className="focusInfo" aria-expanded={show} onClick={()=>toggle(!show)}><small>{active?(left?'Next break':'Break due'):'Focus timer'} ▾</small><b>{time(left)}</b></button>
      <button className="pSmall" onClick={()=>{if(active)actions.stopSit();else actions.startSit();toggle(false)}}>{active?'Stop timer':'Start focus'}</button>
    </div>
    {active&&<progress max={sit.goal*60} value={sit.goal*60-left} aria-label="Focus time elapsed"/>}
    {active&&!left&&<div className="pLine"><Link to="/move">Pick a break</Link><button onClick={actions.snooze}>Remind in 5 min</button></div>}
    {show&&<>
      {!active&&<div className="pLine">{[20,30,45,60].map(n=><button key={n} aria-pressed={sit.goal===n} onClick={()=>actions.setSitGoal(n)}>{n}m</button>)}</div>}
      <p>Keep this tab open. Finishing a break restarts an active timer. Background alerts depend on your browser.</p>
      {permission==='default'&&<button onClick={async()=>{try{notify(await Notification.requestPermission())}catch{notify('denied')}}}>Allow reminders</button>}{permission==='granted'&&<p>Browser reminders enabled.</p>}{permission==='denied'&&<p>In-app reminders only.</p>}
    </>}
  </section>;
}

