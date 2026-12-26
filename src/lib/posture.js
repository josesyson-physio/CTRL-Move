// Posture metrics from pose landmarks (pixels, y down).
//
// Every threshold lives in NORMS with the study it comes from, so a physio
// can review or adjust it in one place. These are screening measures from a
// camera, not a diagnosis.

import { LM } from './pose.js';

const deg = (r) => (r * 180) / Math.PI;
const ok = (p, min = 0.5) => !!p && p.v >= min;
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: Math.min(a.v, b.v) });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const median = (xs) => {
  const a = xs.filter((x) => Number.isFinite(x)).sort((p, q) => p - q);
  if (!a.length) return null;
  const m = Math.floor(a.length / 2);
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

// Bands: [upper limit, label, tone]. A value at or under the limit gets that band.
export const NORMS = {
  headForward: {
    name: 'Head-forward angle',
    short: 'Head forward',
    view: 'side',
    unit: '°',
    what: 'Angle between true vertical and the line from your shoulder to your ear. 0° means your ear sits right over your shoulder, the ideal plumb-line alignment.',
    bands: [[12, 'Aligned', 'good'], [25, 'Mild forward head', 'mild'], [40, 'Moderate forward head', 'moderate'], [Infinity, 'Marked forward head', 'marked']],
    good: 12,
    zero: 40,
    weight: 3,
    source: 'moon2024',
    note: 'Bands from Moon et al. 2024 (forward neck tilt angle: normal under 12°, level 1 12–25°, level 2 25–40°, level 3 40° and over).',
  },
  trunk: {
    name: 'Shoulder–hip alignment',
    short: 'Upper body',
    view: 'side',
    unit: '°',
    what: 'Angle between vertical and the line from your hip to your shoulder. In the plumb-line ideal your shoulder sits over your hip.',
    bands: [[5, 'Aligned', 'good'], [10, 'Slight lean', 'mild'], [Infinity, 'Clear lean', 'moderate']],
    good: 5,
    zero: 20,
    weight: 1.5,
    source: 'kendall',
    note: 'Plumb-line reference (ear, shoulder and hip in line). The 5° and 10° bands are Ctrl+Move screening bands, set for camera estimates.',
  },
  knee: {
    name: 'Knee alignment',
    short: 'Knees',
    view: 'side',
    unit: '°',
    what: 'How far your knee sits in front of or behind the line from hip to ankle. Behind the line means the knee is locked back.',
    bands: [[5, 'Neutral', 'good'], [10, 'Slightly bent or locked', 'mild'], [Infinity, 'Clearly bent or locked', 'moderate']],
    good: 5,
    zero: 15,
    weight: 1,
    source: 'kendall',
    note: 'More than 5° of knee hyperextension is a common clinical definition of a locked-back knee.',
  },
  headTilt: {
    name: 'Head tilt',
    short: 'Head tilt',
    view: 'front',
    unit: '°',
    what: 'Angle of the line between your ears (or eyes) against the horizontal, seen from the front.',
    bands: [[3, 'Level', 'good'], [6, 'Slight tilt', 'mild'], [Infinity, 'Clear tilt', 'moderate']],
    good: 3,
    zero: 10,
    weight: 1.5,
    source: 'raine1997',
    note: 'Clinical norm: within 3° (Raine & Twomey 1997, as used by Li et al. 2026).',
  },
  shoulderLevel: {
    name: 'Shoulder level',
    short: 'Shoulders',
    view: 'front',
    unit: '°',
    what: 'Angle of the line between your shoulders against the horizontal, seen from the front.',
    bands: [[2, 'Level', 'good'], [4, 'Slightly uneven', 'mild'], [Infinity, 'Clearly uneven', 'moderate']],
    good: 2,
    zero: 8,
    weight: 1.5,
    source: 'raine1997',
    note: 'Clinical norm: within 1° on marker-based photos (Raine & Twomey 1997). Camera estimates are less precise, so Ctrl+Move flags only differences above 2°.',
  },
  hipLevel: {
    name: 'Hip level',
    short: 'Hips',
    view: 'front',
    unit: '°',
    what: 'Angle of the line between your hips against the horizontal, seen from the front.',
    bands: [[2, 'Level', 'good'], [4, 'Slightly uneven', 'mild'], [Infinity, 'Clearly uneven', 'moderate']],
    good: 2,
    zero: 8,
    weight: 1,
    source: 'screen',
    note: 'Ctrl+Move screening band. Hip points from a camera are approximate, especially in loose clothing.',
  },
  cva: {
    name: 'Craniovertebral angle (CVA)',
    short: 'CVA',
    view: 'side',
    unit: '°',
    what: 'Angle between the horizontal and the line from C7 to the tragus of the ear. Needs the C7 point marked by a physio.',
    // Higher is better for CVA, so these bands run the other way.
    bandsLow: [[45.5, 'Moderate to severe forward head', 'moderate'], [50, 'Slight forward head', 'mild'], [Infinity, 'Typical', 'good']],
    source: 'cva',
    note: 'Under 50° is commonly treated as forward head posture; 45.5° best separates slight from moderate-to-severe (Physiother Theory Pract 2024). Reference 47–50° (Ludwig 2025).',
  },
};

export function bandOf(key, value) {
  const n = NORMS[key];
  if (value == null || !n) return null;
  if (n.bandsLow) {
    const b = n.bandsLow.find(([lim]) => value < lim) || n.bandsLow[n.bandsLow.length - 1];
    return { label: b[1], tone: b[2] };
  }
  const a = Math.abs(value);
  const b = n.bands.find(([lim]) => a <= lim);
  return { label: b[1], tone: b[2] };
}

// 100 when inside the normal band, falling linearly to 0 at `zero`.
export function metricScore(key, value) {
  const n = NORMS[key];
  if (value == null || !n || n.bandsLow) return null;
  const a = Math.abs(value);
  if (a <= n.good) return 100;
  return Math.round(clamp(100 * (1 - (a - n.good) / (n.zero - n.good)), 0, 100));
}

/* ---------- view detection ---------- */

export function detectView(P) {
  const ls = P[LM.leftShoulder]; const rs = P[LM.rightShoulder];
  const lh = P[LM.leftHip]; const rh = P[LM.rightHip];
  if (!ls || !rs) return 'unknown';
  const shoulderW = Math.abs(ls.x - rs.x);
  let ref;
  if (lh && rh && (ok(lh, 0.3) || ok(rh, 0.3))) ref = Math.abs(mid(ls, rs).y - mid(lh, rh).y);
  else ref = Math.abs(mid(ls, rs).y - P[LM.nose].y) * 2.2;
  if (!ref) return 'unknown';
  const r = shoulderW / ref;
  if (r > 0.45) return 'front';
  if (r < 0.3) return 'side';
  return 'angled';
}

/* ---------- side view ---------- */

// CVA: angle between the horizontal through C7 and the line from C7 to the
// ear's tragus. Smaller = head further forward.
export const cvaFrom = (ear, c7, dir) => deg(Math.atan2(c7.y - ear.y, (ear.x - c7.x) * dir));

function sideOf(P) {
  const L = [LM.leftEar, LM.leftShoulder, LM.leftHip, LM.leftKnee, LM.leftAnkle].reduce((s, i) => s + (P[i] ? P[i].v : 0), 0);
  const R = [LM.rightEar, LM.rightShoulder, LM.rightHip, LM.rightKnee, LM.rightAnkle].reduce((s, i) => s + (P[i] ? P[i].v : 0), 0);
  return L >= R ? 'left' : 'right';
}

export function analyzeSide(P, c7 = null) {
  const s = sideOf(P);
  const pick = (name) => P[LM[s + name]];
  const ear = pick('Ear'); const sh = pick('Shoulder'); const hip = pick('Hip');
  const knee = pick('Knee'); const ankle = pick('Ankle');
  const heel = pick('Heel'); const foot = pick('Foot');
  const nose = P[LM.nose];

  // Which way the person faces in the image: +1 right, -1 left.
  let dir = 0;
  if (ok(nose, 0.3) && ok(ear, 0.3) && Math.abs(nose.x - ear.x) > 4) dir = Math.sign(nose.x - ear.x);
  else if (ok(foot, 0.3) && ok(heel, 0.3)) dir = Math.sign(foot.x - heel.x) || 1;
  else dir = 1;

  const out = { side: s, dir, points: { ear, sh, hip, knee, ankle }, metrics: {}, missing: [] };

  if (ok(ear) && ok(sh)) {
    out.metrics.headForward = deg(Math.atan2((ear.x - sh.x) * dir, sh.y - ear.y));
  } else out.missing.push('headForward');

  if (ok(sh) && ok(hip)) {
    out.metrics.trunk = deg(Math.atan2((sh.x - hip.x) * dir, hip.y - sh.y));
  } else out.missing.push('trunk');

  if (ok(hip) && ok(knee) && ok(ankle) && ankle.y - hip.y > 10) {
    const t = (knee.y - hip.y) / (ankle.y - hip.y);
    const lineX = hip.x + (ankle.x - hip.x) * t;
    const off = (knee.x - lineX) * dir; // + bent forward, - locked back
    const a1 = Math.atan2(hip.y - knee.y, hip.x - knee.x);
    const a2 = Math.atan2(ankle.y - knee.y, ankle.x - knee.x);
    let inner = Math.abs(deg(a1 - a2));
    if (inner > 180) inner = 360 - inner;
    out.metrics.knee = Math.sign(off || 1) * (180 - inner);
  } else out.missing.push('knee');

  if (c7 && ok(ear, 0.2)) out.metrics.cva = cvaFrom(ear, c7, dir);
  out.c7Guess = ok(ear, 0.2) && ok(sh, 0.2)
    ? { x: sh.x - dir * 0.35 * Math.abs(sh.y - ear.y), y: sh.y - 0.12 * Math.abs(sh.y - ear.y) }
    : null;
  return out;
}


/* ---------- front view ---------- */

// Angle of the line between the person's right and left points against the
// horizontal. Positive = their left side sits lower. Using |dx| keeps the sign
// right whether they face the camera or face away from it.
const levelAngle = (right, left) => deg(Math.atan2(left.y - right.y, Math.abs(left.x - right.x)));

export function analyzeFront(P) {
  const out = { metrics: {}, missing: [], points: {} };
  const le = P[LM.leftEar]; const re = P[LM.rightEar];
  const ly = P[LM.leftEye]; const ry = P[LM.rightEye];
  const ls = P[LM.leftShoulder]; const rs = P[LM.rightShoulder];
  const lh = P[LM.leftHip]; const rh = P[LM.rightHip];
  const shoulderW = ls && rs ? dist(ls, rs) : 0;

  let headPair = null;
  if (ok(le) && ok(re) && dist(le, re) > 0.35 * shoulderW) headPair = [re, le, 'ears'];
  else if (ok(ly) && ok(ry)) headPair = [ry, ly, 'eyes'];
  if (headPair) {
    out.metrics.headTilt = levelAngle(headPair[0], headPair[1]);
    out.points.head = headPair;
  } else out.missing.push('headTilt');

  if (ok(ls) && ok(rs)) {
    out.metrics.shoulderLevel = levelAngle(rs, ls);
    out.points.shoulders = [rs, ls];
  } else out.missing.push('shoulderLevel');

  if (ok(lh, 0.4) && ok(rh, 0.4)) {
    out.metrics.hipLevel = levelAngle(rh, lh);
    out.points.hips = [rh, lh];
  } else out.missing.push('hipLevel');

  // Facing away from the camera puts their left side on the image's left.
  out.facingAway = ok(ls) && ok(rs) && ls.x < rs.x;
  return out;
}

/* ---------- words for results ---------- */

export function describe(key, v) {
  if (v == null) return '';
  const a = Math.abs(v).toFixed(1);
  switch (key) {
    case 'headForward': return v >= 0 ? `Ear ${a}° ahead of the shoulder` : `Ear ${a}° behind the shoulder`;
    case 'trunk': return v >= 0 ? `Shoulders ${a}° ahead of the hips` : `Hips ${a}° ahead of the shoulders`;
    case 'knee': return v >= 0 ? `Knee bent ${a}° forward` : `Knee ${a}° locked back`;
    case 'headTilt': return Math.abs(v) < 0.5 ? 'Level' : `Tilted ${a}° to your ${v > 0 ? 'left' : 'right'}`;
    case 'shoulderLevel': return Math.abs(v) < 0.5 ? 'Level' : `${v > 0 ? 'Right' : 'Left'} shoulder ${a}° higher`;
    case 'hipLevel': return Math.abs(v) < 0.5 ? 'Level' : `${v > 0 ? 'Right' : 'Left'} hip ${a}° higher`;
    case 'cva': return `${a}° (C7 to ear)`;
    default: return `${a}°`;
  }
}

// What each finding means and what helps. Moves are ids in data/routines.js.
export const ADVICE = {
  headForward: {
    title: 'Forward head posture',
    why: 'For every few degrees your head drifts forward, the muscles at the back of your neck work harder to hold it up. Over a long workday that load builds into stiffness, headaches and neck pain.',
    moves: ['chin-tucks', 'thoracic-extension', 'wall-angels'],
    tips: ['Raise your screen so the top line is at or slightly below eye level.', 'Bring the phone up to your eyes instead of your eyes down to the phone.'],
  },
  trunk: {
    title: 'Upper body out of line',
    pos: 'Your shoulders sit ahead of your hips, a slumped or rounded upper-back pattern.',
    neg: 'Your hips sit ahead of your shoulders, a sway-back pattern that leans on your low back.',
    why: 'When the trunk drifts out of the plumb line, the back muscles and joints carry load that the skeleton would otherwise stack and share.',
    moves: ['thoracic-extension', 'doorway-pec-stretch', 'scap-squeeze'],
    movesNeg: ['hip-flexor-stretch', 'sit-to-stand', 'standing-back-extension'],
    tips: ['Stand with weight even on both feet and imagine a string lifting the crown of your head.'],
  },
  knee: {
    title: 'Knee alignment',
    pos: 'Your knees stay slightly bent when standing.',
    neg: 'Your knees lock back when you stand.',
    why: 'Locked-back knees push load into the knee joint and tilt the pelvis; bent knees can mean tight hip flexors or calves.',
    moves: ['sit-to-stand', 'hamstring-reach'],
    tips: ['Stand with soft knees, never locked straight.'],
  },
  headTilt: {
    title: 'Head tilts to one side',
    why: 'A habitual head tilt often comes from an off-centre screen, cradling a phone, or one tight side of the neck.',
    moves: ['upper-trap-stretch', 'chin-tucks'],
    tips: ['Centre your main screen straight ahead.', 'Use a headset or speaker for calls; never wedge the phone between ear and shoulder.'],
  },
  shoulderLevel: {
    title: 'Shoulders uneven',
    why: 'One higher shoulder is common with a far-reaching mouse, a bag always on the same side, or a tight upper trapezius.',
    moves: ['upper-trap-stretch', 'shoulder-rolls', 'scap-squeeze'],
    tips: ['Keep the mouse right beside the keyboard.', 'Switch the shoulder you carry your bag on, or use both straps.'],
  },
  hipLevel: {
    title: 'Hips uneven',
    why: 'Uneven hips can come from standing with your weight on one leg, a leg-length difference, or tightness on one side.',
    moves: ['side-bend', 'sit-to-stand', 'hip-flexor-stretch'],
    tips: ['Stand with weight on both feet; notice if you always lean on the same hip.', 'If this comes with back or hip pain, ask a physio to check it.'],
  },
};

/* ---------- whole scan ---------- */

export function scoreScan(metrics) {
  let w = 0; let sum = 0;
  Object.entries(metrics).forEach(([k, v]) => {
    const sc = metricScore(k, v);
    if (sc == null) return;
    sum += sc * NORMS[k].weight;
    w += NORMS[k].weight;
  });
  return w ? Math.round(sum / w) : null;
}

export function findings(metrics) {
  const list = [];
  Object.entries(metrics).forEach(([k, v]) => {
    if (k === 'cva' || v == null) return;
    const band = bandOf(k, v);
    if (!band || band.tone === 'good') return;
    const a = ADVICE[k];
    const neg = v < 0 && a.movesNeg;
    list.push({
      key: k,
      value: v,
      band,
      title: a.title,
      detail: k === 'trunk' || k === 'knee' ? (v >= 0 ? a.pos : a.neg) : describe(k, v),
      why: a.why,
      moves: neg ? a.movesNeg : a.moves,
      tips: a.tips,
      priority: (metricScore(k, v) == null ? 0 : 100 - metricScore(k, v)) * NORMS[k].weight,
    });
  });
  return list.sort((p, q) => q.priority - p.priority);
}

export const scoreTone = (sc) => (sc == null ? 'none' : sc >= 85 ? 'good' : sc >= 65 ? 'mild' : sc >= 45 ? 'moderate' : 'marked');
export const scoreLabel = (sc) => (sc == null ? 'Not scanned' : sc >= 85 ? 'Well aligned' : sc >= 65 ? 'Early strain signs' : sc >= 45 ? 'Clear strain pattern' : 'High strain pattern');

/* ---------- live monitoring (Posture Guard) ---------- */

// Measures from a webcam facing you at your desk.
//   neck: how high your nose sits above the shoulder line, per shoulder width
//         (drops when you slump or poke your head forward and down)
//   head: how wide your head looks, per shoulder width
//         (grows when your head moves towards the screen)
export function liveSample(P) {
  const ls = P[LM.leftShoulder]; const rs = P[LM.rightShoulder]; const nose = P[LM.nose];
  const le = P[LM.leftEar]; const re = P[LM.rightEar]; const ly = P[LM.leftEye]; const ry = P[LM.rightEye];
  if (!ok(ls, 0.4) || !ok(rs, 0.4) || !ok(nose, 0.4)) return null;
  const sw = dist(ls, rs);
  if (sw < 20) return null;
  const ms = mid(ls, rs);
  const headW = ok(le, 0.3) && ok(re, 0.3) ? dist(le, re) : ok(ly, 0.3) && ok(ry, 0.3) ? dist(ly, ry) * 2.4 : null;
  return {
    neck: (ms.y - nose.y) / sw,
    head: headW ? headW / sw : null,
    tilt: levelAngle(rs, ls),
    sw,
  };
}

export const SENSITIVITY = { relaxed: 0.2, balanced: 0.13, strict: 0.08 };

// Compares a sample with the calibrated baseline. 100 = as good as baseline.
export function liveScore(sample, base, sens = 0.13) {
  if (!sample || !base) return null;
  const drop = (base.neck - sample.neck) / base.neck; // + when the head sinks
  const closer = sample.head && base.head ? (sample.head - base.head) / base.head : 0; // + when the head comes forward
  const worst = Math.max(drop, closer * 0.9, 0);
  const score = Math.round(clamp(100 - (worst / sens) * 50, 0, 100));
  return { score, drop, closer, slouch: worst > sens };
}
