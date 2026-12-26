import { useEffect, useRef } from 'react';
import { go, useRoute } from './lib/router.jsx';
import { StoreProvider, useStore } from './lib/personal.jsx';
import { Toasts } from './components/ui.jsx';
import { Workbench } from './components/Workbench.jsx';
import './workspace.css';
import './pocket.css';
import './library.css';
import Home from './screens/Home.jsx';
import PainMap from './screens/PainMap.jsx';
import Profile from './screens/Profile.jsx';
import CheckIn, {CheckInDone} from './screens/CheckIn.jsx';
import {personalPause} from './lib/pocket.js';

function Screen() {
  const { path, query } = useRoute();
  const { s } = useStore();
  const device = useRef(null);

  useEffect(() => { if (device.current) device.current.scrollTop = 0; }, [path]);

  useEffect(()=>{
    document.documentElement.classList.toggle('still',!!s.settings.still);
    document.documentElement.classList.toggle('largeGuide',!!s.settings.large);
  },[s.settings.still,s.settings.large]);
  const aliases={'/plan':'move','/desk':'workplace','/progress':'journal','/relief':'move','/science':'evidence'};
  const page=aliases[path]||(['move','journal','workplace','library','evidence'].includes(path.slice(1))?path.slice(1):'home');
  let el=<Home key={page} page={page}/>;
  if(path==='/track') el=<PainMap/>;
  if(path==='/checkin') el=<CheckIn key={query.get('weekly')||'full'} weekly={query.get('weekly')==='1'}/>;
  if(path==='/checkin/done') el=<CheckInDone/>;
  if(path==='/profile') el=<Profile/>;

  return <div className="device" ref={device}>{el}</div>;
}

// Fires the "time to move" reminder when a work block ends.
function SitWatcher() {
  const { s, actions, toast } = useStore();
  useEffect(() => {
    if (!s.sit.start || s.sit.notified || personalPause(s).paused) return undefined;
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
  }, [s.sit.start, s.sit.notified, s.sit.goal, s.redFlags, s.discomfortPause, s.settings.haptics]); // eslint-disable-line react-hooks/exhaustive-deps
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
