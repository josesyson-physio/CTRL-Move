import { useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { Icon, Wordmark } from '../components/ui.jsx';
import Horizon from '../components/Horizon.jsx';

const paths = [
  ['My day', 'Start with a body check-in, posture scan and desk audit.', '/home'],
  ['Take a break', 'Follow a 80-second desk reset for your neck, wrists and eyes.', '/play/desk-reset'],
  ['Scan posture', 'Use your camera to check your posture on this device.', '/ai-scan'],
];

export default function Splash() {
  const { actions } = useStore();
  const [name, setName] = useState('');
  const [choice, select] = useState(0);
  function start(role) {
    actions.onboard({ name: name.trim(), role });
    go(role === 'physio' ? '/studio' : paths[choice][2]);
  }
  return <main className="welcome">
    <header><Wordmark big/><Link to="/mission">Our mission</Link></header>
    <div className="vista"><Horizon/></div>
    <form onSubmit={e => { e.preventDefault(); start('user'); }}>
      <h1>Desk time.<br/><em>Move time.</em></h1>
      <fieldset>
        <legend>Where would you like to start?</legend>
        <div>{paths.map(([label], i) => <button type="button" key={label} aria-pressed={i === choice} onClick={()=>select(i)}>{label}</button>)}</div>
        <p aria-live="polite">{paths[choice][1]}</p>
      </fieldset>
      <label htmlFor="your-name">First name <span>(optional)</span></label>
      <input id="your-name" placeholder="What should we call you?" value={name} onChange={e=>setName(e.target.value)} maxLength={30} autoComplete="given-name"/>
      <button className="launch">{choice ? paths[choice][0] : 'Get started'} <Icon name="arrow" size={20}/></button>
      <button type="button" className="for-pt" onClick={()=>start('physio')}>I'm a physiotherapist</button>
    </form>
    <footer>MotionPlus Physio · For self-checks only. This app does not diagnose.</footer>
  </main>;
}
