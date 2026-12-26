import { useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/personal.jsx';
import { RED_FLAGS, REGIONS, redFlagLevel } from '../data/checkin.js';


import { Icon, Segs, TopBar } from '../components/ui.jsx';

export default function CheckIn({ weekly = false }) {
  const { s, actions } = useStore();
  const prev = s.checkins.at(-1);
  const steps = ['safety', 'body'];
  const [i, setI] = useState(0);
  const [flags, setFlags] = useState(() => ({ ...((s.redFlags && s.redFlags.answers) || {}) }));
  const [flagResult, setFlagResult] = useState(null);
  const [regions, setRegions] = useState(() => {
    const r = {};
    REGIONS.forEach((x) => {
      const p = prev && prev.regions && prev.regions[x.id];
      r[x.id] = weekly && p ? { y12: p.y12, limit: p.limit, d7: false, sev: 0 } : { y12: false, limit: false, d7: false, sev: 0 };
    });
    return r;
  });

  const step = steps[i];

  const next = () => (i < steps.length - 1 ? setI(i + 1) : finish());
  const finish = () => {
    actions.saveCheckin({ type: weekly ? 'weekly' : 'full', regions });

    go('/checkin/done');
  };

  const submitFlags = () => {
    if(redFlagLevel(flags)==='clear'){
      if((s.discomfortPause||['emergency','soon'].includes(redFlagLevel(s.redFlags?.answers))) &&
        !window.confirm('Only continue if a clinician has cleared your return to activity or you are correcting an accidental entry. Is that the case?'))return;
    }
    actions.saveRedFlags(flags);
    const lvl = redFlagLevel(flags);
    if (lvl === 'clear') next();
    else setFlagResult(lvl);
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
            ? 'One or more of your answers can be a sign of a problem that needs urgent medical care. Call 112 in India or your local emergency number, or go to the nearest emergency department.'
            : 'One or more of your answers should be checked by a doctor before you start an exercise plan. Seek prompt medical advice. Your plan is paused until you confirm a doctor has cleared you.'}</p>
          {emergency && <a className="btn block" href="tel:112" style={{ background: '#fff', color: '#B42318' }}>Call 112 in India</a>}
        </section>
        <section className="card mx mt14">
          <b style={{ display: 'block', marginBottom: 6 }}>You answered yes to</b>
          <ul className="tips" style={{ marginTop: 0 }}>{RED_FLAGS.filter((f) => flags[f.id]).map((f) => <li key={f.id}>{f.text}</li>)}</ul>
        </section>
        <div className="mx mt18 stack" style={{ gap: 10 }}>
          <Link to="/home" className="btn ink block">Back to today</Link>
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
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.5, margin: '6px 0 0' }}>Tick any that apply. If this is an emergency, call local emergency services now. Do not wait to finish this form.</p>
          </section>
          <section className="card list mx mt12">
            {RED_FLAGS.map((f) => (
              <label key={f.id} className="flag-row">
                <input type="checkbox" checked={!!flags[f.id]} onChange={() => {const nextFlags={ ...flags, [f.id]: !flags[f.id] };setFlags(nextFlags);if(redFlagLevel(nextFlags)!=='clear')actions.saveRedFlags(nextFlags)}} />
                <span>{f.text}</span>
              </label>
            ))}
          </section>
          {redFlagLevel(flags)==='emergency'&&<p className="pAlert mx" role="alert">Seek emergency help now. Call 112 in India or your local emergency number.</p>}
          <p className="sub mx mt12" style={{ lineHeight: 1.5 }}>These examples cannot rule out illness. Seek emergency care for serious symptoms. <Link to="/evidence" style={{ fontWeight: 700 }}>Sources</Link></p>
          <div className="spacer" />
          <div className="dock">
            <button className="btn ink block" onClick={submitFlags}>{Object.values(flags).some(Boolean) ? 'Continue' : 'None of these apply'}</button>
          </div>
        </>
      )}

      {step === 'body' && (
        <>
          <section className="pad mt18">
            <span className="eyebrow">{weekly ? 'Last 7 days' : 'Where do you feel it?'}</span>
            <h2 className="h-section" style={{ marginTop: 6 }}>{weekly ? 'Any ache, pain, discomfort or numbness this week?' : 'Ache, pain, discomfort or numbness'}</h2>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.5, margin: '6px 0 0' }}>
              {weekly ? 'Tap the areas that bothered you in the last 7 days.' : 'Select areas you want to record. This is a personal log, not a diagnostic test.'}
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

    </main>
  );
}
export function CheckInDone(){
  return <main className="screen"><TopBar title="Check-in saved" backTo="/home"/>
    <section className="card mx mt18"><h2>Your notes are in the journal</h2>
      <p>This record cannot rule out illness or clear you for exercise. Ask a clinician about persistent, new or worsening symptoms.</p>
      <Link className="btn ink block" to="/journal">Review my journal</Link>
      <Link className="btn block" to="/home">Back to today</Link>
    </section></main>
}
