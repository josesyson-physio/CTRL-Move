import { useState } from 'react';
import { Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { dayKey } from '../lib/score.js';
import { breakLength, clock } from '../data/breaks.js';
import { REGIONS } from '../data/checkin.js';
import { Icon, TabBar, Wordmark } from '../components/ui.jsx';
import ToolFinder from '../components/ToolFinder.jsx';

const time = (at) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const rated = (x) => `Discomfort ${x.before ?? '—'} → ${x.after ?? '—'} / 10`;
const regionName = (id) => (REGIONS.find((r) => r.id === id) || { name: id }).name;
const weekAreas = (x) => Object.entries(x.regions || {}).filter(([, v]) => v.d7).map(([k, v]) => `${regionName(k)} ${v.sev}/10`).join(', ');

// My week: guided breaks, pain logs and check-ins for the last 7 days,
// with a plain-text summary the user can copy for their physio.
export default function Journal() {
  const { s, toast } = useStore();
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return dayKey(d); });
  const [day, setDay] = useState(days[6]);
  const [showSummary, setShowSummary] = useState(false);
  const week = (s.pocket || []).filter((x) => days.includes(x.date));
  const today = week.filter((x) => x.date === day).slice().reverse();
  const secs = week.reduce((a, x) => a + x.seconds, 0);
  const paired = week.filter((x) => x.before != null && x.after != null);
  const pains = (s.painLogs || []).filter((x) => days.includes(x.date));
  const checks = (s.checkins || []).filter((x) => days.includes(x.date));
  const summary = [
    'Ctrl+Move · My last seven days',
    `${days[0]} to ${days[6]}`,
    `${week.length} guided break${week.length === 1 ? '' : 's'} · ${clock(secs)} (min:sec)`,
    ...week.map((x) => `${x.date} ${time(x.at)} · ${x.title} · ${breakLength(x.seconds)} · ${rated(x)}`),
    ...(pains.length ? ['Pain logs:', ...pains.map((x) => `${x.date} · ${x.zones.join(', ')} · pain ${x.pain}/10 · comfort ${x.comfort}/10`)] : []),
    ...(checks.length ? ['Body check-ins:', ...checks.map((x) => `${x.date} · ${weekAreas(x) || 'no areas this week'}`)] : []),
  ].join('\n');

  return (
    <main className="screen pocket">
      <div className="pWrap">
        <header className="pLine pHead"><Link to="/home"><Wordmark /></Link><ToolFinder /></header>
        <h1>My week</h1>
        <div className="pSummary">
          <strong>{clock(secs)}</strong> min:sec
          <p>{week.length} guided {week.length === 1 ? 'break' : 'breaks'} in the last 7 days</p>
          <div className="pWeek">
            {days.map((d) => (
              <button key={d} aria-label={d} aria-pressed={d === day} onClick={() => setDay(d)}>
                {new Date(d + 'T12:00').toLocaleDateString('en', { weekday: 'short' }).slice(0, 2)}
                <b>{+d.slice(-2)}</b>
                <i style={{ opacity: week.some((x) => x.date === d) ? 1 : 0 }} />
              </button>
            ))}
          </div>
        </div>

        <h2>{day === days[6] ? 'Today' : new Date(day + 'T12:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</h2>
        {today.length
          ? today.map((x) => <div className="pRecord" key={x.at}><b>{time(x.at)} · {x.title} · {breakLength(x.seconds)}</b><p>{rated(x)}</p></div>)
          : <p>No guided breaks logged for this day.</p>}
        {paired.length > 1 && (
          <div className="pNote">{paired.filter((x) => x.after < x.before).length} of {paired.length} paired ratings were lower after a break. Many things can affect these ratings.</div>
        )}

        <h2>My notes for this day</h2>
        {!pains.some((x) => x.date === day) && !checks.some((x) => x.date === day) && <p>No pain logs or body check-ins recorded.</p>}
        {pains.filter((x) => x.date === day).map((x) => (
          <section className="pRecord" key={x.at}>{x.zones.join(', ')} · Pain {x.pain}/10 · Comfort {x.comfort}/10</section>
        ))}
        {checks.filter((x) => x.date === day).map((x) => (
          <section className="pRecord" key={x.at}>
            {x.type === 'weekly' ? 'Weekly check-in' : 'Body check-in'} · {weekAreas(x) || 'No areas this week'}
          </section>
        ))}

        {(week.length > 0 || pains.length > 0) && (
          <button className="pPrimary" onClick={() => setShowSummary(!showSummary)}>{showSummary ? 'Hide summary' : 'Prepare summary for my physio'}</button>
        )}
        {showSummary && (
          <>
            <textarea readOnly aria-label="Weekly summary" rows={7} value={summary} onFocus={(e) => e.target.select()} />
            <button className="pQuiet" onClick={async () => { try { await navigator.clipboard.writeText(summary); toast('Summary copied'); } catch (e) { toast('Select the summary and copy it yourself'); } }}>Copy summary</button>
          </>
        )}

        <Link className="pRow" to="/track"><Icon name="track" /><span>Log pain on the body map</span><Icon name="next" size={17} /></Link>
        <Link className="pRow" to="/progress"><Icon name="chart" /><span>Progress charts<small>Posture score, plan, Guard and pain over time</small></span><Icon name="next" size={17} /></Link>
        <p>The summary includes your breaks, pain logs and check-ins from this week. Nothing is sent automatically; you choose where to paste it. Ctrl+Move keeps your last 365 breaks on this device.</p>
        <footer>MotionPlus Physio · Your records stay on this device</footer>
      </div>
      <TabBar active="track" />
    </main>
  );
}
