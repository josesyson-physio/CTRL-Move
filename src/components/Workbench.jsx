import { buildPlan } from '../lib/plan.js';
import { useState, useRef } from 'react';
import { Link, useRoute } from '../lib/router.jsx';
import { useStore, useTicker } from '../lib/store.jsx';
import { Icon, Ring, Wordmark } from './ui.jsx';
import Horizon from './Horizon.jsx';

const tools = [
  ['Body check-in', '/checkin', 'track', 'pain symptoms'],
  ['Posture scan', '/ai-scan', 'camera', 'ai camera'],
  ['Desk audit', '/desk', 'check', 'ergonomics chair setup'],
  ['Posture Guard', '/guard', 'shield', 'camera monitor'],
  ['Quick relief', '/relief', 'playCircle', 'exercise routines'],
  ['Pain map', '/track', 'pulse', 'log body tracker'],
  ['Move plan', '/plan', 'track', 'daily routine'],
  ['Progress', '/progress', 'pulse', 'history stats'],
  ['Pain Bingo', '/bingo', 'play', 'game symptoms'],
  ['Muscle challenge', '/challenge', 'dumbbell', 'game'],
  ['Hardware scan', '/scan', 'scan', 'self check'],
  ['Posture lab', '/posture', 'spark', 'spine setup'],
  ['Health shots', '/shots', 'playCircle', 'videos'],
  ['Clinical insights', '/feed', 'feed', 'articles'],
  ['Find a physio', '/consult', 'you', 'therapy chat'],
  ['The science', '/science', 'feed', 'research evidence'],
];

export function Finder() {
  const ref = useRef(null);
  const [query, search] = useState('');
  const matches = tools.filter(([label,,,keywords]) =>
    query.trim().toLowerCase().split(/\s+/).every(term => (label.toLowerCase()+' '+keywords).includes(term)));
  return <>
    <button className="finder-open" onClick={()=>{search('');ref.current.showModal();}}>
      <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/></svg> Tools
    </button>
    <dialog className="finder" ref={ref} aria-label="Find a tool">
      <div className="row between"><b>Find a tool</b><button onClick={()=>ref.current.close()} aria-label="Close">×</button></div>
      <input type="search" aria-label="Search tools" placeholder="Try pain, desk or camera" value={query} onChange={e=>search(e.target.value)}/>
      <div className="found">{matches.map(([label,to,icon])=>
        <Link key={to} to={to} onClick={()=>ref.current.close()}><Icon name={icon}/>{label}<Icon name="next" size={16}/></Link>)}
        {!matches.length && <p>No matches. Try “pain” or “desk”.</p>}
      </div>
    </dialog>
  </>;
}

export function BreakClock() {
  const {s:{sit},actions} = useStore();
  const [expanded, toggle] = useState(false);
  const running = !!sit.start;
  useTicker(running && !sit.notified, 1000);
  const total = sit.goal*60;
  const left = running ? Math.max(0,total-Math.floor((Date.now()-sit.start)/1000)) : total;
  const clock = [Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':');
  return <section className="clock">
    <div className="row">
      <Ring size={46} stroke={5} pct={100*(1-left/total)} track="#c4e6dc" color="#087562"><Icon name="pulse" size={18}/></Ring>
      <button className="duration" aria-expanded={expanded} onClick={()=>toggle(!expanded)}>
        <small>{!left?'Time to move':running?'Next break':'Break timer'} {expanded?'▴':'▾'}</small>
        <b>{clock}</b>
      </button>
      {running ? <Link className="start-clock" to="/play/desk-reset">Move now</Link>
        : <button className="start-clock" onClick={()=>{actions.startSit();toggle(false);}}>Start timer</button>}
    </div>
    {expanded && <div className="options">
      {running ? <button onClick={actions.stopSit}>Stop timer</button> :
        [20,30,45,60].map(n=><button key={n} aria-pressed={sit.goal===n} onClick={()=>actions.setSitGoal(n)}>{n} min</button>)}
      <p>Keep this tab open for reminders. A completed routine restarts an active timer.</p>
      {'Notification' in window && Notification.permission==='default' && <button onClick={async e=>{
        const button=e.currentTarget;
        try { button.textContent=(await Notification.requestPermission())==='granted'?'Notifications enabled':'In-app reminders only'; }
        catch { button.textContent='In-app reminders only'; }
      }}>Enable notifications</button>}
    </div>}
  </section>;
}

export function Workbench() {
  const {s} = useStore();
  const {path} = useRoute();
  if(!s.onboarded) return null;
  const links = [['Today','/home','home'],...tools.slice(6,8),tools[2],tools[3],tools[4],
    ['Profile','/profile','you']];
  if(s.role==='physio') links.unshift(['Studio','/studio','spark']);
  return <aside className="bench">
    <Link to="/home"><Wordmark big/></Link>
    <nav aria-label="Workspace">{links.map(([label,to,icon])=>
      <Link key={to} to={to} aria-current={(path==='/'?'/home':path)===to?'page':undefined}><Icon name={icon}/>{label}</Link>)}</nav>
    {!buildPlan(s).paused && <>
    <Link className="mini-view" to="/play/desk-reset"><Horizon/><b>80-second desk reset <Icon name="arrow"/></b></Link>
    <BreakClock/>
    </>}
    <Link className="mission-link" to="/mission">MotionPlus Physio · Our mission</Link>
  </aside>;
}
