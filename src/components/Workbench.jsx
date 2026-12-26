import { buildPlan } from '../lib/plan.js';
import { useState, useRef } from 'react';
import { Link, useRoute } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { Icon, Wordmark } from './ui.jsx';
import { FocusClock } from './FocusClock.jsx';
import Valley from './Valley.jsx';

const tools = [
  ['Body check-in', '/checkin', 'track', 'pain symptoms'],
  ['Posture scan', '/ai-scan', 'camera', 'ai camera'],
  ['Desk audit', '/desk', 'check', 'ergonomics chair setup'],
  ['Posture Guard', '/guard', 'shield', 'camera monitor'],
  ['Quick relief', '/relief', 'playCircle', 'exercise routines'],
  ['Pain map', '/track', 'pulse', 'log body tracker'],
  ['Move plan', '/plan', 'track', 'daily routine'],
  ['Progress', '/progress', 'pulse', 'history stats'],
  ['Guided breaks','/move','playCircle','eyes walk seated movement'],
  ['Weekly journal','/journal','pulse','log comfort progress summary'],
  ['Research and sources','/evidence','feed','astra science evidence'],
  ['Desk setup guide','/posture','scan','ergonomics'],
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

export function Workbench() {
  const {s} = useStore();
  const {path} = useRoute();

  const links = [['Today','/home','home'],['Move','/move','playCircle'],['Desk','/workplace','scan'],['Journal','/journal','pulse'],tools[6],tools[0],
    ['Profile','/profile','you']];
  if(s.role==='physio') links.unshift(['Studio','/studio','spark']);
  return <aside className="bench">
    <Link to="/home"><Wordmark big/></Link>
    <nav aria-label="Workspace">{links.map(([label,to,icon])=>
      <Link key={to} to={to} aria-current={(path==='/'?'/home':path)===to?'page':undefined}><Icon name={icon}/>{label}</Link>)}</nav>
    {!buildPlan(s).paused && <>
    <Link className="mini-view" to="/move"><Valley/><b>Take a guided break <Icon name="arrow"/></b></Link>
    <FocusClock/>
    </>}
    <Link className="mission-link" to="/evidence">A note from Astra · Sources</Link>
  </aside>;
}
