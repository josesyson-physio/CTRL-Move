import { useState } from 'react';
import { go, Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { DESK_GROUPS, DESK_ITEMS, deskScore } from '../data/desk.js';
import { Icon, TopBar } from '../components/ui.jsx';

export default function DeskAudit() {
  const { s, actions, toast } = useStore();
  const [answers, setAnswers] = useState(() => ({ ...((s.desk && s.desk.answers) || {}) }));
  const answered = DESK_ITEMS.filter((i) => answers[i.id] != null).length;
  const score = deskScore(answers);
  const fixes = DESK_ITEMS.filter((i) => answers[i.id] === false);

  const save = () => {
    actions.saveDesk(answers);
    toast(s.desk ? 'Desk audit updated · +10 XP' : 'Desk audit saved · +30 XP');
    go('/plan');
  };

  return (
    <main className="screen">
      <TopBar title="Desk Audit" sub="19 checks, adapted from OSHA" backTo="/posture" />
      <section className="pad mt18">
        <p className="muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>Sit at your desk as you normally work and answer honestly. Every "no" comes with a fix you can do today.</p>
      </section>

      {DESK_GROUPS.map((g) => (
        <section key={g.id}>
          <div className="section-head"><h2 className="h-section" style={{ fontSize: 18 }}>{g.title}</h2></div>
          <div className="card list mx">
            {g.items.map((it) => (
              <div key={it.id} className="audit-row">
                <span className="grow" style={{ fontSize: 15, lineHeight: 1.4 }}>{it.q}</span>
                <div className="yn" role="group" aria-label={it.q}>
                  <button className={answers[it.id] === true ? 'on yes' : ''} aria-pressed={answers[it.id] === true} onClick={() => setAnswers({ ...answers, [it.id]: true })}>Yes</button>
                  <button className={answers[it.id] === false ? 'on no' : ''} aria-pressed={answers[it.id] === false} onClick={() => setAnswers({ ...answers, [it.id]: false })}>No</button>
                </div>
                {answers[it.id] === false && <p className="audit-fix"><Icon name="arrow" size={14} width={2} /> {it.fix}</p>}
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="card dark mx mt18 row" style={{ padding: 18, gap: 14 }}>
        <span className="big-num" style={{ fontSize: 40 }}>{score == null ? '–' : `${score}%`}</span>
        <span className="grow">
          <b style={{ display: 'block' }}>Desk score</b>
          <span style={{ fontSize: 13, color: 'var(--night-text)' }}>{answered}/{DESK_ITEMS.length} answered · {fixes.length} fix{fixes.length === 1 ? '' : 'es'} to make</span>
        </span>
      </section>
      <p className="sub mx mt12">Want the full picture of your sitting posture? <Link to="/posture" style={{ fontWeight: 700 }}>Open the Posture Lab</Link></p>
      <div className="spacer" />
      <div className="dock"><button className="btn ink block" disabled={answered < 10} onClick={save}>{answered < 10 ? `Answer at least 10 (${answered}/10)` : 'Save desk audit'}</button></div>
    </main>
  );
}
