import { useId, useRef, useState } from 'react';

// Small, quiet charts: 2px lines, ringed dots, 1px solid grid, a dashed
// reference line, hover/tap tooltips and a table view. Series colours were
// validated for contrast and colour-blind separation on white.
export const SERIES = { primary: '#1E9E83', secondary: '#C2571A' };
const INK = '#102D33'; const INK2 = '#5B6B7C'; const GRID = '#E6EAF0'; const SURFACE = '#FFFFFF';

const W = 340; const H = 170; const PAD = { l: 34, r: 44, t: 14, b: 26 };
const fmtDay = (ms) => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

function niceTicks(lo, hi, n = 4) {
  const span = hi - lo || 1;
  const step0 = span / n;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= step0) || step0;
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

export function LineChart({ title, points, unit = '', yMin, yMax, reference: refLine, color = SERIES.primary, betterLow = false, fmt = (v) => `${v}${unit}` }) {
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const svg = useRef(null);
  const tid = useId();
  if (!points || !points.length) return null;
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const lo = yMin != null ? yMin : Math.floor(Math.min(...ys, refLine ? refLine.y : Infinity) * 0.9);
  const hi = yMax != null ? yMax : Math.ceil(Math.max(...ys, refLine ? refLine.y : -Infinity) * 1.1 + 1);
  const x0 = Math.min(...xs); const x1 = Math.max(...xs);
  const X = (x) => (x1 === x0 ? PAD.l + (W - PAD.l - PAD.r) / 2 : PAD.l + ((x - x0) / (x1 - x0)) * (W - PAD.l - PAD.r));
  const Y = (y) => PAD.t + (1 - (y - lo) / (hi - lo || 1)) * (H - PAD.t - PAD.b);
  const ticks = niceTicks(lo, hi);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(' ');
  const last = points[points.length - 1];

  const near = (clientX) => {
    if (!svg.current) return;
    const r = svg.current.getBoundingClientRect();
    const vx = ((clientX - r.left) / r.width) * W;
    let best = 0; let bd = Infinity;
    points.forEach((p, i) => { const dd = Math.abs(X(p.x) - vx); if (dd < bd) { bd = dd; best = i; } });
    setHover(best);
  };
  const hp = hover != null ? points[hover] : null;

  return (
    <figure className="chart" aria-labelledby={tid}>
      <figcaption id={tid} className="chart-title">{title}</figcaption>
      <div className="chart-wrap">
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. Latest ${fmt(last.y)} on ${fmtDay(last.x)}.`}
          onPointerMove={(e) => near(e.clientX)} onPointerDown={(e) => near(e.clientX)} onPointerLeave={() => setHover(null)}
          tabIndex={0} onKeyDown={(e) => {
            if (e.key === 'ArrowRight') setHover((h) => Math.min(points.length - 1, (h == null ? -1 : h) + 1));
            if (e.key === 'ArrowLeft') setHover((h) => Math.max(0, (h == null ? points.length : h) - 1));
          }} onBlur={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={Y(t)} y2={Y(t)} stroke={GRID} strokeWidth="1" />
              <text x={PAD.l - 6} y={Y(t) + 3.5} textAnchor="end" fontSize="10" fill={INK2}>{t}</text>
            </g>
          ))}
          {refLine && refLine.y >= lo && refLine.y <= hi && (
            <g>
              <line x1={PAD.l} x2={W - PAD.r} y1={Y(refLine.y)} y2={Y(refLine.y)} stroke={INK2} strokeWidth="1.5" strokeDasharray="6 4" />
              <text x={W - PAD.r + 4} y={Y(refLine.y) + 3.5} fontSize="9.5" fill={INK2}>{refLine.label}</text>
            </g>
          )}
          <text x={PAD.l} y={H - 8} fontSize="10" fill={INK2}>{fmtDay(x0)}</text>
          {x1 !== x0 && <text x={W - PAD.r} y={H - 8} fontSize="10" fill={INK2} textAnchor="end">{fmtDay(x1)}</text>}
          {points.length > 1 && <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
          {hp && <line x1={X(hp.x)} x2={X(hp.x)} y1={PAD.t} y2={H - PAD.b} stroke={INK2} strokeWidth="1" />}
          {points.map((p, i) => (
            <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={hover === i ? 5.5 : 4} fill={color} stroke={SURFACE} strokeWidth="2" />
          ))}
          <text x={X(last.x) + 8} y={Y(last.y) + 4} fontSize="11.5" fontWeight="700" fill={INK}>{fmt(last.y)}</text>
        </svg>
        {hp && (
          <div className="chart-tip" style={{ left: `${(X(hp.x) / W) * 100}%`, top: `${(Y(hp.y) / H) * 100}%` }} role="status">
            <b>{fmt(hp.y)}</b>
            <span><i style={{ background: color }} />{fmtDay(hp.x)}{hp.note ? ` · ${hp.note}` : ''}</span>
          </div>
        )}
      </div>
      <button className="chart-table-btn" onClick={() => setTable(!table)} aria-expanded={table}>{table ? 'Hide table' : 'Show as table'}</button>
      {table && (
        <table className="chart-table">
          <thead><tr><th>Date</th><th>{title}</th></tr></thead>
          <tbody>{points.map((p, i) => <tr key={i}><td>{fmtDay(p.x)}</td><td>{fmt(p.y)}</td></tr>)}</tbody>
        </table>
      )}
      {betterLow && <p className="chart-note">Lower is better.</p>}
    </figure>
  );
}

export function ColumnChart({ title, bars, max = 100, unit = '%', color = SERIES.primary, fmt = (v) => `${Math.round(v)}${unit}`, empty = 'No data yet' }) {
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const tid = useId();
  if (!bars || !bars.length) return <p className="sub">{empty}</p>;
  const n = bars.length;
  const slot = (W - PAD.l - 10) / n;
  const bw = Math.min(24, slot - 2);
  const Y = (v) => PAD.t + (1 - Math.min(v, max) / max) * (H - PAD.t - PAD.b);
  const base = H - PAD.b;
  const ticks = niceTicks(0, max, 4);
  const hb = hover != null ? bars[hover] : null;
  const showEvery = Math.ceil(n / 7);

  return (
    <figure className="chart" aria-labelledby={tid}>
      <figcaption id={tid} className="chart-title">{title}</figcaption>
      <div className="chart-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. ${bars.map((b) => `${b.label} ${fmt(b.value)}`).join(', ')}`} onPointerLeave={() => setHover(null)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - 10} y1={Y(t)} y2={Y(t)} stroke={GRID} strokeWidth="1" />
              <text x={PAD.l - 6} y={Y(t) + 3.5} textAnchor="end" fontSize="10" fill={INK2}>{t}</text>
            </g>
          ))}
          {bars.map((b, i) => {
            const cx = PAD.l + slot * i + slot / 2;
            const top = Y(b.value);
            const h = Math.max(0, base - top);
            const r = Math.min(4, h);
            const x = cx - bw / 2;
            const path = h > 0
              ? `M${x} ${base} V${top + r} Q${x} ${top} ${x + r} ${top} H${x + bw - r} Q${x + bw} ${top} ${x + bw} ${top + r} V${base} Z`
              : '';
            return (
              <g key={i} onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0} aria-label={`${b.label}: ${fmt(b.value)}`}>
                <rect x={cx - slot / 2} y={PAD.t} width={slot} height={base - PAD.t} fill="transparent" />
                {h > 0 ? <path d={path} fill={color} opacity={hover == null || hover === i ? 1 : 0.55} /> : <line x1={x} x2={x + bw} y1={base - 0.5} y2={base - 0.5} stroke={GRID} strokeWidth="2" />}
                {(i % showEvery === 0 || i === n - 1) && <text x={cx} y={H - 8} textAnchor="middle" fontSize="9.5" fill={INK2}>{b.short || b.label}</text>}
              </g>
            );
          })}
        </svg>
        {hb && (
          <div className="chart-tip" style={{ left: `${((PAD.l + slot * hover + slot / 2) / W) * 100}%`, top: `${(Y(hb.value) / H) * 100}%` }} role="status">
            <b>{fmt(hb.value)}</b>
            <span><i style={{ background: color }} />{hb.label}</span>
          </div>
        )}
      </div>
      <button className="chart-table-btn" onClick={() => setTable(!table)} aria-expanded={table}>{table ? 'Hide table' : 'Show as table'}</button>
      {table && (
        <table className="chart-table">
          <thead><tr><th>Day</th><th>{title}</th></tr></thead>
          <tbody>{bars.map((b, i) => <tr key={i}><td>{b.label}</td><td>{fmt(b.value)}</td></tr>)}</tbody>
        </table>
      )}
    </figure>
  );
}

export function StatTile({ label, value, delta, good, sub }) {
  return (
    <div className="card stat-tile">
      <span className="stat-label">{label}</span>
      <b className="stat-value">{value}</b>
      {delta != null && <span className={'stat-delta ' + (good ? 'up' : 'down')}>{delta}</span>}
      {sub && <span className="sub">{sub}</span>}
    </div>
  );
}
