import { useState } from 'react';
import ShotCard from '../components/ShotCard.jsx';
import { allShots } from '../lib/people.js';
import { Link, go } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { dayKey, greeting, levelProgress, streakOf, systemStatus } from '../lib/score.js';
import { SEED_POSTS } from '../data/feed.js';
import { Bolt, Icon, Ring, TabBar, Wordmark } from '../components/ui.jsx';
import { Cover, hasCover } from '../components/covers.jsx';
import { buildPlan, dayProgress, latest, selfScans, slotProgress } from '../lib/plan.js';
import { strainRisk } from '../lib/risk.js';
import { scoreLabel, scoreTone } from '../lib/posture.js';
import { playLink } from '../data/routines.js';
import { TONE_COLOR } from '../components/PoseOverlay.jsx';
import { allDoneFor } from '../lib/plan.js';
import { BREAKS } from '../data/breaks.js';
import { BreakRail, BreakSession } from '../components/Breaks.jsx';
import FocusTimer from '../components/FocusTimer.jsx';
import ToolFinder from '../components/ToolFinder.jsx';

export default function Home() {
  const { s } = useStore();
  const status = systemStatus(s);
  const lvl = levelProgress(s.xp);
  const streak = streakOf(s.activeDays);
  const today = dayKey();
  const breaksToday = (s.pocket || []).filter((x) => x.date === today).length;
  const movesToday = (s.moves[today] || 0) + breaksToday;
  const plan = buildPlan(s);
  const [brk, setBrk] = useState(null);
  const last = (s.pocket || []).at(-1);
  const lastIdx = last ? BREAKS.findIndex((b) => b.id === last.id) : -1;
  const rated = last && last.before != null && last.after != null;
  const insights = SEED_POSTS.filter((p) => p.type === 'article');
  const dateLine = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });

  return (
    <main className="screen pocket home">
      <div className="pWrap">
        <header className="pLine pHead">
          <Link to="/home"><Wordmark /></Link>
          <div className="row" style={{ gap: 8 }}>
            <ToolFinder />
            <Link to="/profile" className="avatar-btn" aria-label="Your profile">{(s.name || 'You').slice(0, 1).toUpperCase()}</Link>
          </div>
        </header>
        <div className="pLine dateStrip">
          <span>{dateLine}{streak ? ` · Day ${streak} streak` : ''}</span>
          <Link to="/journal">{breaksToday} {breaksToday === 1 ? 'break' : 'breaks'} today</Link>
        </div>
        <h1>{s.name ? `${greeting()}, ${s.name}.` : 'Time for a pause?'}</h1>
        <div className="checkPair">
          <Link to="/checkin"><Icon name="shield" />Check in</Link>
          <Link to="/track"><Icon name="track" />Log pain</Link>
        </div>

        {plan.paused
          ? <Link className="pAlert" to="/checkin">{plan.flag === 'emergency' ? 'Seek emergency medical care now.' : plan.pauseReason === 'discomfort' ? 'Movement is paused after a high discomfort rating.' : 'See a doctor before exercising.'} Review safety advice →</Link>
          : <BreakRail onOpen={setBrk} />}

        <BodyToday s={s} />

        {!plan.paused && <div className="mobile-clock pocketClock"><FocusTimer /></div>}

        {last && (
          <section className="pRecord recent">
            <b>Last break · {last.title}</b>
            <p>{rated ? `Discomfort ${last.before} → ${last.after} / 10` : new Date(last.at).toLocaleString()}</p>
            {rated && last.after > last.before
              ? <Link to="/checkin">Feeling worse? Review symptoms</Link>
              : <Link to="/journal">See my week</Link>}
            {!plan.paused && lastIdx >= 0 && rated && last.after < last.before && last.after < 7 && <button onClick={() => setBrk(last.id)}>Repeat break</button>}
          </section>
        )}

        <section className="grid2 mt14">
          <Link to="/ai-scan" className="card feature-tile scan">
            <span className="ft-ico"><Icon name="camera" size={22} /></span>
            <b>AI Posture Scan</b>
            <span>Camera measures your head, shoulders and hips in 1 minute</span>
            <span className="ft-tag">Detect</span>
          </Link>
          <Link to="/guard" className="card feature-tile guard">
            <span className="ft-ico"><Icon name="shield" size={22} /></span>
            <b>Posture Guard</b>
            <span>Live nudges when you slump at your desk</span>
            <span className="ft-tag">Monitor</span>
          </Link>
        </section>

        <section className="grid3 mt14">
          <div className="card stat">
            <Icon name="flame" color="#C2571A" />
            <div className="n">{streak} day{streak === 1 ? '' : 's'}</div>
            <div className="l">Streak</div>
          </div>
          <div className="card stat">
            <Bolt size={20} color="#102D33" />
            <div className="n">{s.xp.toLocaleString()}</div>
            <div className="l">XP · Level {lvl.level}</div>
          </div>
          <div className="card stat">
            <Icon name="pulse" />
            <div className="n">{movesToday}/6</div>
            <div className="l">Moves today</div>
          </div>
        </section>

        <nav className="mt14" aria-label="Self-care">
          <Link className="pRow" to="/library"><Icon name="feed" /><span>Self-care library<small>24 guides · Learn Anywhere topics and sources</small></span><Icon name="next" size={17} /></Link>
          <Link className="pRow" to="/move"><Icon name="playCircle" /><span>My break sequence<small>Choose your breaks and their order</small></span><Icon name="next" size={17} /></Link>
          <Link className="pRow" to="/desk"><Icon name="scan" /><span>Check my workspace<small>{s.desk ? 'Desk Audit done · redo any time' : '19 quick checks, adapted from OSHA'}</small></span><Icon name="next" size={17} /></Link>
          <Link className="pRow" to="/posture"><Icon name="spark" /><span>Posture Lab<small>{Object.values(s.posture || {}).filter(Boolean).length}/6 desk checkpoints</small></span><Icon name="next" size={17} /></Link>
        </nav>

        {status && (
          <section className="card dark status-card mt14">
            <div className="row between">
              <span className="eyebrow">Hardware Scan · self-check</span>
              <span style={{ fontSize: 12, color: 'var(--night-text)' }}>
                {status.daysSince === 0 ? 'Today' : `${status.daysSince} day${status.daysSince === 1 ? '' : 's'} ago`}
              </span>
            </div>
            <div className="row" style={{ alignItems: 'flex-end', gap: 14 }}>
              <div className="big-num" style={{ fontSize: 56 }}>{status.total}<span style={{ fontSize: 28, color: 'var(--night-text)' }}>%</span></div>
              <span className={'status-pill ' + status.tone} style={{ marginBottom: 6 }}><span className="dot" />{status.label}</span>
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: 'var(--night-soft)' }}>{status.summary}</p>
            <div className="sys-bars">
              {status.areas.map((a) => (
                <div className="sys-bar" key={a.id}>
                  <span className="v">{a.v}</span>
                  <div className="track"><div className="fill" style={{ height: Math.round(a.v * 0.56), background: a.v < 60 ? 'var(--warm)' : 'var(--lime)' }} /></div>
                  <span className="l">{a.short}</span>
                </div>
              ))}
            </div>
            <Link to="/scan" className="btn lime md">Self-check again <Icon name="arrow" size={18} width={2} /></Link>
          </section>
        )}

        <div className="section-head">
          <h2 className="h-section">Play and check</h2>
          <span className="eyebrow">Earn XP</span>
        </div>
        <section className="grid2">
          <Tool to="/bingo" icon="play" title="Pain Bingo" sub="Gamified symptom tracker" meta="5×5 · 12 lines" />
          <Tool to="/scan" icon="scan" title="Hardware Scan" sub={'Self-check in 60\u00a0s'} meta="6 levels" />
          <Tool to="/challenge" icon="dumbbell" title="Muscle Challenge" sub="Can your muscles beat it?" meta="8 challenges" />
          <Tool to="/relief" icon="playCircle" title="Quick Relief" sub="Guided physio routines" meta="8 routines" />
        </section>

        <div className="section-head"><h2 className="h-section">Health Shots</h2><Link to="/shots">Watch</Link></div>
        <div className="h-scroll">{allShots(s).slice(0, 6).map((sh) => <ShotCard key={sh.id} sh={sh} s={s} />)}</div>

        <Link to="/consult" className="card dark mt14 row" style={{ padding: 20, gap: 14 }}>
          <span className="avatars">
            <span style={{ background: 'var(--fresh)', color: 'var(--deepgreen)' }}>J</span>
            <span style={{ background: '#FCE4CB', color: '#673A23' }}>A</span>
            <span style={{ background: '#DAECFC', color: '#1B4567' }}>V</span>
          </span>
          <span className="grow">
            <b style={{ display: 'block', fontSize: 16, color: '#fff' }}>Talk to a physiotherapist</b>
            <span style={{ display: 'block', fontSize: 13, color: 'var(--night-text)', marginTop: 4, lineHeight: 1.4 }}>Video sessions, group classes and chat</span>
          </span>
          <Icon name="next" width={2} color="#FFFFFF" />
        </Link>

        <div className="section-head">
          <h2 className="h-section">Clinical insights</h2>
          <Link to="/feed">See all</Link>
        </div>
        <section className="h-scroll">
          {insights.map((p, i) => (
            <Link key={p.id} to={`/feed/${p.id}`} className="card flush insight">
              {hasCover(p.art) ? (
                <div className="cover-art"><Cover art={p.art} /></div>
              ) : (
                <div className={'cover ' + (i % 2 ? 'lime' : 'night')}>
                  <span className="eyebrow">{p.tag}</span>
                  <span className="t">{p.cover}</span>
                </div>
              )}
              <div style={{ padding: '14px 16px 16px' }}>
                <div style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.3 }}>{p.title}</div>
                <div className="sub" style={{ marginTop: 8 }}>{p.read} read · {p.author}</div>
              </div>
            </Link>
          ))}
        </section>

        <footer>
          Ctrl+Move supports self-checks and early warnings. It does not diagnose. See a clinician for severe or worsening pain. <Link to="/science">The science</Link>
          <br />MotionPlus Physio
        </footer>
      </div>
      {brk && !plan.paused && <BreakSession breakId={brk} onClose={() => setBrk(null)} />}
      <TabBar active="home" />
    </main>
  );
}

