// Your Move Plan: a daily prescription built from your own results.
//
// Inputs: the latest AI Posture Scan, Body Check-in, Desk Audit and work
// profile. Doses come from trials in data/science.js:
//   strength   2 minutes of band raises a day (Andersen 2011)
//   micro      active breaks through the day (Waongenngarm 2021)
//   eyes       20-20-20 eye breaks (Talens-Estarelles 2023)
//   stand      build up to 2 hours of standing / light activity (Buckley 2015)
//   weekly     150 minutes of moderate activity (WHO 2020)

import { REGIONS, redFlagLevel } from '../data/checkin.js';
import { deskScore } from '../data/desk.js';
import { MOVES } from '../data/routines.js';
import { findings } from './posture.js';
import { dayKey } from './score.js';

const DAY = 86400000;
export const latest = (arr) => (arr && arr.length ? arr[arr.length - 1] : null);
// Scans of other people (camp / clinic mode) never feed your own plan.
export const selfScans = (s) => (s.aiScans || []).filter((x) => !x.subject);

export const FOCUS = {
  neck: { name: 'Neck', moves: ['chin-tucks', 'upper-trap-stretch'] },
  shoulders: { name: 'Shoulders', moves: ['scap-squeeze', 'doorway-pec-stretch', 'shoulder-rolls'] },
  upperBack: { name: 'Upper back', moves: ['thoracic-extension', 'wall-angels', 'spinal-twist'] },
  lowBack: { name: 'Lower back', moves: ['standing-back-extension', 'hip-flexor-stretch', 'side-bend'] },
  wrists: { name: 'Wrists and arms', moves: ['wrist-flexor', 'shoulder-rolls'] },
  legs: { name: 'Hips and legs', moves: ['sit-to-stand', 'hip-flexor-stretch', 'hamstring-reach'] },
};

const REGION_FOCUS = {
  neck: 'neck', shoulders: 'shoulders', upperBack: 'upperBack', elbows: 'wrists', wrists: 'wrists',
  lowBack: 'lowBack', hips: 'legs', knees: 'legs', ankles: 'legs',
};
const TONE_POINTS = { mild: 2, moderate: 3, marked: 4 };
const DESK_FOCUS = {
  head: 'neck', height: 'neck', laptop: 'neck', phone: 'neck', calls: 'neck', distance: 'neck',
  elbows: 'shoulders', armrests: 'shoulders', mouse: 'shoulders', reach: 'shoulders',
  lumbar: 'lowBack', feet: 'lowBack', seatEdge: 'legs', twist: 'upperBack',
  wrists: 'wrists', slope: 'wrists',
};

// Which areas need the most attention, and why.
export function focusAreas(s) {
  const pts = {};
  const why = {};
  const add = (k, n, reason) => {
    pts[k] = (pts[k] || 0) + n;
    (why[k] = why[k] || []).includes(reason) || why[k].push(reason);
  };

  const scan = latest(selfScans(s));
  if (scan) {
    findings(scan.metrics || {}).forEach((f) => {
      const n = TONE_POINTS[f.band.tone] || 1;
      const r = `Scan: ${f.title.toLowerCase()}`;
      if (f.key === 'headForward' || f.key === 'headTilt') add('neck', n, r);
      if (f.key === 'shoulderLevel') add('shoulders', n, r);
      if (f.key === 'trunk') { if (f.value >= 0) { add('upperBack', n, r); add('shoulders', 1, r); } else add('lowBack', n, r); }
      if (f.key === 'knee') add('legs', n, r);
      if (f.key === 'hipLevel') { add('lowBack', n - 1, r); add('legs', 1, r); }
    });
  }

  const chk = latest(s.checkins);
  if (chk) {
    REGIONS.forEach((r) => {
      const a = chk.regions && chk.regions[r.id];
      if (!a) return;
      const f = REGION_FOCUS[r.id];
      if (a.d7) add(f, 2 + Math.round((a.sev || 0) / 3), `${r.name}: trouble this week`);
      if (a.y12) add(f, 1, `${r.name}: trouble this year`);
      if (a.limit) add(f, 2, `${r.name}: stopped normal activities`);
    });
  }

  const desk = s.desk && s.desk.answers;
  if (desk) {
    Object.entries(DESK_FOCUS).forEach(([item, f]) => { if (desk[item] === false) add(f, 1, 'Desk setup'); });
  }

  const w = s.work || {};
  if (w.deskHours === '8-10' || w.deskHours === '10+') { add('lowBack', 1, 'Long desk days'); add('legs', 1, 'Long desk days'); }

  const list = Object.entries(pts).filter(([, n]) => n > 0)
    .map(([id, n]) => ({ id, name: FOCUS[id].name, points: n, reasons: why[id] }))
    .sort((a, b) => b.points - a.points);
  return list;
}

