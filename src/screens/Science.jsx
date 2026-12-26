import { SCIENCE_GROUPS, SOURCES } from '../data/science.js';
import { BREAK_EVIDENCE } from '../data/breaks.js';
import { CHECKIN_REFS, LEARN_ANYWHERE, LIBRARY_NOTE, REFS } from '../data/library.js';
import { SourceLink } from '../components/GuideSources.jsx';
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
      <section id="library">
        <div className="section-head"><h2 className="h-section" style={{ fontSize: 19 }}>Desk breaks and the self-care library</h2></div>
        <p className="muted mx" style={{ margin: '-4px 20px 10px', fontSize: 14 }}>Short guided breaks, a focus timer and 24 guides on movement, desk setup and when to get help.</p>
        <div className="stack mx" style={{ gap: 10 }}>
          {BREAK_EVIDENCE.map((x) => (
            <article key={x.title} className="card source">
              <p className="source-found"><b>{x.title}.</b> {x.text}</p>
              <p className="source-cite">{x.cite} <a href={x.url} target="_blank" rel="noopener noreferrer">Open source</a></p>
            </article>
          ))}
          <article className="card source citations">
            <p className="source-found"><b>How the library was built.</b> {LIBRARY_NOTE[0]}</p>
            <p className="source-use">{LIBRARY_NOTE[1]} The discomfort pause at 7 out of 10 is a design precaution, not a clinical threshold.</p>
            <SourceLink url={LEARN_ANYWHERE.base + 'README.md'}>Learn Anywhere · source revision {LEARN_ANYWHERE.commit.slice(0, 8)}</SourceLink>
            <SourceLink url="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0 licence</SourceLink>
            <details>
              <summary>Check-in and safety references</summary>
              {CHECKIN_REFS.map(([t, u]) => <SourceLink key={u} url={u}>{t}</SourceLink>)}
            </details>
            <details>
              <summary>All guide references ({Object.keys(REFS).length})</summary>
              {Object.values(REFS).map(([t, u]) => <SourceLink key={u} url={u}>{t}</SourceLink>)}
            </details>
            <small>Library sources checked December 2026.</small>
          </article>
        </div>
      </section>
      <p className="muted mx mt18" style={{ fontSize: 12, lineHeight: 1.5 }}>Ctrl+Move supports self-checks and early warnings. It does not diagnose or replace an assessment by a physiotherapist or doctor.</p>
      <div className="spacer" />
    </main>
  );
}
