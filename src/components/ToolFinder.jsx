import { useRef, useState } from 'react';
import { Link } from '../lib/router.jsx';
import { GUIDES } from '../data/library.js';
import { Icon } from './ui.jsx';

// Every tool in the app, with words people might search for.
export const TOOLS = [
  ['AI Posture Scan', '/ai-scan', 'camera', 'camera photo posture scan measure angles head shoulders hips detect'],
  ['Posture Guard', '/guard', 'shield', 'webcam camera live slouch nudge monitor desk'],
  ['My Move Plan', '/plan', 'track', 'plan prescription exercise daily strength routine'],
  ['Guided desk breaks', '/move', 'playCircle', 'break timer eyes walk shoulders sitting neck breathing relax'],
  ['Self-care library', '/library', 'feed', 'guides learn anywhere ' + GUIDES.map((x) => x.title).join(' ')],
  ['Body Check-in', '/checkin', 'shield', 'pain symptoms safety warning signs check in weekly'],
  ['Pain map', '/track', 'pulse', 'log pain body map tracker'],
  ['Desk Audit', '/desk', 'scan', 'ergonomics chair setup keyboard monitor mouse desk score workspace'],
  ['My week journal', '/journal', 'pulse', 'journal week record summary physio notes'],
  ['Progress charts', '/progress', 'chart', 'progress charts trend posture score history'],
  ['Posture report', '/report', 'download', 'report print pdf share physio'],
  ['Pain Bingo', '/bingo', 'play', 'game symptoms bingo play'],
  ['Muscle Challenge', '/challenge', 'dumbbell', 'challenge game strength test'],
  ['Hardware Scan', '/scan', 'scan', 'self-check body systems quiz'],
  ['Quick Relief', '/relief', 'playCircle', 'relief routines exercise stretch'],
  ['Posture Lab', '/posture', 'spark', 'desk posture checkpoints habits seated'],
  ['Feed and insights', '/feed', 'feed', 'articles insights stories physio posts read'],
  ['Health Shots', '/shots', 'video', 'videos clips short'],
  ['Tele-therapy', '/consult', 'video', 'physio book appointment group class online video session'],
  ['Chat with a physio', '/chat', 'comment', 'message physiotherapist ask question'],
  ['The science', '/science', 'info', 'research evidence sources studies'],
  ['Profile and settings', '/profile', 'you', 'settings delete reset export privacy voice sound motion text'],
];

export default function ToolFinder() {
  const ref = useRef(null);
  const [q, setQ] = useState('');
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = TOOLS.filter(([name, , , keys]) => words.every((w) => `${name} ${keys}`.toLowerCase().includes(w)));
  const close = () => { try { ref.current.close(); } catch (e) { /* closed */ } };
  return (
    <>
      <button className="finder-open" onClick={() => { setQ(''); try { ref.current.showModal(); } catch (e) { ref.current.setAttribute('open', ''); } }}>
        <Icon name="search" size={18} width={2} /> Tools
      </button>
      <dialog className="finder" ref={ref} aria-label="Find a tool">
        <div className="row between">
          <b>Find a tool</b>
          <button onClick={close} aria-label="Close">×</button>
        </div>
        <input type="search" aria-label="Search tools" placeholder="Try pain, desk or camera" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="found">
          {found.map(([name, to, icon]) => (
            <Link key={to} to={to} onClick={close}><Icon name={icon} />{name}<Icon name="next" size={16} /></Link>
          ))}
          {!found.length && <p>No matches. Try “pain” or “desk”.</p>}
        </div>
      </dialog>
    </>
  );
}