const DEFAULT_FOCUS = [
  { id: 'neck', name: 'Neck', points: 0, reasons: ['The most common desk-worker strain area'] },
  { id: 'upperBack', name: 'Upper back', points: 0, reasons: ['Long sitting stiffens the upper back'] },
  { id: 'lowBack', name: 'Lower back', points: 0, reasons: ['Sitting loads the lower back'] },
];

const uniq = (xs) => [...new Set(xs)].filter((m) => MOVES[m]);
const pickRotating = (pool, n, seed) => {
  const out = [];
  for (let i = 0; i < pool.length && out.length < n; i++) out.push(pool[(seed + i) % pool.length]);
  return uniq(out);
};

export function weekOf(s, now = Date.now()) {
  const start = s.plan && s.plan.startedAt;
  if (!start) return 1;
  return Math.max(1, Math.floor((now - start) / (7 * DAY)) + 1);
}

export function buildPlan(s, now = Date.now()) {
  const flag = redFlagLevel(s.redFlags && s.redFlags.answers);
  const flagPaused = (flag === 'emergency' || flag === 'soon') && !(s.redFlags && s.redFlags.cleared);
  // Movement also pauses after a discomfort rating of 7/10 or more, or one that got worse after a break.
  const paused = flagPaused || !!s.discomfortPause;
  const pauseReason = flagPaused ? 'flag' : s.discomfortPause ? 'discomfort' : null;
  const scan = latest(selfScans(s));
  const chk = latest(s.checkins);
  const w = s.work || {};
  const found = focusAreas(s);
  const focus = (found.length ? found : DEFAULT_FOCUS).slice(0, 3);
  const week = weekOf(s, now);
  const stage = Math.min(week, 4);
  const seed = Math.floor(now / DAY);

  const due = [];
  if (!s.redFlags) due.push({ id: 'safety', title: 'Safety check', sub: '11 quick questions before you start', to: '/checkin' });
  if (!scan) due.push({ id: 'scan', title: 'AI Posture Scan', sub: 'Measure your posture with the camera', to: '/ai-scan' });
  else if (now - scan.at > 14 * DAY) due.push({ id: 'scan', title: 'Rescan your posture', sub: 'Every 2 weeks shows your progress', to: '/ai-scan' });
  if (!chk) due.push({ id: 'checkin', title: 'Body Check-in', sub: 'Where you feel strain, 2 minutes', to: '/checkin' });
  else if (now - chk.at > 7 * DAY) due.push({ id: 'checkin', title: 'Weekly check-in', sub: 'How did your body feel this week?', to: '/checkin?weekly=1' });
  if (!s.desk) due.push({ id: 'desk', title: 'Desk Audit', sub: '19 points, adapted from OSHA', to: '/desk' });

  if (paused) {
    return { paused: true, pauseReason, flag, focus, week, stage, slots: [], weekly: [], due, scan, chk };
  }

  // Posture session: what the scan found, else the top focus areas.
  const scanMoves = scan ? findings(scan.metrics || {}).slice(0, 2).flatMap((f) => f.moves) : [];
  const focusMoves = focus.flatMap((f) => FOCUS[f.id].moves);
  const postureMoves = uniq([...scanMoves, ...focusMoves]).slice(0, stage >= 3 ? 4 : 3);

  // Micro-breaks rotate short moves from the focus areas each day.
  const shortPool = uniq(focusMoves.concat(['sit-to-stand', 'shoulder-rolls'])).filter((m) => MOVES[m].sec <= 60);
  const microMoves = pickRotating(shortPool, 2, seed);
  const deskLong = w.deskHours && !['lt4'].includes(w.deskHours);
  const microTarget = !w.deskHours || deskLong ? [3, 4, 5, 5][stage - 1] : 2;

  const slots = [
    {
      id: 'strength', kind: 'session', title: '2-minute strength', when: 'Any time today',
      moves: stage >= 3 ? ['band-lateral-raise', 'scap-squeeze'] : ['band-lateral-raise'], target: 1, xp: 15,
      why: 'As little as 2 minutes a day of band raises cut neck and shoulder pain in office workers over 10 weeks.', source: 'andersen2011',
      note: w.band === 'no' ? 'No band yet? Use two full water bottles.' : null,
    },
    {
      id: 'posture', kind: 'session', title: 'Posture correction', when: scan ? 'Targets your scan' : 'Targets your focus areas',
      moves: postureMoves, target: 1, xp: 15,
      why: 'Specific corrective exercise improves forward head posture.', source: 'sheikhhoseini2018',
    },
    {
      id: 'micro', kind: 'count', title: 'Micro-breaks', when: 'Every 30–45 minutes of sitting',
      moves: microMoves, target: microTarget, xp: 5,
      why: 'Active breaks cut new neck pain from 44% to 17% over 6 months.', source: 'waongenngarm2021',
    },
    {
      id: 'eyes', kind: 'count', title: 'Eye breaks', when: 'Every 20 minutes: look 6 m away for 20 s',
      moves: ['eye-reset'], target: deskLong || !w.deskHours ? 3 : 2, xp: 3,
      why: '20-20-20 reminders reduced digital eye strain and dry eye symptoms.', source: 'talens2023',
    },
    {
      id: 'stand', kind: 'minutes', title: w.standDesk === 'no' ? 'Stand or walk' : 'Stand and move', when: 'Calls, reading, short walks',
      target: [30, 60, 90, 120][stage - 1], step: 15, xp: 5,
      why: 'Desk workers should build up to 2 hours a day of standing and light activity, then 4.', source: 'buckley2015',
    },
  ].filter((x) => x.kind !== 'session' || x.moves.length);

  const wk = weekKey(now);
  const doneDays = Object.entries((s.plan && s.plan.done) || {}).filter(([d, v]) => d >= wk && v.strength);
  const weekly = [
    { id: 'activity', title: 'Moderate activity', unit: 'min', value: (s.plan && s.plan.activity && s.plan.activity[wk]) || 0, target: 150, source: 'who2020', why: 'WHO: 150–300 minutes a week, plus strength on 2 or more days.' },
    { id: 'strengthDays', title: 'Strength days', unit: 'days', value: doneDays.length, target: 5, source: 'andersen2011', why: 'The trial dose: 2 minutes, 5 days a week.' },
  ];

  return { paused: false, pauseReason: null, flag, focus, week, stage, slots, weekly, due, scan, chk };
}