function Tool({ to, icon, title, sub, meta }) {
  return (
    <Link to={to} className="card tool">
      <span className="ico"><Icon name={icon} size={22} /></span>
      <span>
        <b>{title}</b>
        <span className="s">{sub}</span>
        <span className="m">{meta}</span>
      </span>
    </Link>
  );
}

// Top of Home: the 6-minute baseline for new users, then the daily picture.
function BodyToday({ s }) {
  const { actions } = useStore();
  const plan = buildPlan(s);
  const prog = dayProgress(plan, s);
  const scan = latest(selfScans(s));
  const risk = strainRisk(s);
  const steps = [
    { id: 'checkin', done: (s.checkins || []).length > 0, title: 'Body Check-in', sub: 'Safety first, then where you feel strain', to: '/checkin', mins: '2 min' },
    { id: 'scan', done: !!scan, title: 'AI Posture Scan', sub: 'The camera measures your posture', to: '/ai-scan', mins: '1 min' },
    { id: 'desk', done: !!s.desk, title: 'Desk Audit', sub: '19 quick checks of your setup', to: '/desk', mins: '3 min' },
  ];
  const doneN = steps.filter((x) => x.done).length;
  const started = s.plan && s.plan.startedAt;
  const today = ((s.plan && s.plan.done) || {})[dayKey()] || {};

  if (!started && doneN < 3) {
    const nextStep = steps.find((x) => !x.done);
    return (
      <section className="card dark mx mt20 baseline">
        <div className="row between">
          <span className="eyebrow" style={{ color: 'var(--lime)' }}>Start here · 6 minutes</span>
          <span className="eyebrow" style={{ color: 'var(--night-text)' }}>{doneN}/3</span>
        </div>
        <h2 className="baseline-title">Find your strain before it finds you</h2>
        <div className="baseline-steps">
          {steps.map((x, i) => (
            <Link key={x.id} to={x.to} className={'baseline-step' + (x.done ? ' done' : '') + (x === nextStep ? ' next' : '')}>
              <span className="bs-n">{x.done ? <Icon name="check" size={15} width={3} /> : i + 1}</span>
              <span className="grow"><b>{x.title}</b><span>{x.sub}</span></span>
              <span className="bs-m">{x.done ? 'Done' : x.mins}</span>
            </Link>
          ))}
        </div>
        <Link to={nextStep.to} className="btn lime md block">{doneN ? `Next: ${nextStep.title}` : 'Start my baseline'} <Icon name="arrow" size={18} width={2} /></Link>
        {doneN > 0 && <button className="btn text" style={{ color: 'var(--night-soft)' }} onClick={() => { actions.startPlan(); go('/plan'); }}>Skip and start my plan now</button>}
      </section>
    );
  }

  const top = plan.paused ? [] : plan.slots.slice(0, 3);
  return (
    <>
      <section className="card dark mx mt20 body-today">
        <div className="bt-score">
          <Ring size={104} stroke={9} pct={scan && scan.score != null ? scan.score : 0} color={TONE_COLOR[scoreTone(scan ? scan.score : null)]}>
            <span style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 800 }}>{scan && scan.score != null ? scan.score : '–'}</span>
          </Ring>
          <span className="bt-cap">Posture</span>
        </div>
        <div className="grow stack" style={{ gap: 6 }}>
          <span className="eyebrow" style={{ color: 'var(--lime)' }}>Your body today</span>
          <b style={{ fontSize: 18, lineHeight: 1.2 }}>{scan ? scoreLabel(scan.score) : 'Scan to get your posture score'}</b>
          {risk && <span className={'band ' + risk.tone} style={{ alignSelf: 'flex-start' }}>Strain risk: {risk.level}</span>}
          <div className="bt-bar" aria-label={`Today's plan ${Math.round(prog.pct * 100)}% done`}><i style={{ width: `${prog.pct * 100}%` }} /></div>
          <span style={{ fontSize: 12, color: 'var(--night-text)' }}>{plan.paused ? 'Plan paused for safety' : `Today's plan ${Math.round(prog.pct * 100)}% done`}</span>
        </div>
      </section>
      {top.length > 0 && (
        <section className="card mx mt12 today-list">
          <div className="row between" style={{ marginBottom: 4 }}>
            <b style={{ fontFamily: 'var(--f-display)', fontSize: 17 }}>Today's prescription</b>
            <Link to="/plan" style={{ fontSize: 13, fontWeight: 700, minHeight: 44, display: 'flex', alignItems: 'center' }}>Full plan</Link>
          </div>
          {top.map((slot) => {
            const p = slotProgress(slot, today);
            return (
              <div key={slot.id} className="today-row">
                <span className={'slot-n sm' + (p.complete ? ' done' : '')}>{p.complete ? <Icon name="check" size={13} width={3} /> : ''}</span>
                <span className="grow"><b>{slot.title}</b><span className="sub" style={{ display: 'block' }}>{slot.kind === 'count' ? `${p.value}/${slot.target} today` : slot.kind === 'minutes' ? `${p.value}/${slot.target} min` : slot.when}</span></span>
                {slot.kind === 'minutes'
                  ? <button className="btn sm" onClick={() => actions.planTick(slot.id, slot.step, slot.xp, slot.target, allDoneFor(plan))}>+{slot.step}</button>
                  : <Link to={playLink(slot.moves, slot.title, slot.id)} className={'btn sm ' + (p.complete ? '' : 'ink')}>{p.complete ? 'Again' : 'Start'}</Link>}
              </div>
            );
          })}
        </section>
      )}
    </>
  );
}
