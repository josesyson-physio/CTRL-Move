import { REFS, topicUrl } from '../data/library.js';

// External source link: opens in a new tab and sends no referrer or personal data.
export function SourceLink({ url, children }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
      {children}<span aria-hidden="true"> →</span>
    </a>
  );
}

// Sources for one library guide, plus its Learn Anywhere background topic.
export default function GuideSources({ guide }) {
  const topic = topicUrl(guide.topic);
  return (
    <section className="citations">
      <h2>Sources for this guide</h2>
      {guide.refs.map((r) => REFS[r] && <SourceLink key={r} url={REFS[r][1]}>{REFS[r][0]}</SourceLink>)}
      {topic && (
        <details>
          <summary>Related Learn Anywhere topic</summary>
          <p>Physiotherapy study material for background reading. Use the public guidance above for your own actions.</p>
          <SourceLink url={topic}>{guide.topic}</SourceLink>
        </details>
      )}
    </section>
  );
}
