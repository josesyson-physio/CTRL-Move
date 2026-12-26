import ShotCard from '../components/ShotCard.jsx';
import { allShots } from '../lib/people.js';
import { Link, go } from '../lib/router.jsx';
import { useStore, useTicker } from '../lib/store.jsx';
import { dayKey, greeting, levelProgress, streakOf, systemStatus, weekDays } from '../lib/score.js';
import { SEED_POSTS } from '../data/feed.js';
import { AREAS } from '../data/zones.js';
import { Bolt, Icon, Ring, TabBar, Wordmark } from '../components/ui.jsx';
import { Cover, hasCover } from '../components/covers.jsx';
import { buildPlan, dayProgress, latest, selfScans, slotProgress } from '../lib/plan.js';
import { strainRisk } from '../lib/risk.js';
import { scoreLabel, scoreTone } from '../lib/posture.js';
import { playLink } from '../data/routines.js';
import { TONE_COLOR } from '../components/PoseOverlay.jsx';
import { allDoneFor } from './Plan.jsx';

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function Home() {
  const { s, actions } = useStore();
  const status = systemStatus(s);
  const lvl = levelProgress(s.xp);
  const streak = streakOf(s.activeDays);
  const movesToday = s.moves[dayKey()] || 0;
  const today = dayKey();
  const month = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  useTicker(!!s.sit.start, 1000);
  const goalMs = s.sit.goal * 60000;
  const elapsed = s.sit.start ? Date.now() - s.sit.start : 0;
  const left = Math.max(0, goalMs - elapsed);
  const mm = String(Math.floor(left / 60000)).padStart(2, '0');
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
  const due = s.sit.start && left === 0;

  const insights = SEED_POSTS.filter((p) => p.type === 'article');
  const dateLine = new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <main className="screen">
      <header className="home-head">
        <Wordmark />
        <div className="row" style={{ gap: 8 }}>
          <Link to="/mission" className="icon-btn" aria-label="Our mission"><Icon name="spark" /></Link>
          <Link to="/profile" className="avatar-btn" aria-label="Your profile">{(s.name || 'You').slice(0, 1).toUpperCase()}</Link>
        </div>
      </header>

      <section className="pad mt24">
        <div className="eyebrow">{dateLine}{streak ? ` · Day ${streak} streak` : ''}</div>
        <h1 className="h-hero">{greeting()}{s.name ? `, ${s.name}` : ''}</h1>
        <p className="muted" style={{ margin: '8px 0 0', fontSize: 15 }}>{s.plan && s.plan.startedAt ? 'Small moves, every day. Here is today.' : 'Let\u2019s find your strain before it finds you.'}</p>
      </section>

      <BodyToday s={s} />

      <section className="grid2 mx mt14">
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

      <section className="grid3 mx mt14">
        <div className="card stat">
          <Icon name="flame" color="#D9401F" />
          <div className="n">{streak} day{streak === 1 ? '' : 's'}</div>
          <div className="l">Streak</div>
        </div>
        <div className="card stat">
          <Bolt size={20} color="#0B1B2B" />
          <div className="n">{s.xp.toLocaleString()}</div>
          <div className="l">XP · Level {lvl.level}</div>
        </div>
        <div className="card stat">
          <Icon name="pulse" />
          <div className="n">{movesToday}/6</div>
          <div className="l">Moves today</div>
        </div>
      </section>

      <section className="card mx mt14" style={{ padding: 16 }}>
        <div className="row between">
          <h2 className="h-card" style={{ fontFamily: 'var(--f-display)' }}>{month}</h2>
          <Link to="/profile" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink-2)', minHeight: 44, display: 'flex', alignItems: 'center' }}>View month</Link>
        </div>
        <div className="week">
          {weekDays().map((d, i) => {
            const k = dayKey(d);
            const cls = k === today ? 'today' : s.activeDays[k] ? 'done' : '';
            return (
              <div className={'day ' + cls} key={k}>
                <span className="d">{DOW[i]}</span>
                <span className="n">{d.getDate()}</span>
                <span className="dot" />
              </div>
            );
          })}
        </div>
      </section>

      <section className="card mx mt14 stack" style={{ gap: 14 }}>
        <div className="row between">
          <div>
            <div className="eyebrow">{s.sit.start ? (due ? 'Time to move' : 'Next move in') : 'Work block'}</div>
            <div className="timer-num">{s.sit.start ? `${mm}:${ss}` : `${s.sit.goal}:00`}</div>
            <div className="sub">{s.sit.start ? `You've been seated ${Math.floor(elapsed / 60000)} min` : 'We nudge you to move every 45 minutes'}</div>
          </div>
          {s.sit.start ? (
            <Link to="/play/desk-reset" className={'btn sm ' + (due ? 'lime' : 'ink')} style={{ height: 50 }}>Move now</Link>
          ) : (
            <button className="btn sm ink" style={{ height: 50 }} onClick={() => {
              actions.startSit();
              if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
            }}>Start</button>
          )}
        </div>
        <div className="bar"><i style={{ width: s.sit.start ? `${Math.min(100, (elapsed / goalMs) * 100)}%` : '0%' }} /></div>
        {s.sit.start && <button className="btn text" style={{ alignSelf: 'flex-start', padding: 0 }} onClick={actions.stopSit}>Stop work block</button>}
      </section>

      {status && (
        <section className="card dark status-card mx mt14">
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
          <div className="grid2" style={{ gap: 10 }}>
            <Link to="/scan" className="btn lime md">Self-check <Icon name="arrow" size={18} width={2} /></Link>
            <Link to="/track" className="btn ghost-dark md">Log pain</Link>
          </div>
        </section>
      )}

      <Link to="/track" className="card mx mt14 row between" style={{ padding: 20 }}>
        <div className="stack" style={{ gap: 6, maxWidth: 190 }}>
          <span className="eyebrow">Pain area</span>
          <span style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.1 }}>Where does it hurt today?</span>
          <span className="row" style={{ gap: 6, fontWeight: 700, fontSize: 14, marginTop: 8 }}>Start check <Icon name="arrow" size={16} width={2} /></span>
        </div>
        <svg width="96" height="130" viewBox="0 0 200 270" aria-hidden="true">
          <ellipse cx="100" cy="30" rx="19" ry="23" fill="#E4E6EA" />
          <rect x="91" y="51" width="18" height="16" rx="6" fill="#E4E6EA" />
          <path d="M60 78c0-6 5-10 12-10h56c7 0 12 4 12 10l-6 86c-1 12-5 24-7 32H73c-2-8-6-20-7-32z" fill="#E4E6EA" />
          <rect x="38" y="74" width="18" height="78" rx="9" fill="#E4E6EA" transform="rotate(10 47 74)" />
          <rect x="144" y="74" width="18" height="78" rx="9" fill="#E4E6EA" transform="rotate(-10 153 74)" />
          <rect x="72" y="200" width="25" height="70" rx="12" fill="#E4E6EA" />
          <rect x="103" y="200" width="25" height="70" rx="12" fill="#E4E6EA" />
          <circle cx="100" cy="60" r="14" fill="#D9401F" fillOpacity=".85" />
          <circle cx="100" cy="60" r="22" fill="none" stroke="#D9401F" strokeOpacity=".35" strokeWidth="2" />
          <circle cx="152" cy="150" r="11" fill="#FF8A5B" />
        </svg>
      </Link>

      <Link to="/posture" className="card dark mx mt14" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
        <svg width="74" height="74" viewBox="0 0 74 74" aria-hidden="true" style={{ flex: '0 0 auto' }}>
          <rect width="74" height="74" rx="20" fill="#132A40" />
          <path d="M40 16 C 34 26, 30 36, 33 48 S 38 58, 38 62" fill="none" stroke="#2C4560" strokeWidth="2" strokeDasharray="3 4" />
          {[[40, 20, -14], [37, 29, -10], [34, 38, -4], [33, 47, 2], [35, 56, 10]].map(([x, y, r]) => (
            <rect key={y} x={x - 7} y={y - 3.5} width="14" height="7" rx="3" fill="#4FE3C1" transform={`rotate(${r} ${x} ${y})`} />
          ))}
          <circle cx="44" cy="11" r="4.5" fill="#4FE3C1" />
        </svg>
        <span className="grow">
          <span className="eyebrow" style={{ color: 'var(--lime)', display: 'block' }}>Posture Lab</span>
          <span style={{ display: 'block', fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 800, letterSpacing: '-.02em', lineHeight: 1.15, marginTop: 4 }}>Set up your desk for a healthy spine</span>
          <span style={{ display: 'block', fontSize: 13, color: 'var(--night-text)', marginTop: 6 }}>{Object.values(s.posture || {}).filter(Boolean).length}/6 checkpoints{s.desk ? ' · desk audit done' : ' · desk audit'}</span>
        </span>
        <Icon name="next" width={2} color="#FFFFFF" />
      </Link>

      <div className="section-head">
        <h2 className="h-section">Play and check</h2>
        <span className="eyebrow">Earn XP</span>
      </div>
      <section className="grid2 mx">
        <Tool to="/bingo" icon="play" title="Pain Bingo" sub="Gamified symptom tracker" meta="5×5 · 12 lines" />
        <Tool to="/scan" icon="scan" title="Hardware Scan" sub={'Self-check in 60\u00a0s'} meta="6 levels" />
        <Tool to="/challenge" icon="dumbbell" title="Muscle Challenge" sub="Can your muscles beat it?" meta="8 challenges" />
        <Tool to="/relief" icon="playCircle" title="Quick Relief" sub="Guided physio routines" meta="8 routines" />
      </section>

      <div className="section-head"><h2 className="h-section" style={{ fontSize: 20 }}>Health Shots</h2><Link to="/shots">Watch</Link></div>
      <div className="h-scroll">{allShots(s).slice(0, 6).map((sh) => <ShotCard key={sh.id} sh={sh} s={s} />)}</div>

      <Link to="/consult" className="card mx mt12 row" style={{ padding: 16, gap: 14 }}>
        <span className="avatars">
          <span style={{ background: 'var(--ink)', color: '#fff' }}>J</span>
          <span style={{ background: 'var(--ink-2)', color: '#fff' }}>A</span>
          <span style={{ background: 'var(--lime)' }}>V</span>
        </span>
        <span className="grow">
          <b style={{ display: 'block', fontSize: 16 }}>Tele-therapy</b>
          <span className="sub" style={{ display: 'block' }}>1:1 video, group classes and chat</span>
        </span>
        <Icon name="next" width={2} />
      </Link>

      <section className="card dark mx mt14 row" style={{ padding: 20, gap: 14 }}>
        <div className="grow">
          <div style={{ fontWeight: 700, fontSize: 16 }}>Talk to a physiotherapist</div>
          <div style={{ fontSize: 13, color: 'var(--night-text)', marginTop: 4, lineHeight: 1.4 }}>Video sessions, group classes and chat with physios</div>
        </div>
        <button className="btn lime sm" style={{ height: 48 }} onClick={() => go('/consult?match=1')}>Find</button>
      </section>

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

      <p className="muted" style={{ fontSize: 12, textAlign: 'center', margin: '24px 32px 20px', lineHeight: 1.5 }}>
        Ctrl+Move supports self-checks and early warnings. It does not diagnose. See a clinician for severe or worsening pain. <Link to="/science" style={{ fontWeight: 700 }}>The science</Link>
      </p>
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
