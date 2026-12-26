// Body Check-in: a safety screen, the Nordic regions and your work profile.
//
// Regions follow the Standardised Nordic Questionnaire (Kuorinka et al. 1987):
// trouble in the last 12 months, whether it stopped normal activities, and
// trouble in the last 7 days. A 0–10 severity is added for the last 7 days
// (Nordic-style, Descatha et al. 2007).

export const REGIONS = [
  { id: 'neck', name: 'Neck', area: 'neck' },
  { id: 'shoulders', name: 'Shoulders', area: 'shoulders' },
  { id: 'upperBack', name: 'Upper back', area: 'back' },
  { id: 'elbows', name: 'Elbows', area: 'wrists' },
  { id: 'wrists', name: 'Wrists and hands', area: 'wrists' },
  { id: 'lowBack', name: 'Lower back', area: 'back' },
  { id: 'hips', name: 'Hips and thighs', area: 'legs' },
  { id: 'knees', name: 'Knees', area: 'legs' },
  { id: 'ankles', name: 'Ankles and feet', area: 'legs' },
];

// Where each region sits on the back-view body map (200×400 drawing).
export const REGION_SPOTS = {
  neck: [100, 66], shoulders: [100, 92], upperBack: [100, 128], elbows: [100, 168],
  wrists: [100, 214], lowBack: [100, 190], hips: [100, 236], knees: [100, 300], ankles: [100, 372],
};

// Safety screen. Adapted from the IFOMPT red-flag framework (Finucane et al.
// 2020) and the IFOMPT Cervical Framework (Rushton et al. 2023).
export const RED_FLAGS = [
  { id: 'sudden', level: 'emergency', text: 'Sudden one-sided weakness, facial droop, trouble speaking, sudden loss of vision or severe difficulty breathing' },
  { id: 'bilateral', level: 'emergency', text: 'Back pain with pain, tingling, numbness or weakness in both legs' },
  { id: 'bladder', level: 'emergency', text: 'New trouble controlling your bladder or bowels, or numbness around your groin, buttocks or inner thighs' },
  { id: 'vascular', level: 'emergency', text: 'Neck pain with dizziness, double vision, trouble speaking or swallowing, a numb face, or a sudden headache unlike any before' },
  { id: 'chest', level: 'emergency', text: 'Chest pain, or pain that comes with shortness of breath or sweating' },
  { id: 'weakness', level: 'soon', text: 'Numbness, pins and needles or weakness in your arms or legs that is spreading or getting worse' },
  { id: 'myelopathy', level: 'soon', text: 'Clumsy hands, dropping things, or feeling unsteady when you walk' },
  { id: 'trauma', level: 'soon', text: 'Pain that started after a fall, accident or injury' },
  { id: 'unwell', level: 'soon', text: 'Unexplained weight loss, fever, night sweats or feeling generally unwell with your pain' },
  { id: 'night', level: 'soon', text: 'Constant pain that is worse at night and not eased by rest or changing position' },
  { id: 'cancer', level: 'soon', text: 'A past history of cancer' },
];

export function redFlagLevel(answers) {
  if (!answers) return null;
  const yes = RED_FLAGS.filter((f) => answers[f.id]);
  if (yes.some((f) => f.level === 'emergency')) return 'emergency';
  if (yes.length) return 'soon';
  return 'clear';
}

// Work profile: feeds the plan and the strain-risk estimate.
export const WORK_QUESTIONS = [
  { id: 'deskHours', q: 'Hours a day at a desk or screen', options: [['lt4', 'Under 4'], ['4-6', '4–6'], ['6-8', '6–8'], ['8-10', '8–10'], ['10+', '10+']] },
  { id: 'setup', q: 'Your main setup', options: [['laptop', 'Laptop only'], ['laptop-screen', 'Laptop + screen'], ['desktop', 'Desktop'], ['phone', 'Mostly phone']] },
  { id: 'breaks', q: 'How often you get up from your seat', options: [['rarely', 'Rarely'], ['2h', 'Every 2 hours'], ['1h', 'Every hour'], ['30m', 'Every 30–45 min']] },
  { id: 'activity', q: 'Moderate activity a week (brisk walking, sport, gym)', options: [['0', 'None'], ['lt60', 'Under 1 hour'], ['60-149', '1–2.5 hours'], ['150+', '2.5 hours +']] },
  { id: 'standDesk', q: 'Can you work standing?', options: [['yes', 'Yes'], ['no', 'No']] },
  { id: 'band', q: 'Do you have a resistance band?', options: [['yes', 'Yes'], ['no', 'Not yet']] },
];

// Risk points per answer (higher = more strain risk).
export const WORK_RISK = {
  deskHours: { lt4: 1, '4-6': 3, '6-8': 6, '8-10': 8, '10+': 10 },
  breaks: { rarely: 8, '2h': 5, '1h': 2, '30m': 0 },
  activity: { 0: 7, lt60: 5, '60-149': 2, '150+': 0 },
};
