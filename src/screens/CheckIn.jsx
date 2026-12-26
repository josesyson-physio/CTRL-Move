import { useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { RED_FLAGS, REGIONS, redFlagLevel, WORK_QUESTIONS } from '../data/checkin.js';
import { latest } from '../lib/plan.js';
import { strainRisk } from '../lib/risk.js';
import { Icon, Segs, TopBar } from '../components/ui.jsx';

export default function CheckIn({ weekly = false }) {
  const { s, actions } = useStore();
  const prev = latest(s.checkins);
  const needSafety = !weekly || !s.redFlags;
  const steps = weekly ? (needSafety ? ['safety', 'body'] : ['body']) : ['safety', 'body', 'work'];
  const [i, setI] = useState(0);
  const [flags, setFlags] = useState(() => ({ ...((s.redFlags && s.redFlags.answers) || {}) }));
  const [flagResult, setFlagResult] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  // Clearing a pause needs a deliberate yes: a clinician cleared them, or the earlier answer was a mistake.
  const wasPaused = !!s.discomfortPause || (['emergency', 'soon'].includes(redFlagLevel(s.redFlags && s.redFlags.answers)) && !(s.redFlags && s.redFlags.cleared));
  const [regions, setRegions] = useState(() => {
    const r = {};
    REGIONS.forEach((x) => {
      const p = prev && prev.regions && prev.regions[x.id];
      r[x.id] = weekly && p ? { y12: p.y12, limit: p.limit, d7: false, sev: 0 } : { y12: false, limit: false, d7: false, sev: 0 };
    });
    return r;
  });
  const [work, setWork] = useState(() => ({ ...(s.work || {}) }));
  const step = steps[i];

  const next = () => (i < steps.length - 1 ? setI(i + 1) : finish());
  const finish = () => {
    actions.saveCheckin({ type: weekly ? 'weekly' : 'full', regions });
    if (!weekly) actions.saveWork(work);
    go('/checkin/done');
  };

  const submitFlags = (confirmed = false) => {
    const lvl = redFlagLevel(flags);
    if (lvl === 'clear' && wasPaused && !confirmed) { setConfirmClear(true); return; }
    actions.saveRedFlags(flags, { clearPause: lvl === 'clear' && confirmed });
    setConfirmClear(false);
    if (lvl === 'clear') next();
    else setFlagResult(lvl);
  };
  const tick = (id) => {
    const nextFlags = { ...flags, [id]: !flags[id] };
    setFlags(nextFlags);
    setConfirmClear(false);
    // A worrying answer pauses the plan straight away, even if the form is not finished.
    if (redFlagLevel(nextFlags) !== 'clear') actions.saveRedFlags(nextFlags);
  };

  const setR = (id, patch) => setRegions((r) => ({ ...r, [id]: { ...r[id], ...patch } }));

  if (flagResult) {
    const emergency = flagResult === 'emergency';
    return (
      <main className="screen">
        <TopBar title="Safety first" backTo="/home" />
        <section className={'card mx mt18 safety-card ' + (emergency ? 'urgent' : 'soon')}>
          <span className="alert-ico"><Icon name="alert" size={26} /></span>
          <h2>{emergency ? 'Please get medical help now' : 'See a doctor before you start'}</h2>
          <p>{emergency
            ? 'One or more of your answers can be a sign of a problem that needs urgent medical care. Call 112 in India or your local emergency number, or go to the nearest emergency department. Do not drive yourself.'
            : 'One or more of your answers should be checked by a doctor before you start an exercise plan. These signs are usually not serious, but they need ruling out, so seek prompt medical advice. Your plan is paused until you confirm a doctor has cleared you.'}</p>
          {emergency && <a className="btn block" href="tel:112" style={{ background: '#fff', color: '#B42318' }}>Call 112 in India</a>}
        </section>
        <section className="card mx mt14">
          <b style={{ display: 'block', marginBottom: 6 }}>You answered yes to</b>
          <ul className="tips" style={{ marginTop: 0 }}>{RED_FLAGS.filter((f) => flags[f.id]).map((f) => <li key={f.id}>{f.text}</li>)}</ul>
        </section>
        <div className="mx mt18 stack" style={{ gap: 10 }}>
          <Link to="/consult" className="btn ink block">Talk to a physiotherapist</Link>
          {!emergency && <button className="btn block" onClick={() => { setFlagResult(null); next(); }}>Continue the check-in (plan stays paused)</button>}
          <button className="btn text" onClick={() => setFlagResult(null)}>I answered by mistake</button>
        </div>
      </main>
    );
  }

  return (
    <main className="screen">
      <TopBar title={weekly ? 'Weekly check-in' : 'Body Check-in'} sub={`Step ${i + 1} of ${steps.length}`} backTo="/home" />
      <div className="mx mt12"><Segs count={steps.length} done={i} current={i} height={5} /></div>

      {step === 'safety' && (
        <>
          <section className="pad mt18">
            <span className="eyebrow">Safety first</span>
            <h2 className="h-section" style={{ marginTop: 6 }}>Do any of these apply to you right now?</h2>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.5, margin: '6px 0 0' }}>These are rare, but they mean you should see a doctor before exercising. Tick any that apply. If this is an emergency, call 112 in India or your local emergency number now. Do not wait to finish this form.</p>
          </section>
          <section className="card list mx mt12">
            {RED_FLAGS.map((f) => (
              <label key={f.id} className="flag-row">
                <input type="checkbox" checked={!!flags[f.id]} onChange={() => tick(f.id)} />
                <span>{f.text}</span>
              </label>
            ))}
          </section>
          {redFlagLevel(flags) === 'emergency' && <p className="pAlert mx" role="alert">Seek emergency help now. Call 112 in India or your local emergency number.</p>}
          <p className="sub mx mt12" style={{ lineHeight: 1.5 }}>These examples cannot rule out illness. Adapted from the IFOMPT red-flag frameworks. <Link to="/science" style={{ fontWeight: 700 }}>Sources</Link></p>
          {confirmClear && (
            <section className="pNote mx" role="alert">
              <b style={{ display: 'block', marginBottom: 6 }}>Movement is paused right now.</b>
              Only continue if a clinician has cleared your return to activity, or you are correcting an answer you gave by mistake.
              <div className="stack" style={{ gap: 8, marginTop: 12 }}>
                <button className="btn ink block" onClick={() => submitFlags(true)}>Yes, that is the case</button>
                <button className="btn text" onClick={() => setConfirmClear(false)}>Go back</button>
              </div>
            </section>
          )}
          <div className="spacer" />
          <div className="dock">
            <button className="btn ink block" onClick={() => submitFlags()}>{Object.values(flags).some(Boolean) ? 'Continue' : 'None of these apply'}</button>
          </div>
        </>
      )}

      {step === 'body' && (
        <>
          <section className="pad mt18">
            <span className="eyebrow">{weekly ? 'Last 7 days' : 'Where do you feel it?'}</span>
            <h2 className="h-section" style={{ marginTop: 6 }}>{weekly ? 'Any ache, pain, discomfort or numbness this week?' : 'Ache, pain, discomfort or numbness'}</h2>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.5, margin: '6px 0 0' }}>
              {weekly ? 'Tap the areas that bothered you in the last 7 days.' : 'For each area, tap what applies. Based on the Standardised Nordic Questionnaire.'}
            </p>
          </section>
          <section className="stack mx mt12" style={{ gap: 10 }}>
            {REGIONS.map((r) => {
              const a = regions[r.id];
              return (
                <div key={r.id} className={'region-card' + (a.d7 || a.y12 ? ' on' : '')}>
                  <b>{r.name}</b>
                  <div className="region-chips">
                    {!weekly && <button className={'chip' + (a.y12 ? ' on' : '')} aria-pressed={a.y12} onClick={() => setR(r.id, { y12: !a.y12, limit: a.y12 ? false : a.limit })}>In the last 12 months</button>}
                    {!weekly && a.y12 && <button className={'chip' + (a.limit ? ' on' : '')} aria-pressed={a.limit} onClick={() => setR(r.id, { limit: !a.limit })}>Stopped normal activities</button>}
                    <button className={'chip' + (a.d7 ? ' on' : '')} aria-pressed={a.d7} onClick={() => setR(r.id, { d7: !a.d7, sev: a.d7 ? 0 : a.sev || 3 })}>In the last 7 days</button>
                  </div>
                  {a.d7 && (
                    <div className="sev">
                      <label htmlFor={`sev-${r.id}`}>How bad at worst? <b>{a.sev}/10</b></label>
                      <input id={`sev-${r.id}`} type="range" min="1" max="10" value={a.sev} onChange={(e) => setR(r.id, { sev: Number(e.target.value) })} />
                    </div>
                  )}
                </div>
              );
            })}
          </section>
          <div className="spacer" />
          <div className="dock"><button className="btn ink block" onClick={next}>{i < steps.length - 1 ? 'Next' : 'Save check-in'}</button></div>
        </>
      )}

      {step === 'work' && (
        <>
          <section className="pad mt18">
            <span className="eyebrow">Your workday</span>
            <h2 className="h-section" style={{ marginTop: 6 }}>Six quick questions</h2>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.5, margin: '6px 0 0' }}>Your answers set the doses in your plan.</p>
          </section>
          <section className="stack mx mt12" style={{ gap: 12 }}>
            {WORK_QUESTIONS.map((q) => (
              <div key={q.id} className="card" style={{ padding: 16 }}>
                <b style={{ display: 'block', fontSize: 15, marginBottom: 10 }}>{q.q}</b>
                <div className="region-chips">
                  {q.options.map(([v, l]) => (
                    <button key={v} className={'chip' + (work[q.id] === v ? ' on' : '')} aria-pressed={work[q.id] === v} onClick={() => setWork({ ...work, [q.id]: v })}>{l}</button>
                  ))}
                </div>
              </div>
            ))}
          </section>
          <div className="spacer" />
          <div className="dock"><button className="btn ink block" onClick={finish}>Save check-in</button></div>
        </>
      )}
    </main>
  );
}

