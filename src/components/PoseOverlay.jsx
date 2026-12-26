import { useRef } from 'react';
import { BONES, LM } from '../lib/pose.js';
import { bandOf } from '../lib/posture.js';

// Tone colours for measurement lines on photos.
export const TONE_COLOR = { good: '#4FE3C1', mild: '#FFC857', moderate: '#FF8A6B', marked: '#FF5E5E', none: '#9FB3C8' };

const P = (pts, i) => (pts && pts[i] ? { x: pts[i][0], y: pts[i][1], v: pts[i][2] } : null);
const vis = (p, m = 0.45) => p && p.v >= m;

// Photo with the skeleton and the measurement lines for one view.
// pts: [[x, y, v], ...] in the photo's pixel space.
export default function PoseOverlay({ view, data, c7, ear, onDrag, showSkeleton = true, label = true }) {
  const svg = useRef(null);
  if (!data || !data.thumb) return null;
  const { w, h } = data.thumb;
  const pts = data.pts;
  const s = Math.max(w, h) / 360; // stroke scale
  const side = data.side || 'left';
  const dir = data.dir || 1;
  const m = data.metrics || {};

  const drag = (which) => (e) => {
    if (!onDrag || !svg.current) return;
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const move = (ev) => {
      const pt = svg.current.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      const loc = pt.matrixTransform(svg.current.getScreenCTM().inverse());
      onDrag(which, { x: Math.max(0, Math.min(w, loc.x)), y: Math.max(0, Math.min(h, loc.y)) });
    };
    const up = () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };

  const line = (a, b, color, dash, width = 2.2) => (a && b
    ? <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={width * s} strokeDasharray={dash ? `${5 * s} ${4 * s}` : undefined} strokeLinecap="round" />
    : null);
  const tag = (x, y, text, color) => (
    <g>
      <rect x={x - 4 * s} y={y - 13 * s} width={(text.length * 6.6 + 10) * s} height={18 * s} rx={5 * s} fill="rgba(11,27,43,.82)" />
      <text x={x + 1 * s} y={y} fontSize={11.5 * s} fontWeight="700" fill={color} fontFamily="Figtree, system-ui, sans-serif">{text}</text>
    </g>
  );

  const items = [];
  if (view === 'side') {
    const e = ear || P(pts, LM[`${side}Ear`]);
    const sh = P(pts, LM[`${side}Shoulder`]);
    const hip = P(pts, LM[`${side}Hip`]);
    const knee = P(pts, LM[`${side}Knee`]);
    const ank = P(pts, LM[`${side}Ankle`]);
    if (vis(sh)) {
      const toneH = bandOf('headForward', m.headForward);
      const cH = TONE_COLOR[toneH ? toneH.tone : 'none'];
      items.push(<g key="plumb">{line({ x: sh.x, y: Math.max(0, sh.y - h * 0.3) }, { x: sh.x, y: Math.min(h, (vis(ank) ? ank.y : sh.y + h * 0.6)) }, 'rgba(255,255,255,.75)', true, 1.4)}</g>);
      if (vis(e)) {
        items.push(<g key="ear">{line(sh, e, cH, false, 3)}<circle cx={e.x} cy={e.y} r={5 * s} fill={cH} stroke="#102D33" strokeWidth={1.5 * s} /></g>);
        if (label && m.headForward != null) items.push(<g key="earL">{tag(e.x + 12 * s * dir - (dir < 0 ? 110 * s : 0), e.y - 10 * s, `Head ${Math.abs(m.headForward).toFixed(1)}°`, cH)}</g>);
      }
      if (vis(hip)) {
        const tT = bandOf('trunk', m.trunk);
        const cT = TONE_COLOR[tT ? tT.tone : 'none'];
        items.push(<g key="trunk">{line(hip, sh, cT, false, 2.6)}</g>);
        if (label && m.trunk != null) items.push(<g key="trunkL">{tag((sh.x + hip.x) / 2 + 14 * s * dir - (dir < 0 ? 110 * s : 0), (sh.y + hip.y) / 2, `Trunk ${Math.abs(m.trunk).toFixed(1)}°`, cT)}</g>);
        if (vis(knee) && vis(ank)) {
          const tK = bandOf('knee', m.knee);
          const cK = TONE_COLOR[tK ? tK.tone : 'none'];
          items.push(<g key="leg">{line(hip, knee, cK, false, 2.4)}{line(knee, ank, cK, false, 2.4)}</g>);
        }
      }
      items.push(<circle key="sh" cx={sh.x} cy={sh.y} r={5 * s} fill="#fff" stroke="#102D33" strokeWidth={1.5 * s} />);
    }
    if (c7) {
      const cv = m.cva;
      const t = bandOf('cva', cv);
      const cc = TONE_COLOR[t ? t.tone : 'none'];
      const e2 = ear || P(pts, LM[`${side}Ear`]);
      items.push(
        <g key="cva">
          {line({ x: c7.x - 40 * s * -dir, y: c7.y }, { x: c7.x + 90 * s * dir, y: c7.y }, 'rgba(255,255,255,.8)', true, 1.4)}
          {e2 && line(c7, e2, cc, false, 2.6)}
          {label && cv != null && tag(c7.x + 10 * s * dir - (dir < 0 ? 100 * s : 0), c7.y + 22 * s, `CVA ${cv.toFixed(1)}°`, cc)}
        </g>,
      );
    }
  } else {
    const pairs = [
      ['headTilt', data.headPair === 'eyes' ? [LM.rightEye, LM.leftEye] : [LM.rightEar, LM.leftEar], 'Head'],
      ['shoulderLevel', [LM.rightShoulder, LM.leftShoulder], 'Shoulders'],
      ['hipLevel', [LM.rightHip, LM.leftHip], 'Hips'],
    ];
    pairs.forEach(([k, [ri, li], name]) => {
      const r = P(pts, ri); const l = P(pts, li);
      if (!vis(r, 0.4) || !vis(l, 0.4) || m[k] == null) return;
      const t = bandOf(k, m[k]);
      const c = TONE_COLOR[t ? t.tone : 'none'];
      const y0 = (r.y + l.y) / 2;
      const ext = Math.abs(l.x - r.x) * 0.25;
      const minX = Math.min(r.x, l.x) - ext; const maxX = Math.max(r.x, l.x) + ext;
      items.push(
        <g key={k}>
          {line({ x: minX, y: y0 }, { x: maxX, y: y0 }, 'rgba(255,255,255,.7)', true, 1.3)}
          {line(r, l, c, false, 3)}
          <circle cx={r.x} cy={r.y} r={4.5 * s} fill={c} /><circle cx={l.x} cy={l.y} r={4.5 * s} fill={c} />
          {label && tag(Math.min(maxX + 6 * s, w - 120 * s), y0 + 4 * s, `${name} ${Math.abs(m[k]).toFixed(1)}°`, c)}
        </g>,
      );
    });
    const ls = P(pts, LM.leftShoulder); const rs = P(pts, LM.rightShoulder);
    const la = P(pts, LM.leftAnkle); const ra = P(pts, LM.rightAnkle);
    if (vis(ls) && vis(rs)) {
      const top = { x: (ls.x + rs.x) / 2, y: Math.min(ls.y, rs.y) - h * 0.2 };
      const bottom = vis(la) && vis(ra) ? { x: (la.x + ra.x) / 2, y: Math.max(la.y, ra.y) } : { x: top.x, y: h };
      items.unshift(<g key="mid">{line({ x: bottom.x, y: Math.max(0, top.y) }, bottom, 'rgba(255,255,255,.45)', true, 1.2)}</g>);
    }
  }

  return (
    <svg ref={svg} className="pose-photo" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${view === 'side' ? 'Side' : 'Front'} posture photo with measurements`}>
      <image href={data.thumb.url} x="0" y="0" width={w} height={h} preserveAspectRatio="xMidYMid slice" />
      <rect x="0" y="0" width={w} height={h} fill="rgba(11,27,43,.18)" />
      {showSkeleton && pts && BONES.map(([a, b]) => {
        const p = P(pts, a); const q = P(pts, b);
        if (!vis(p, 0.35) || !vis(q, 0.35)) return null;
        return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="rgba(255,255,255,.55)" strokeWidth={1.6 * s} strokeLinecap="round" />;
      })}
      {items}
      {onDrag && c7 && (
        <g className="drag-handle" onPointerDown={drag('c7')} style={{ cursor: 'grab', touchAction: 'none' }}>
          <circle cx={c7.x} cy={c7.y} r={16 * s} fill="rgba(139,124,246,.25)" />
          <circle cx={c7.x} cy={c7.y} r={6 * s} fill="#096D5D" stroke="#fff" strokeWidth={2 * s} />
          <text x={c7.x + 10 * s} y={c7.y - 10 * s} fontSize={12 * s} fontWeight="800" fill="#fff" fontFamily="Figtree, system-ui, sans-serif">C7</text>
        </g>
      )}
      {onDrag && ear && (
        <g className="drag-handle" onPointerDown={drag('ear')} style={{ cursor: 'grab', touchAction: 'none' }}>
          <circle cx={ear.x} cy={ear.y} r={16 * s} fill="rgba(79,227,193,.22)" />
          <circle cx={ear.x} cy={ear.y} r={6 * s} fill="#4FE3C1" stroke="#fff" strokeWidth={2 * s} />
          <text x={ear.x + 10 * s} y={ear.y - 10 * s} fontSize={12 * s} fontWeight="800" fill="#fff" fontFamily="Figtree, system-ui, sans-serif">Tragus</text>
        </g>
      )}
    </svg>
  );
}

// Live skeleton on a canvas over the camera (video uses object-fit: contain).
export function drawLive(canvas, video, res, { mirror = false, tone = '#4FE3C1' } = {}) {
  if (!canvas || !video) return;
  const W = canvas.clientWidth; const H = canvas.clientHeight;
  if (canvas.width !== W * 2) { canvas.width = W * 2; canvas.height = H * 2; }
  const g = canvas.getContext('2d');
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, W, H);
  if (!res || !res.found) return;
  const vw = res.w; const vh = res.h;
  const k = Math.min(W / vw, H / vh);
  const ox = (W - vw * k) / 2; const oy = (H - vh * k) / 2;
  const T = (p) => ({ x: ox + (mirror ? vw - p.x : p.x) * k, y: oy + p.y * k });
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,.75)';
  g.lineWidth = 2.5;
  BONES.forEach(([a, b]) => {
    const p = res.points[a]; const q = res.points[b];
    if (!p || !q || p.v < 0.4 || q.v < 0.4) return;
    const A = T(p); const B = T(q);
    g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
  });
  g.fillStyle = tone;
  [0, 7, 8, 11, 12, 23, 24, 25, 26, 27, 28].forEach((i) => {
    const p = res.points[i];
    if (!p || p.v < 0.4) return;
    const A = T(p);
    g.beginPath(); g.arc(A.x, A.y, 4.5, 0, Math.PI * 2); g.fill();
  });
}
