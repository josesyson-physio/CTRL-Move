import { useEffect, useRef } from 'react';
import { go, match, useRoute } from './lib/router.jsx';
import { StoreProvider, useStore } from './lib/store.jsx';
import { Toasts } from './components/ui.jsx';
import { Workbench } from './components/Workbench.jsx';
import './workspace.css';
import './pocket.css';
import { buildPlan } from './lib/plan.js';
import Home from './screens/Home.jsx';
import PainMap from './screens/PainMap.jsx';
import Bingo from './screens/Bingo.jsx';
import Posture from './screens/Posture.jsx';
import BingoSymptom from './screens/BingoSymptom.jsx';
import Scan from './screens/Scan.jsx';
import ScanResult from './screens/ScanResult.jsx';
import Challenge from './screens/Challenge.jsx';
import Relief from './screens/Relief.jsx';
import Player from './screens/Player.jsx';
import Feed from './screens/Feed.jsx';
import Reader from './screens/Reader.jsx';
import PhysioUpload from './screens/PhysioUpload.jsx';
import Consult from './screens/Consult.jsx';
import Profile from './screens/Profile.jsx';
import Mission from './screens/Mission.jsx';
import Shots from './screens/Shots.jsx';
import PhysioProfile from './screens/PhysioProfile.jsx';
import Exercise from './screens/Exercise.jsx';
import { ChatInbox, ChatThread } from './screens/Chat.jsx';
import Book from './screens/Book.jsx';
import Session from './screens/Session.jsx';
import Studio, { StudioExercise, StudioGroup, StudioThread } from './screens/Studio.jsx';
import AiScan, { AiScanResult } from './screens/AiScan.jsx';
import Guard from './screens/Guard.jsx';
import CheckIn, { CheckInDone } from './screens/CheckIn.jsx';
import DeskAudit from './screens/DeskAudit.jsx';
import Plan from './screens/Plan.jsx';
import Progress from './screens/Progress.jsx';
import Report from './screens/Report.jsx';
import Science from './screens/Science.jsx';

function Screen() {
  const { path, query } = useRoute();
  const { s } = useStore();
  const device = useRef(null);

  useEffect(() => { if (device.current) device.current.scrollTop = 0; }, [path]);

  useEffect(()=>{
    document.documentElement.classList.toggle('still',!!s.settings.still);
    document.documentElement.classList.toggle('largeGuide',!!s.settings.large);
  },[s.settings.still,s.settings.large]);
  let el;
  let p;
  if (path === '/mission') el = <Mission />;
  else if (['/move','/journal','/workplace','/evidence'].includes(path)) el = <Home key={path} page={path.slice(1)}/>;
  else if (path === '/') el = <Home/>;
  else if ((path.startsWith('/play/') || path==='/relief' || path==='/challenge') && buildPlan(s).paused) el = <Plan/>;
  else if (path === '/home') el = <Home />;
  else if (path === '/track') el = <PainMap />;
  else if (path === '/posture') el = <Posture />;
  else if (path === '/bingo') el = <Bingo />;
  else if ((p = match('/bingo/:slug', path))) el = <BingoSymptom slug={p.slug} />;
  else if (path === '/scan') el = <Scan />;
  else if (path === '/scan/result') el = <ScanResult />;
  else if (path === '/challenge') el = <Challenge />;
  else if (path === '/relief') el = <Relief />;
  else if ((p = match('/play/:id', path))) el = <Player key={p.id + (query.get('post') || '') + (query.get('slot') || '')} id={p.id} postId={query.get('post')} slot={query.get('slot')} />;
  else if (path === '/ai-scan') el = <AiScan />;
  else if ((p = match('/ai-scan/:id', path))) el = <AiScanResult key={p.id} id={p.id} />;
  else if (path === '/guard') el = <Guard />;
  else if (path === '/checkin') el = <CheckIn key={query.get('weekly') || 'full'} weekly={query.get('weekly') === '1'} />;
  else if (path === '/checkin/done') el = <CheckInDone />;
  else if (path === '/desk') el = <DeskAudit />;
  else if (path === '/plan') el = <Plan />;
  else if (path === '/progress') el = <Progress />;
  else if (path === '/report') el = <Report key={query.get('id') || ''} id={query.get('id')} />;
  else if (path === '/science') el = <Science />;
  else if (path === '/feed') el = <Feed />;
  else if (path === '/feed/new') el = <PhysioUpload key={query.get('type') || ''} initialType={query.get('type')} />;
  else if (path === '/shots') el = <Shots start={query.get('i')} />;
  else if ((p = match('/feed/:id', path))) el = <Reader id={p.id} />;
  else if (path === '/consult') el = <Consult key={query.get('tab') || ''} tab={query.get('tab')} />;
  else if ((p = match('/physio/:id', path))) el = <PhysioProfile key={p.id} id={p.id} />;
  else if ((p = match('/ex/:id', path))) el = <Exercise key={p.id} id={p.id} />;
  else if (path === '/chat') el = <ChatInbox />;
  else if ((p = match('/chat/:id', path))) el = <ChatThread key={p.id} id={p.id} />;
  else if ((p = match('/book/:id', path))) el = <Book key={p.id} id={p.id} />;
  else if ((p = match('/session/:id', path))) el = <Session key={p.id} id={p.id} />;
  else if (path === '/studio') el = <Studio />;
  else if (path === '/studio/exercise') el = <StudioExercise />;
  else if (path === '/studio/group') el = <StudioGroup />;
  else if ((p = match('/studio/inbox/:id', path))) el = <StudioThread key={p.id} id={p.id} />;
  else if (path === '/profile') el = <Profile />;
  else el = <Home />;

  return <div className="device" ref={device}>{el}</div>;
}

// Fires the "time to move" reminder when a work block ends.
function SitWatcher() {
  const { s, actions, toast } = useStore();
  useEffect(() => {
    if (!s.sit.start || s.sit.notified || buildPlan(s).paused) return undefined;
    const check = () => {
      if (Date.now() - s.sit.start < s.sit.goal * 60000) return;
      actions.markSitNotified();
      toast('Time for a break. Choose a pause that suits you.');
      try {
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Time to move', { body: 'Your desk reset is ready in Ctrl+Move.', icon: './icon.svg' });
        }
      } catch (e) { /* some browsers only allow notifications from a service worker */ }
      if (s.settings.haptics && navigator.vibrate) navigator.vibrate([120, 80, 120]);
    };
    check();
    const t = setInterval(check, 10000);
    return () => clearInterval(t);
  }, [s.sit.start, s.sit.notified, s.sit.goal, s.redFlags, s.settings.haptics]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <div className="stage">
        <Workbench />
        <Screen />
      </div>
      <SitWatcher />
      <Toasts />
    </StoreProvider>
  );
}

export { go };
