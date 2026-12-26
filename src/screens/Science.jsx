import { SCIENCE_GROUPS, SOURCES } from '../data/science.js';
import { TopBar } from '../components/ui.jsx';

export default function Science() {
  return (
    <main className="screen">
      <TopBar title="The science" sub="Every feature, and the research behind it" />
      <section className="pad mt18">
        <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.55 }}>
          Ctrl+Move turns published research into daily habits. Here is what each feature is based on, what the study found, and how we use it.
          Screening thresholds marked "Ctrl+Move screening band" are set by our physiotherapists where no published cut-off exists.
        </p>
      </section>
      {SCIENCE_GROUPS.map((g) => (
        <section key={g.title}>
          <div className="section-head"><h2 className="h-section" style={{ fontSize: 19 }}>{g.title}</h2></div>
          <p className="muted mx" style={{ margin: '-4px 20px 10px', fontSize: 14 }}>{g.blurb}</p>
          <div className="stack mx" style={{ gap: 10 }}>
            {g.ids.map((id) => {
              const x = SOURCES[id];
              return (
                <article key={id} id={id} className="card source">
                  <p className="source-found">{x.found}</p>
                  <p className="source-use"><b>In Ctrl+Move:</b> {x.use}</p>
                  <p className="source-cite">{x.cite} <a href={x.url} target="_blank" rel="noopener noreferrer">Open source</a></p>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <p className="muted mx mt18" style={{ fontSize: 12, lineHeight: 1.5 }}>Ctrl+Move supports self-checks and early warnings. It does not diagnose or replace an assessment by a physiotherapist or doctor.</p>
      <div className="spacer" />
    </main>
  );
}
