import { breaks } from '../lib/pocket.js';
import { useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { dayKey, monthGrid } from '../lib/score.js';
import { Icon, Sheet, TabBar } from '../components/ui.jsx';

const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function Profile() {
  const { s, actions, toast } = useStore();
  const [offset, setOffset] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const now = new Date();
  const view = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const cells = monthGrid(view.getFullYear(), view.getMonth());
  const today = dayKey();

  const exportData = () => {
    const blob = new Blob([actions.exportData()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ctrl-move-${today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  return (
    <main className="screen">
      <header className="home-head">
        <h1 style={{ margin: 0, fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 800, letterSpacing: '-.03em' }}>You</h1>
        <Link to="/evidence" className="icon-btn" aria-label="Research and sources"><Icon name="spark" /></Link>
      </header>

      <section className="card dark mx mt14 row" style={{ padding: 20, borderRadius: 26, gap: 16 }}>
        <span style={{ width: 60, height: 60, borderRadius: 20, background: 'var(--lime)', color: 'var(--ink)', display: 'grid', placeItems: 'center', fontFamily: 'var(--f-display)', fontWeight: 800, fontSize: 26, flex: '0 0 auto' }}>
          {(s.name || 'Y').slice(0, 1).toUpperCase()}
        </span>
        <div className="grow">
          <label htmlFor="name" className="sr-only" style={{ position: 'absolute', left: -9999 }}>Your name</label>
          <input id="name" value={s.name} placeholder="Add your name" onChange={(e) => actions.setName(e.target.value)} maxLength={30}
            style={{ background: 'transparent', border: 0, color: '#fff', fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', padding: 0, width: '100%' }} />
          <div className="mono" style={{ fontSize: 12, color: 'var(--night-text)', marginTop: 4 }}>{s.role === 'physio' ? 'PHYSIO · VERIFICATION PENDING' : 'ON THIS DEVICE'}</div>
          <div className="row" style={{ gap: 6, marginTop: 8, fontSize: 12, fontWeight: 700, color: 'var(--lime)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--lime)' }} />{s.role === 'physio' ? 'Physio mode' : 'Active member'}
          </div>
        </div>
      </section>

      <div className="section-head"><h2 className="h-section">Make it yours</h2></div>
      <section className="card mx prefs">
        <label>First break shown
          <select value={s.settings.preferred??0} onChange={e=>actions.setSetting('preferred',+e.target.value)}>
            {breaks.map((item,i)=><option value={i} key={i}>{item.title}</option>)}
          </select>
        </label>
        {[
          ['voice','Voice and break sounds',s.settings.voice!==false],
          ['haptics','Vibrate for breaks',s.settings.haptics!==false],
          ['still','Reduce motion',!!s.settings.still],
          ['large','Larger guidance text',!!s.settings.large]
        ].map(([id,label,on])=><button role="switch" aria-checked={on} key={id} onClick={()=>actions.setSetting(id,!on)}>{label}<i/></button>)}
      </section>
      <section className="card mx mt12" style={{ padding: 16 }}>
        <div className="row between">
          <h2 className="h-card" style={{ fontFamily: 'var(--f-display)' }}>{view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2>
          <div className="row" style={{ gap: 4 }}>
            <button className="icon-btn" style={{ background: 'var(--ground)', border: 0 }} aria-label="Previous month" onClick={() => setOffset(offset - 1)}><Icon name="back" size={16} width={2} /></button>
            <button className="icon-btn" style={{ background: 'var(--ground)', border: 0 }} aria-label="Next month" onClick={() => setOffset(Math.min(0, offset + 1))} disabled={offset >= 0}><Icon name="next" size={16} width={2} /></button>
          </div>
        </div>
        <div className="month">
          {DOW.map((d, i) => <span key={i} className="w">{d}</span>)}
          {cells.map((d, i) => {
            if (!d) return <span key={i} className="c" />;
            const k = dayKey(d);
            const cls = k === today ? 'today' : s.activeDays[k] ? 'active' : k > today ? 'future' : '';
            return <span key={i} className={'c ' + cls}><span>{d.getDate()}</span></span>;
          })}
        </div>
        <div className="legend" style={{ justifyContent: 'flex-start' }}>
          <span><i style={{ background: 'var(--lime)', border: '1px solid var(--ink)' }} />Active day</span>
          <span><i style={{ background: 'var(--ink)' }} />Today</span>
        </div>
      </section>

      <section className="card mx mt18" style={{ padding: '0 16px' }}>
        <button className="link-row" onClick={() => { actions.setRole(s.role === 'physio' ? 'user' : 'physio'); toast(s.role === 'physio' ? 'Switched to member mode' : 'Physio mode on · verification pending'); }}>
          {s.role === 'physio' ? 'Switch to member mode' : "I'm a physiotherapist"} <Icon name="next" size={18} width={2} />
        </button>
        {s.role === 'physio' && <Link to="/studio" className="link-row">Physio Studio <Icon name="next" size={18} width={2} /></Link>}
        <Link to="/progress" className="link-row">My progress <Icon name="next" size={18} width={2} /></Link>
        <Link to="/ai-scan" className="link-row">AI posture scans <Icon name="next" size={18} width={2} /></Link>
        <Link to="/report" className="link-row">Latest posture report <Icon name="next" size={18} width={2} /></Link>
        <Link to="/checkin?weekly=1" className="link-row">Weekly check-in <Icon name="next" size={18} width={2} /></Link>
        <Link to="/evidence" className="link-row">The science behind Ctrl+Move <Icon name="next" size={18} width={2} /></Link>
        <button className="link-row" onClick={exportData}>Export my data <Icon name="download" size={18} /></button>
        <button className="link-row" style={{ color: 'var(--red)' }} onClick={() => setConfirm(true)}>Reset all data <Icon name="next" size={18} width={2} /></button>
      </section>
      <p className="muted" style={{ fontSize: 12, textAlign: 'center', margin: '18px 32px 0' }}>Ctrl+Move v1.0 · by MotionPlus Physio</p>
      <div className="spacer" />
      <TabBar active="you" />

      {confirm && (
        <Sheet labelledBy="reset-title" onClose={() => setConfirm(false)}>
          <h2 id="reset-title" className="h-section">Reset everything?</h2>
          <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>This clears your scans and posture photos, check-ins, plan, pain logs, guided breaks and settings on this device. Export first if you want a copy.</p>
          <div className="grid2">
            <button className="btn md" onClick={() => setConfirm(false)}>Cancel</button>
            <button className="btn md ink" style={{ background: 'var(--red)', borderColor: 'var(--red)' }} onClick={() => { actions.resetAll(); setConfirm(false); go('/'); }}>Reset</button>
          </div>
        </Sheet>
      )}
    </main>
  );
}

