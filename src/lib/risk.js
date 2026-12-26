// Strain risk: a transparent screening estimate, not a diagnosis.
// It adds up four parts you can see and change: posture, symptoms, desk
// setup and work habits. Missing parts are left out, not guessed.

import { REGIONS, WORK_RISK } from '../data/checkin.js';
import { deskScore } from '../data/desk.js';
import { latest, selfScans } from './plan.js';

export function strainRisk(s) {
  const parts = [];
  const scan = latest(selfScans(s));
  if (scan && scan.score != null) {
    parts.push({ id: 'posture', label: 'Posture', max: 30, points: Math.round((100 - scan.score) * 0.3), detail: `Scan score ${scan.score}/100` });
  }
  const chk = latest(s.checkins);
  if (chk && chk.regions) {
    const regs = REGIONS.map((r) => chk.regions[r.id]).filter(Boolean);
    const week = regs.filter((a) => a.d7);
    const limit = regs.filter((a) => a.limit);
    const sev = week.reduce((m, a) => Math.max(m, a.sev || 0), 0);
    const pts = Math.min(30, week.length * 5 + Math.round(sev * 1.2) + limit.length * 3);
    parts.push({ id: 'symptoms', label: 'Symptoms', max: 30, points: pts, detail: week.length ? `${week.length} area${week.length === 1 ? '' : 's'} this week, worst ${sev}/10` : 'No trouble this week' });
  }
  const ds = s.desk ? deskScore(s.desk.answers) : null;
  if (ds != null) parts.push({ id: 'desk', label: 'Desk setup', max: 15, points: Math.round((100 - ds) * 0.15), detail: `Desk audit ${ds}%` });
  const w = s.work;
  if (w && (w.deskHours || w.breaks || w.activity)) {
    const pts = (WORK_RISK.deskHours[w.deskHours] || 0) + (WORK_RISK.breaks[w.breaks] || 0) + (WORK_RISK.activity[w.activity] || 0);
    const bits = [];
    if (WORK_RISK.deskHours[w.deskHours] >= 6) bits.push('long desk days');
    if (WORK_RISK.breaks[w.breaks] >= 5) bits.push('few breaks');
    if (WORK_RISK.activity[w.activity] >= 5) bits.push('low activity');
    parts.push({ id: 'habits', label: 'Work habits', max: 25, points: pts, detail: bits.length ? bits.join(', ') : 'Good habits' });
  }
  if (!parts.length) return null;
  const max = parts.reduce((a, p) => a + p.max, 0);
  const pts = parts.reduce((a, p) => a + p.points, 0);
  const score = Math.round((pts / max) * 100);
  const level = score < 30 ? 'Low' : score < 60 ? 'Moderate' : 'High';
  const tone = score < 30 ? 'good' : score < 60 ? 'mild' : 'marked';
  return { score, level, tone, parts: parts.sort((a, b) => b.points / b.max - a.points / a.max), complete: parts.length === 4 };
}
