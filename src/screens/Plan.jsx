import { useState } from 'react';
import { Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { allDoneFor, buildPlan, dayProgress, slotProgress, weekKey } from '../lib/plan.js';
import { dayKey } from '../lib/score.js';
import { MOVES, playLink, sessionSeconds } from '../data/routines.js';
import { SOURCES } from '../data/science.js';
import { Icon, Ring, TabBar, TopBar } from '../components/ui.jsx';
import { BreakSession } from '../components/Breaks.jsx';
import { BREAKS } from '../data/breaks.js';

const MICRO = BREAKS.filter((b) => b.slot === 'micro');

const short = (id) => {
  const c = SOURCES[id] && SOURCES[id].cite;
  if (!c) return '';
  const m = c.match(/^([^,.]+)[^.]*?\.\s.*?(\d{4})/);
  return m ? `${m[1].split(' ')[0]} ${m[2]}` : '';
};

export { allDoneFor } from '../lib/plan.js';

export default function Plan() {
  const { s, actions, toast } = useStore();
  const plan = buildPlan(s);
  const today = ((s.plan && s.plan.done) || {})[dayKey()] || {};
  const prog = dayProgress(plan, s);
  const started = s.plan && s.plan.startedAt;
  const allDone = allDoneFor(plan);
  const tick = (slot, n) => actions.planTick(slot.id, n, slot.xp, slot.target, allDone);
  const [brk, setBrk] = useState(null);
  const daySeed = Math.floor(Date.now() / 86400000);
  const breakFor = (slot, done) => (slot.id === 'eyes' ? 'eyes' : MICRO[(daySeed + done) % MICRO.length].id);
  const discomfort = plan.pauseReason === 'discomfort';

  return (
    <main className="screen">
      <TopBar title="Your Move Plan" sub={started ? `Week ${plan.week}${plan.week > 4 ? ' · maintenance' : ' of 4'}` : 'Built from your results'} />

      {plan.paused ? (
        <section className="card mx mt18 safety-card soon">
          <span className="alert-ico"><Icon name="shield" size={24} /></span>
          <h2>Plan paused for your safety</h2>
          <p>{discomfort
            ? 'You rated discomfort 7/10 or higher, or it got worse after a break. Movement is paused as a precaution. Seek medical advice if it is severe, new or getting worse.'
            : 'Your safety answers mean a doctor should check you before you exercise. When you have been cleared, tap below to start.'}</p>
          <div className="stack" style={{ gap: 8 }}>
            <button className="btn block" style={{ background: '#fff' }} onClick={() => { actions.clearRedFlags(); toast('Plan unlocked'); }}>{discomfort ? 'A clinician has cleared me' : 'A doctor has cleared me'}</button>
            <Link to="/checkin" className="btn text block">{discomfort ? 'Review the warning signs' : 'Redo the safety check'}</Link>
          </div>
        </section>
      ) : (
        <>
          <section className="card dark mx mt18 plan-hero">
            <Ring size={104} stroke={9} pct={Math.round(prog.pct * 100)} color="#4FE3C1">
              <span style={{ fontFamily: 'var(--f-display)', fontSize: 30, fontWeight: 800 }}>{Math.round(prog.pct * 100)}%</span>
            </Ring>
            <div className="grow">
              <span className="eyebrow" style={{ color: 'var(--lime)' }}>Today</span>
              <b className="result-label" style={{ fontSize: 22 }}>{prog.complete === prog.total ? 'Plan complete. Great work.' : `${prog.complete} of ${prog.total} done`}</b>
              <span style={{ display: 'block', fontSize: 13, color: 'var(--night-text)', marginTop: 4 }}>
                Focus: {plan.focus.map((f) => f.name).join(', ')}
              </span>
            </div>
          </section>
          {!started && (
            <section className="card mx mt12 row" style={{ gap: 12 }}>
              <span className="grow" style={{ fontSize: 14, lineHeight: 1.45 }}><b>Start your 4-week plan.</b> Doses step up each week as your body adapts.</span>
              <button className="btn sm ink" onClick={() => { actions.startPlan(); toast('Plan started · week 1'); }}>Start</button>
            </section>
          )}
        </>
      )}

      {plan.due.length > 0 && (
        <>
          <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>{plan.paused ? 'Meanwhile' : 'Make your plan smarter'}</h2></div>
          <section className="card list mx">
            {plan.due.map((d) => (
              <Link key={d.id} to={d.to} className="routine-row">
                <span className="num-box" style={{ background: 'var(--ink)', color: 'var(--lime)' }}><Icon name={d.id === 'scan' ? 'scan' : d.id === 'desk' ? 'settings' : d.id === 'safety' ? 'shield' : 'pulse'} size={18} /></span>
                <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{d.title}</b><span className="sub">{d.sub}</span></span>
                <Icon name="next" size={18} width={2} />
              </Link>
            ))}
          </section>
        </>
      )}

      {!plan.paused && (
        <>
          <div className="section-head"><h2 className="h-section">Today's prescription</h2><span className="eyebrow">Tap to start</span></div>
          <section className="stack mx" style={{ gap: 12 }}>
            {plan.slots.map((slot, n) => {
              const p = slotProgress(slot, today);
              const secs = slot.moves ? sessionSeconds(slot.moves) : 0;
              return (
                <article key={slot.id} className={'card rx' + (p.complete ? ' done' : '')}>
                  <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
                    <span className={'slot-n' + (p.complete ? ' done' : '')}>{p.complete ? <Icon name="check" size={16} width={3} /> : n + 1}</span>
                    <span className="grow">
                      <b className="slot-title">{slot.title}</b>
                      <span className="sub" style={{ display: 'block' }}>{slot.when}{secs ? ` · ${Math.max(1, Math.round(secs / 60))} min` : ''}</span>
                    </span>
                    <span className="slot-count">
                      {slot.kind === 'minutes' ? `${p.value}/${slot.target} min` : slot.kind === 'count' ? `${p.value}/${slot.target}` : p.complete ? 'Done' : ''}
                    </span>
                  </div>
                  {slot.kind !== 'minutes' && slot.moves && (
                    <div className="move-chips">{slot.moves.map((m) => <span key={m} className="move-chip static">{MOVES[m].name}</span>)}</div>
                  )}
                  {slot.note && <p className="sub" style={{ margin: '8px 0 0' }}>{slot.note}</p>}
                  <div className="slot-bar"><i style={{ width: `${p.pct * 100}%` }} /></div>
                  <div className="row between" style={{ marginTop: 10, gap: 8 }}>
                    <span className="why"><Icon name="info" size={14} /> {slot.why} <Link to="/science">{short(slot.source)}</Link></span>
                  </div>
                  <div className="row" style={{ gap: 8, marginTop: 10 }}>
                    {slot.kind === 'minutes' ? (
                      <>
                        <button className="btn sm ink" onClick={() => tick(slot, slot.step)}>+{slot.step} min</button>
                        {p.value > 0 && <button className="btn sm" onClick={() => actions.planTick(slot.id, -slot.step, 0)}>Undo</button>}
                      </>
                    ) : (
                      <>
                        <Link to={playLink(slot.moves, slot.title, slot.id)} className={'btn sm ' + (p.complete ? '' : 'ink')}>
                          <Icon name="playCircle" size={16} /> {p.complete && slot.kind === 'session' ? 'Do again' : 'Start'}
                        </Link>
                        {slot.kind === 'count' && <button className="btn sm lime" onClick={() => setBrk(breakFor(slot, p.value))}>Guided break</button>}
                        {slot.kind === 'count' && <button className="btn sm" onClick={() => tick(slot, 1)}>I did one</button>}
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>This week</h2></div>
          <section className="stack mx" style={{ gap: 10 }}>
            {plan.weekly.map((w) => (
              <div key={w.id} className="card week-goal">
                <div className="row between">
                  <b>{w.title}</b>
                  <span className="slot-count">{w.value}/{w.target} {w.unit}</span>
                </div>
                <div className="slot-bar"><i style={{ width: `${Math.min(100, (w.value / w.target) * 100)}%` }} /></div>
                <p className="sub" style={{ margin: '8px 0 0' }}>{w.why}</p>
                {w.id === 'activity' && (
                  <div className="row" style={{ gap: 8, marginTop: 10 }}>
                    <button className="btn sm" onClick={() => actions.addActivity(weekKey(), 10)}>+10 min</button>
                    <button className="btn sm ink" onClick={() => actions.addActivity(weekKey(), 30)}>+30 min</button>
                  </div>
                )}
              </div>
            ))}
          </section>
        </>
      )}

      <section className="card list mx mt14">
        <Link to="/journal" className="routine-row">
          <span className="num-box" style={{ background: '#D6EEE4', color: '#144C43' }}><Icon name="pulse" size={18} /></span>
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>My week</b><span className="sub">Breaks, discomfort ratings and a summary for your physio</span></span>
          <Icon name="next" size={18} width={2} />
        </Link>
        <Link to="/move" className="routine-row">
          <span className="num-box" style={{ background: '#FCE4CB', color: '#673A23' }}><Icon name="playCircle" size={18} /></span>
          <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>Build my breaks</b><span className="sub">8 guided desk breaks with sources</span></span>
          <Icon name="next" size={18} width={2} />
        </Link>
      </section>

      <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>Why these areas</h2></div>
      <section className="card list mx">
        {plan.focus.map((f) => (
          <div key={f.id} className="routine-row" style={{ alignItems: 'flex-start' }}>
            <span className="num-box" style={{ background: 'var(--ground)', color: 'var(--ink)' }}><Icon name="track" size={18} /></span>
            <span className="grow"><b style={{ display: 'block', fontSize: 15 }}>{f.name}</b><span className="sub">{f.reasons.slice(0, 3).join(' · ')}</span></span>
          </div>
        ))}
      </section>
      <p className="muted mx mt14" style={{ fontSize: 12, lineHeight: 1.5 }}>
        General guidance for healthy adults, not a treatment for an injury. Stop any exercise that causes sharp pain, numbness or dizziness. {started && <button className="btn text" style={{ padding: 0, minHeight: 0, fontSize: 12 }} onClick={() => { actions.restartPlan(); toast('Plan restarted at week 1'); }}>Restart at week 1</button>}
      </p>
      <div className="spacer" />
      {brk && <BreakSession breakId={brk} onClose={() => setBrk(null)} />}
      <TabBar active="track" />
    </main>
  );
}
