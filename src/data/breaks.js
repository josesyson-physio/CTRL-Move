// Guided desk breaks (design and wording by Astra, MotionPlus Physio edition).
// Each break opens as a sheet with a landscape postcard, an optional
// discomfort rating before and after, voice and a countdown.
// `slot` says which Move Plan item a finished break counts towards.
// `guide` links to the matching guide in the self-care library.

export const BREAKS = [
  {
    id: 'eyes', guide: 'eyes', slot: 'eyes', title: 'Rest your eyes', label: 'Eyes', seconds: 20,
    intro: 'A moment away from the screen.',
    cue: 'Look at something about six metres away. Let your eyes rest there and blink naturally.',
    tip: 'Let the sound tell you when to look back.',
  },
  {
    id: 'shoulders', guide: 'shoulders', slot: 'micro', title: 'Ease your shoulders', label: 'Shoulders', seconds: 30,
    intro: 'A seated pause between calls.',
    cue: 'Sit on a stable chair without wheels, feet supported. Gently draw your shoulders back and down, then relax. Breathe normally and repeat at your own pace.',
    tip: 'Keep the movement small and comfortable.',
  },
  {
    id: 'walk', guide: 'walk', slot: 'micro', title: 'Step away', label: 'Walk', seconds: 120,
    intro: 'A short walk between tasks.',
    cue: 'Put the screen aside. If walking is comfortable and safe, take an easy walk on a clear, level path.',
    tip: 'Stay seated if walking feels unsafe.',
  },
  {
    id: 'seated', guide: 'ankles', slot: 'micro', title: 'Seated reset', label: 'Seated', seconds: 60,
    intro: 'Change position without standing.',
    cue: 'Sit supported on a stable chair without wheels. Slowly straighten one leg, point your toes away and then towards you. Lower it and change sides at your own pace.',
    tip: 'Use a comfortable range. No need to stretch far.',
  },
  {
    id: 'turn', guide: 'turn', slot: 'micro', title: 'Upper-back turn', label: 'Back', seconds: 30,
    intro: 'A small turn between tasks.',
    cue: 'On a stable chair without wheels, keep both feet supported. Fold your arms and gently turn your chest a little each way. Keep your hips still.',
    tip: 'Do not pull on the chair or push into pain.',
  },
  {
    id: 'march', guide: 'march', slot: 'micro', title: 'Seated marching', label: 'Hips', seconds: 30,
    intro: 'A change of pace in your chair.',
    cue: 'On a stable non-rolling chair, hold the sides. Lift one knee a little, lower your foot slowly and change sides. Keep your balance.',
    tip: 'Skip if your hips hurt or sitting feels unstable.',
  },
  {
    id: 'look', guide: 'neck', slot: 'micro', title: 'Look left and right', label: 'Neck', seconds: 30,
    intro: 'A small change of view.',
    cue: 'Sit supported, look forward and relax your shoulders. Turn your head slightly left, return, then right. Move gently without using your hands.',
    tip: 'Skip with injury, new headache, dizziness or arm symptoms.',
  },
  {
    id: 'breathe', guide: 'quiet', slot: 'micro', title: 'Quiet breathing', label: 'Relax', seconds: 300,
    intro: 'Space between work and the next call.',
    cue: 'Settle into a supported position. Breathe in gently through your nose if comfortable, then out softly. No holding or forcing.',
    tip: 'Stop if lightheaded. Seek medical help for new breathlessness.',
  },
];

export const breakById = (id) => BREAKS.find((b) => b.id === id);

// 0:20 style clock and "20 sec" / "2 min" labels.
export const clock = (sec) => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
export const breakLength = (sec) => (sec < 60 ? `${sec} sec` : `${sec / 60} min`);

// A finished break pauses movement as a precaution when discomfort is 7/10 or
// more, or higher than before. This is a design precaution, not a clinical threshold.
export const PAUSE_AT = 7;

// What the research says about breaks, shown on the Science page.
export const BREAK_EVIDENCE = [
  {
    title: 'Short breaks and fatigue',
    text: 'A 2022 review of micro-breaks found small improvements in energy and fatigue. The overall effect on work performance was not significant.',
    cite: 'Albulescu et al. · PLOS ONE · 2022', url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0272460',
  },
  {
    title: 'Choosing an interval',
    text: 'No break schedule has been proven to prevent muscle or joint pain in healthy workers. The focus timer is a reminder you set to fit your work.',
    cite: 'Luger et al. · Cochrane review · October 2025', url: 'https://www.cochrane.org/evidence/CD012886_work-break-schedules-preventing-musculoskeletal-symptoms-and-disorders-healthy-workers',
  },
  {
    title: 'Let your eyes refocus',
    text: 'The 20-20-20 reminder suggests looking about 20 feet (6 metres) away for 20 seconds every 20 minutes.',
    cite: 'National Eye Institute', url: 'https://www.nei.nih.gov/sites/default/files/hvm/NEI_Healthy-Vision_booklet_WEB_508.pdf#page=25',
  },
  {
    title: 'Moving while seated',
    text: 'Use a stable chair and move gently within your own comfortable range. The prompts here are adapted for short breaks.',
    cite: 'NHS · Sitting exercises', url: 'https://www.nhs.uk/live-well/exercise/sitting-exercises/',
  },
  {
    title: 'Change tasks or move',
    text: 'Short, frequent changes of activity fit into ordinary desk work. Adapt them to your mobility and work demands.',
    cite: 'HSE · Working with screens', url: 'https://www.hse.gov.uk/msd/dse/work-routine.htm',
  },
  {
    title: 'Screen placement',
    text: 'Centre your main screen and choose a distance that lets you read without leaning forward.',
    cite: 'OSHA · Monitors', url: 'https://www.osha.gov/etools/computer-workstations/components/monitors',
  },
  {
    title: 'When back pain needs urgent care',
    text: 'Back pain with symptoms in both legs, altered feeling around the groin, or new bladder or bowel changes needs emergency care.',
    cite: 'NHS · Back pain', url: 'https://www.nhs.uk/conditions/back-pain/',
  },
];
