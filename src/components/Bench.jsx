import { Link, useRoute } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { buildPlan } from '../lib/plan.js';
import { Icon, Wordmark } from './ui.jsx';
import Valley from './Valley.jsx';
import FocusTimer from './FocusTimer.jsx';

const NAV = [
  ['Today', '/home', 'home'],
  ['My plan', '/plan', 'track'],
  ['Desk breaks', '/move', 'playCircle'],
  ['Self-care library', '/library', 'feed'],
  ['AI Posture Scan', '/ai-scan', 'camera'],
  ['Posture Guard', '/guard', 'shield'],
  ['Play', '/bingo', 'play'],
  ['Feed', '/feed', 'comment'],
  ['My week', '/journal', 'pulse'],
  ['Profile', '/profile', 'you'],
];

// Desktop sidebar (hidden on phones): navigation, a break postcard and the focus timer.
export default function Bench() {
  const { s } = useStore();
  const { path } = useRoute();
  const here = path === '/' ? '/home' : path;
  const paused = buildPlan(s).paused;
  return (
    <aside className="bench">
      <Link to="/home"><Wordmark big /></Link>
      <nav aria-label="Workspace">
        {NAV.map(([name, to, icon]) => (
          <Link key={to} to={to} aria-current={here === to || here.startsWith(to + '/') ? 'page' : undefined}><Icon name={icon} />{name}</Link>
        ))}
      </nav>
      {!paused && (
        <>
          <Link className="mini-view" to="/move">
            <Valley index={0} />
            <b>Take a guided break <Icon name="arrow" /></b>
          </Link>
          <FocusTimer />
        </>
      )}
      <Link className="mission-link" to="/science">The science behind Ctrl+Move</Link>
    </aside>
  );
}