// Monday of this week as a day key.
export function weekKey(now = Date.now()) {
  const d = new Date(now);
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow);
  return dayKey(d);
}

// True when every slot in today's plan has reached its target.
export function allDoneFor(plan) {
  return (today) => plan.slots.every((x) => (today[x.id] || 0) >= x.target);
}

export function slotProgress(slot, doneToday) {
  const v = (doneToday && doneToday[slot.id]) || 0;
  return { value: v, pct: Math.min(1, v / slot.target), complete: v >= slot.target };
}

export function dayProgress(plan, s, date = dayKey()) {
  if (!plan || plan.paused || !plan.slots.length) return { pct: 0, complete: 0, total: 0 };
  const today = (s.plan && s.plan.done && s.plan.done[date]) || {};
  const parts = plan.slots.map((x) => slotProgress(x, today));
  return {
    pct: parts.reduce((a, p) => a + p.pct, 0) / parts.length,
    complete: parts.filter((p) => p.complete).length,
    total: parts.length,
  };
}

// Adherence for the last n days (0–1 each), oldest first.
export function adherence(s, n = 14, now = Date.now()) {
  const plan = buildPlan(s, now);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = dayKey(new Date(now - i * DAY));
    out.push({ date: d, pct: dayProgress(plan, s, d).pct });
  }
  return out;
}

export const checkinSummary = (chk) => {
  if (!chk) return null;
  const week = REGIONS.filter((r) => chk.regions && chk.regions[r.id] && chk.regions[r.id].d7);
  const maxSev = week.reduce((m, r) => Math.max(m, chk.regions[r.id].sev || 0), 0);
  return { week, maxSev };
};

export { deskScore };
