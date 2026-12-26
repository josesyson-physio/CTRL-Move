import { Link } from '../lib/router.jsx';
import { useStore } from '../lib/store.jsx';
import { adherence, latest, selfScans } from '../lib/plan.js';
import { REGIONS } from '../data/checkin.js';
import { strainRisk } from '../lib/risk.js';
import { ColumnChart, LineChart, SERIES, StatTile } from '../components/Charts.jsx';
import { RiskCard } from './CheckIn.jsx';
import { TabBar, TopBar } from '../components/ui.jsx';

export default function Progress() {
  const { s } = useStore();
  const scans = selfScans(s);
  const first = scans[0];
  const last = latest(scans);
  const risk = strainRisk(s);
  const adh = adherence(s, 14);
  const week = adh.slice(-7);
  const weekPct = Math.round((week.reduce((a, d) => a + d.pct, 0) / 7) * 100);
  const guard = (s.guard || []).slice(-12);
  const guardMins = (s.guard || []).reduce((a, g) => a + (g.mins || 0), 0);
  const chk = (s.checkins || []).map((c) => {
    const worst = REGIONS.reduce((m, r) => Math.max(m, (c.regions && c.regions[r.id] && c.regions[r.id].d7 && c.regions[r.id].sev) || 0), 0);
    return { x: c.at, y: worst };
  });

  const scoreDelta = first && last && first.id !== last.id && last.score != null && first.score != null ? last.score - first.score : null;
  const hf = scans.filter((x) => x.metrics && x.metrics.headForward != null);
  const hfDelta = hf.length > 1 ? Math.round((hf[hf.length - 1].metrics.headForward - hf[0].metrics.headForward) * 10) / 10 : null;

  return (
    <main className="screen">
      <TopBar title="Progress" sub="Your posture, pain and habits over time" />

      <section className="grid2 mx mt18">
        <StatTile label="Posture score" value={last && last.score != null ? last.score : '–'} delta={scoreDelta != null ? `${scoreDelta >= 0 ? '+' : ''}${scoreDelta} since first scan` : null} good={scoreDelta >= 0} sub={!last ? 'Run your first scan' : null} />
        <StatTile label="Head-forward angle" value={hf.length ? `${hf[hf.length - 1].metrics.headForward.toFixed(1)}°` : '–'} delta={hfDelta != null ? `${hfDelta > 0 ? '+' : ''}${hfDelta}° since first` : null} good={hfDelta != null && hfDelta <= 0} sub={!hf.length ? 'Side-view scan' : null} />
        <StatTile label="Plan this week" value={`${weekPct}%`} sub="of daily prescriptions done" />
        <StatTile label="Posture Guard" value={`${guardMins} min`} sub={`${(s.guard || []).length} session${(s.guard || []).length === 1 ? '' : 's'}`} />
      </section>

      {risk && <RiskCard risk={risk} />}

      <section className="card mx mt14">
        {scans.length ? (
          <LineChart title="Posture score" points={scans.filter((x) => x.score != null).map((x) => ({ x: x.at, y: x.score }))} yMin={0} yMax={100} reference={{ y: 85, label: 'Aligned' }} />
        ) : <Empty text="Your posture score trend appears after your first AI Posture Scan." to="/ai-scan" cta="Scan now" />}
      </section>

      {hf.length > 0 && (
        <section className="card mx mt14">
          <LineChart title="Head-forward angle" unit="°" points={hf.map((x) => ({ x: x.at, y: Math.round(x.metrics.headForward * 10) / 10 }))} yMin={0} reference={{ y: 12, label: 'Normal' }} color={SERIES.secondary} betterLow />
          {hf.length < 2 && <p className="sub">Rescan in 2 weeks to see your trend.</p>}
        </section>
      )}

      <section className="card mx mt14">
        <ColumnChart title="Plan done per day (last 14 days)" bars={adh.map((d) => {
          const dt = new Date(`${d.date}T12:00:00`);
          return { label: dt.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' }), short: String(dt.getDate()), value: d.pct * 100 };
        })} />
      </section>

      <section className="card mx mt14">
        {guard.length ? (
          <ColumnChart title="Posture Guard: time upright per session" bars={guard.map((g) => ({ label: new Date(g.at).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }), short: String(new Date(g.at).getDate()), value: g.upright }))} />
        ) : <Empty text="Start Posture Guard while you work to track how long you stay upright." to="/guard" cta="Start guard" />}
      </section>

      <section className="card mx mt14">
        {chk.length ? (
          <LineChart title="Worst pain this week (check-ins)" unit="/10" points={chk} yMin={0} yMax={10} betterLow fmt={(v) => `${v}/10`} />
        ) : <Empty text="Weekly check-ins show whether your strain is easing." to="/checkin" cta="Check in" />}
      </section>

      <p className="muted mx mt14" style={{ fontSize: 12, lineHeight: 1.5 }}>All data stays on this device. Export or delete it from your profile.</p>
      <div className="spacer" />
      <TabBar active="track" />
    </main>
  );
}

function Empty({ text, to, cta }) {
  return (
    <div className="row" style={{ gap: 12 }}>
      <span className="grow muted" style={{ fontSize: 14, lineHeight: 1.5 }}>{text}</span>
      <Link to={to} className="btn sm ink">{cta}</Link>
    </div>
  );
}