export function CheckInDone() {
  const { s } = useStore();
  const risk = strainRisk(s);
  const paused = ['emergency', 'soon'].includes(redFlagLevel(s.redFlags && s.redFlags.answers)) && !(s.redFlags && s.redFlags.cleared);
  return (
    <main className="screen">
      <TopBar title="Check-in saved" backTo="/home" />
      <section className="pad mt18">
        <span className="eyebrow">+40 XP</span>
        <h1 className="h-hero" style={{ fontSize: 34 }}>Thanks. Here's your strain picture.</h1>
      </section>
      {risk && <RiskCard risk={risk} />}
      {paused && (
        <section className="card mx mt14 safety-card soon">
          <h2 style={{ fontSize: 18 }}>Your plan is paused</h2>
          <p>Because of your safety answers, please see a doctor first. Once they've cleared you, you can start your plan.</p>
          <Link to="/plan" className="btn block" style={{ background: '#fff' }}>Go to my plan</Link>
        </section>
      )}
      <div className="mx mt18 stack" style={{ gap: 10 }}>
        {!(s.aiScans || []).some((x) => !x.subject) && <Link to="/ai-scan" className="btn lime block"><Icon name="scan" size={18} /> Next: AI Posture Scan</Link>}
        {!s.desk && <Link to="/desk" className="btn block">Next: Desk Audit</Link>}
        <Link to="/plan" className="btn ink block">See my Move Plan</Link>
      </div>
      <div className="spacer" />
    </main>
  );
}

export function RiskCard({ risk, compact = false }) {
  return (
    <section className={'card mx mt14 risk-card ' + risk.tone}>
      <div className="row between">
        <span className="eyebrow">Strain risk · screening</span>
        <span className={'band ' + risk.tone}>{risk.level}</span>
      </div>
      <div className="risk-meter" aria-label={`Strain risk ${risk.score} out of 100`}>
        <i style={{ left: `${risk.score}%` }} />
      </div>
      <div className="row between sub" style={{ marginTop: 4 }}><span>Low</span><span>Moderate</span><span>High</span></div>
      {!compact && (
        <div className="risk-parts">
          {risk.parts.map((p) => (
            <div key={p.id} className="risk-part">
              <span className="grow"><b>{p.label}</b><span className="sub" style={{ display: 'block' }}>{p.detail}</span></span>
              <span className="risk-bar"><i style={{ width: `${(p.points / p.max) * 100}%` }} /></span>
            </div>
          ))}
        </div>
      )}
      {!risk.complete && !compact && <p className="sub" style={{ margin: '10px 0 0' }}>Add the missing parts (scan, check-in, desk audit, work profile) for a full picture.</p>}
    </section>
  );
}
