import { useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { bandOf, describe, findings, NORMS, scoreLabel, scoreTone } from '../lib/posture.js';
import { buildPlan, latest } from '../lib/plan.js';
import { MOVES } from '../data/routines.js';
import { Icon, TopBar } from '../components/ui.jsx';
import PoseOverlay, { TONE_COLOR } from '../components/PoseOverlay.jsx';

const REF = {
  headForward: 'under 12°', trunk: 'within 5°', knee: 'within 5°', headTilt: 'within 3°',
  shoulderLevel: 'within 2°', hipLevel: 'within 2°', cva: '50° or more',
};
const SRC = { moon2024: 'Moon 2024', kendall: 'Plumb line', raine1997: 'Raine & Twomey 1997', screen: 'Screening band', cva: 'PTP 2024; Ludwig 2025' };

export default function Report({ id }) {
  const { s } = useStore();
  const scan = id ? (s.aiScans || []).find((x) => x.id === id) : latest((s.aiScans || []).filter((x) => !x.subject));
  const [physio, setPhysio] = useState('');
  const [notes, setNotes] = useState('');
  if (!scan) {
    return (
      <main className="screen">
        <TopBar title="Posture report" backTo="/ai-scan" />
        <p className="mx mt24 muted">Run an AI Posture Scan first. The report prints its photos, angles and fixes on one page.</p>
      </main>
    );
  }
  const name = scan.subject || s.name || 'Ctrl+Move member';
  const list = findings(scan.metrics || {}).slice(0, 3);
  const plan = !scan.subject ? buildPlan(s) : null;
  const keys = Object.keys(scan.metrics || {}).filter((k) => NORMS[k]);
  const when = new Date(scan.at);

  return (
    <main className="screen report-screen">
      <div className="no-print">
        <TopBar title="Posture report" sub="Print it or save as PDF" backTo={`/ai-scan/${scan.id}`} />
        <div className="mx mt12 stack" style={{ gap: 10 }}>
          <div className="grid2">
            <div className="field"><label htmlFor="rp-physio">Assessed by (optional)</label><input id="rp-physio" className="input" value={physio} onChange={(e) => setPhysio(e.target.value)} placeholder="Physio name" /></div>
            <div className="field"><label htmlFor="rp-notes">Note (optional)</label><input id="rp-notes" className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Follow up in 2 weeks" /></div>
          </div>
          <button className="btn ink block" onClick={() => { try { window.print(); } catch (e) { /* blocked in previews */ } }}><Icon name="download" size={18} /> Print or save as PDF</button>
          {typeof window !== 'undefined' && window.self !== window.top && (
            <p className="sub" style={{ margin: 0, textAlign: 'center' }}>Printing may be blocked inside a preview. Open the app from its website to print or save a PDF.</p>
          )}
        </div>
      </div>

      <article className="report">
        <header className="report-head">
          <div className="row" style={{ gap: 10 }}>
            <img src="./logo-reverse.svg" alt="" width="36" height="36" />
            <div>
              <b className="report-brand">Ctrl+Move</b>
              <span className="report-by">Posture Report · by MotionPlus Physio</span>
            </div>
          </div>
          <div className="report-meta">
            <b>{name}</b>
            <span>{when.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            {physio && <span>Assessed by {physio}</span>}
          </div>
        </header>

        <section className="report-score">
          <div className="report-score-n" style={{ borderColor: TONE_COLOR[scoreTone(scan.score)] }}>{scan.score ?? '–'}<small>/100</small></div>
          <div>
            <b>{scoreLabel(scan.score)}</b>
            <p>{list.length ? `Main finding: ${list[0].title.toLowerCase()}. ${list.length > 1 ? `Also: ${list.slice(1).map((f) => f.title.toLowerCase()).join(', ')}.` : ''}` : 'All measured angles are within the normal range.'}</p>
          </div>
        </section>

        <section className="report-photos">
          {Object.keys(scan.views || {}).map((v) => scan.views[v].thumb && (
            <figure key={v}>
              <PoseOverlay view={v} data={scan.views[v]} c7={v === 'side' ? scan.views[v].c7 : null} />
              <figcaption>{v === 'side' ? 'Side view' : 'Front view'}</figcaption>
            </figure>
          ))}
        </section>

        <table className="report-table">
          <thead><tr><th>Measure</th><th>Result</th><th>Normal</th><th>Status</th></tr></thead>
          <tbody>
            {keys.map((k) => {
              const b = bandOf(k, scan.metrics[k]);
              return (
                <tr key={k}>
                  <td>{NORMS[k].name}<span className="report-src">{SRC[NORMS[k].source] || ''}</span></td>
                  <td>{describe(k, scan.metrics[k])}</td>
                  <td>{REF[k]}</td>
                  <td><span className={'band ' + (b ? b.tone : '')}>{b ? b.label : '–'}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {list.length > 0 && (
          <section className="report-fixes">
            <b className="report-h">What to do</b>
            {list.map((f) => (
              <div key={f.key} className="report-fix">
                <b>{f.title}</b>
                <span>{f.moves.filter((m) => MOVES[m]).map((m) => MOVES[m].name).join(' · ')}</span>
                {f.tips && f.tips[0] && <span className="report-tip">{f.tips[0]}</span>}
              </div>
            ))}
          </section>
        )}

        {plan && !plan.paused && (
          <section className="report-fixes">
            <b className="report-h">Daily plan</b>
            <div className="report-plan">
              {plan.slots.map((x) => <span key={x.id}><b>{x.title}</b> {x.kind === 'minutes' ? `${x.target} min` : x.kind === 'count' ? `${x.target}× a day` : 'once a day'}</span>)}
            </div>
          </section>
        )}

        {notes && <p className="report-notes"><b>Note:</b> {notes}</p>}

        <footer className="report-foot">
          Measured with Ctrl+Move AI Posture Scan, on-device pose estimation (MediaPipe Pose). Angles are camera estimates for screening, not a diagnosis.
          Rescan in 2 weeks. See a physiotherapist for pain that spreads, numbness or weakness. Sources: Moon et al., Diagnostics 2024; Raine &amp; Twomey, Arch Phys Med Rehabil 1997; Physiother Theory Pract 2024; Andersen et al., Pain 2011.
        </footer>
      </article>
    </main>
  );
}
