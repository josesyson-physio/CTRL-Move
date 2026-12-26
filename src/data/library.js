// Self-care library: 24 short guides in four groups (written by Astra for
// MotionPlus Physio from the public sources below). Each guide has why it
// helps, three steps, its limits and its sources. Guides in the Move group
// open a guided break (data/breaks.js).

export const REFS = {
  clot: ['NHS · Deep vein thrombosis', 'https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/'],
  eyes: ['National Eye Institute · Eye breaks, p. 25', 'https://www.nei.nih.gov/sites/default/files/hvm/NEI_Healthy-Vision_booklet_WEB_508.pdf#page=25'],
  vision: ['NHS · Vision changes', 'https://www.nhs.uk/conditions/vision-loss/'],
  sitting: ['NHS · Sitting exercises (2024)', 'https://www.nhs.uk/live-well/exercise/sitting-exercises/'],
  walk: ['NHS · Walking for health', 'https://www.nhs.uk/live-well/exercise/walking-for-health/'],
  breathing: ['NHS · Breathing exercises for stress (2026)', 'https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/'],
  position: ['OSHA · Computer workstation positions', 'https://www.osha.gov/etools/computer-workstations/positions'],
  mouse: ['OSHA · Pointer and mouse', 'https://www.osha.gov/etools/computer-workstations/components/pointer-mouse'],
  keys: ['OSHA · Keyboards', 'https://www.osha.gov/etools/computer-workstations/components/keyboards'],
  monitor: ['OSHA · Monitors', 'https://www.osha.gov/etools/computer-workstations/components/monitors'],
  setup: ['HSE · Workstation and laptop setup', 'https://www.hse.gov.uk/msd/dse/good-posture.htm'],
  work: ['HSE · Breaks and changes of activity', 'https://www.hse.gov.uk/msd/dse/work-routine.htm'],
  who: ['Bull et al. · WHO movement guidelines (2020)', 'https://pubmed.ncbi.nlm.nih.gov/33239350/'],
  pain: ['Raja et al. · IASP pain definition (2020)', 'https://pubmed.ncbi.nlm.nih.gov/32694387/'],
  ebm: ['Sackett et al. · Evidence based medicine (1996)', 'https://pubmed.ncbi.nlm.nih.gov/8555924/'],
  fatigue: ['Albulescu et al. · Micro-breaks review (2022)', 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0272460'],
  review: ['Luger et al. · Cochrane work-break review (2025)', 'https://www.cochrane.org/evidence/CD012886_work-break-schedules-preventing-musculoskeletal-symptoms-and-disorders-healthy-workers'],
  neck: ['NHS · Neck pain', 'https://www.nhs.uk/symptoms/neck-pain-and-stiff-neck/'],
  back: ['NHS · Back pain', 'https://www.nhs.uk/conditions/back-pain/'],
  arm: ['NHS · Elbow and arm pain', 'https://www.nhs.uk/symptoms/elbow-and-arm-pain/'],
  hands: ['NHS · Carpal tunnel symptoms', 'https://www.nhs.uk/conditions/carpal-tunnel-syndrome/'],
  shoulder: ['NHS · Shoulder pain', 'https://www.nhs.uk/symptoms/shoulder-pain/'],
  chest: ['NHS · Chest pain', 'https://www.nhs.uk/symptoms/chest-pain/'],
  stroke: ['NHS · Stroke symptoms', 'https://www.nhs.uk/conditions/stroke/symptoms/'],
  breath: ['NHS · Breathlessness', 'https://www.nhs.uk/symptoms/shortness-of-breath/'],
};

// Learn Anywhere (Dr. Syson Jose's free physiotherapy handbook) topics for background
// study, pinned to one source revision so line links stay stable.
export const LEARN_ANYWHERE = {
  commit: 'bc02dd80c792e53ef322ce27c1a9838520c44a59',
  base: 'https://github.com/josesyson-physio/learn-anywhere/blob/bc02dd80c792e53ef322ce27c1a9838520c44a59/',
  topics: {
    'bk-elbow-joints': ['bpt-biomech-b', 83],
    'bk-foot-movements': ['bpt-biomech-b', 474],
    'bk-gait-phases-parameters': ['bpt-biomech-b', 578],
    'bk-hip-joint-structure': ['bpt-biomech-b', 265],
    'bk-postural-analysis': ['bpt-biomech-b', 552],
    'bk-posture-line-of-gravity': ['bpt-biomech-b', 526],
    'bk-precision-handling': ['bpt-biomech-b', 239],
    'bk-shoulder-elevation-depression': ['bpt-biomech-b', 57],
    'bk-wrist-joints': ['bpt-biomech-b', 135],
    'carpal-tunnel': ['msk', 56],
    'cervical-radiculopathy': ['msk', 82],
    'cn-health-care-delivery': ['bpt-commneuro', 178],
    'cn-levels-prevention': ['bpt-commneuro', 92],
    'cn-occupational-hazards': ['bpt-commneuro', 345],
    'e1-active-movements': ['bpt-exth1', 1064],
    'e1-anatomical-movements-rom': ['bpt-exth1', 357],
    'e1-derived-sitting': ['bpt-exth1', 923],
    'e1-fundamental-positions': ['bpt-exth1', 784],
    'e1-general-relaxation-jacobson': ['bpt-exth1', 1221],
    fitt: ['principles', 227],
    'levels-evidence': ['principles', 276],
    'lumbar-disc': ['msk', 108],
    'pain-science': ['principles', 202],
  },
};
export const topicUrl = (topic) => {
  const t = LEARN_ANYWHERE.topics[topic];
  return t ? `${LEARN_ANYWHERE.base}library/${t[0]}.js#L${t[1]}` : null;
};

export const GROUPS = { Move: 'playCircle', Desk: 'scan', Understand: 'feed', 'Get help': 'shield' };
export const GROUP_TABS = ['All', ...Object.keys(GROUPS), 'Saved'];

const g = (id, group, title, topic, refs, why, steps, limit, brk = null) => ({
  id, group, title, topic, refs: refs.split(' '), why, steps: steps.split('|'), limit, brk,
});

export const GUIDES = [
  g('eyes', 'Move', 'Rest your eyes', 'cn-occupational-hazards', 'eyes vision',
    'A distant view gives your eyes a change from close work.',
    'Choose an object about six metres away.|Let your gaze settle there for 20 seconds. Blink normally.|Return to the screen and enlarge text if you have to lean in.',
    'Get urgent eye care for new vision changes. Sudden vision loss or severe eye pain needs emergency care.', 'eyes'),
  g('shoulders', 'Move', 'Ease your shoulders', 'bk-shoulder-elevation-depression', 'sitting shoulder',
    'Release the effort of holding your arms over a keyboard.',
    'Use a stable chair without wheels. Support both feet.|Rest your hands. Gently draw your shoulders slightly back and down.|Let them relax fully. Keep breathing and avoid squeezing hard.',
    'Skip this after an injury or if moving the shoulder hurts. Seek urgent advice if you suddenly cannot move your arm.', 'shoulders'),
  g('walk', 'Move', 'Step away', 'bk-gait-phases-parameters', 'walk who',
    'A familiar, easy walk can interrupt a long stretch of sitting.',
    'Choose a clear, level path and put the phone away.|Use your usual walking aid if needed. Walk at a comfortable pace.|Return before you tire. A seated break is an alternative.',
    'Skip walking if unsteady or under activity restrictions. Stop for dizziness, pain or unusual breathlessness.', 'walk'),
  g('ankles', 'Move', 'Seated ankle movement', 'bk-foot-movements', 'sitting clot',
    'You can move at the ankles while staying seated.',
    'Choose a stable, non-rolling chair and hold the sides.|Lift one foot a little. Gently point the toes away, then bring them toward you.|Lower the foot with control. Switch sides when comfortable.',
    'Skip a painful, newly swollen or recently injured leg. Seek urgent medical advice for a new painful, swollen leg.', 'seated'),
  g('turn', 'Move', 'Gentle upper-back turn', 'e1-active-movements', 'sitting back',
    'A small change in trunk position can break up time facing one screen.',
    'Sit securely with feet flat on a non-rolling chair.|Fold your arms loosely. Keep the hips still and turn the chest a little to one side.|Return to the centre before trying the other direction. Do not pull on the chair.',
    'Avoid if twisting is restricted or painful. Stop for spreading pain, tingling or weakness.', 'turn'),
  g('march', 'Move', 'Seated marching', 'bk-hip-joint-structure', 'sitting',
    'Alternate lifting your feet while the chair supports your weight.',
    'Use a firm chair without wheels. Hold the seat at both sides.|Keep one foot supported and raise the other knee a little.|Place the foot down slowly. Alternate sides without leaning back.',
    'Skip if your hip is painful, you have movement precautions or the chair feels unstable.', 'march'),
  g('neck', 'Move', 'Look left and right', 'e1-anatomical-movements-rom', 'sitting neck',
    'Use your own muscles for a small, comfortable turn.',
    'Sit supported and face forward. Let your shoulders rest.|Slowly look a little to the left. Return to centre.|Try the other direction. Keep the movement easy and hands off the head.',
    'Skip if you have neck injury, dizziness, a new headache or arm symptoms. Stop immediately if any appear.', 'look'),
  g('quiet', 'Move', 'Quiet breathing', 'e1-general-relaxation-jacobson', 'breathing breath',
    'A quiet pause between tasks gives you time to settle.',
    'Settle in a supported position and loosen tight clothing.|Let air enter gently through your nose if comfortable. Breathe out softly.|Use a natural rhythm. There is no breath hold or target depth.',
    'Stop if lightheaded. This is for relaxation. New or worsening breathlessness needs medical advice and severe breathing difficulty needs emergency care.', 'breathe'),

  g('display', 'Desk', 'Set your screen height', 'bk-postural-analysis', 'monitor setup',
    'The easiest place to read should be close to your usual line of sight.',
    'Centre the main screen in front of you.|Try its top edge around eye level or a little lower.|Read a few lines. Lower it further if your glasses make you tip your head back.',
    'Adjust to your vision and comfort. A single screen height will not fit everyone.'),
  g('distance', 'Desk', 'Read without leaning', 'cn-occupational-hazards', 'monitor vision',
    'Text size and glare matter as much as screen distance.',
    'Start about an arm’s length away.|Increase text size before moving your face closer.|Move reflections away by adjusting screen angle or blinds.',
    'Arrange an eye check if reading stays blurry. Sudden loss of sight needs emergency care.'),
  g('chair', 'Desk', 'Support your feet and back', 'e1-derived-sitting', 'setup position',
    'A supported seat gives you more ways to sit comfortably.',
    'Sit back with the low back supported.|Rest both feet on the floor or a stable footrest.|Check that the front edge leaves space behind the knees.',
    'Avoid pressure behind the knees. Seek help adapting seating if you rely on specialised support.'),
  g('keyboard', 'Desk', 'Type with relaxed wrists', 'bk-wrist-joints', 'keys setup',
    'Keyboard placement changes how far you reach and bend your wrists.',
    'Bring the keyboard close with the letter keys centred.|Keep the elbows near your sides and shoulders relaxed.|Try a flatter angle so your hands follow the forearms without bending up.',
    'Avoid hard pressure at the wrists. Seek advice for persistent tingling, numbness or weakness.'),
  g('pointer', 'Desk', 'Shorten the mouse reach', 'bk-precision-handling', 'mouse keys',
    'A nearby pointer reduces repeated reaching across the desk.',
    'Put the mouse next to the keyboard on the same level.|Let your hand rest lightly rather than gripping the mouse.|Try a pointer speed that lets you move across the screen without a long reach.',
    'If gripping or clicking hurts, change tasks and consider an alternative input device.'),
  g('laptop', 'Desk', 'Adapt a laptop setup', 'bk-posture-line-of-gravity', 'setup keys',
    'A fixed keyboard and display can make long laptop sessions awkward.',
    'For long sessions, try a separate keyboard and mouse.|Place the laptop on a stable stand or use a separate display.|Check that your shoulders stay relaxed while typing.',
    'Do not raise a laptop if that makes you reach up to its built-in keyboard.'),
  g('elbows', 'Desk', 'Give your arms room', 'bk-elbow-joints', 'position setup',
    'Armrests can support you or get in the way of reaching the desk.',
    'Relax your upper arms beside your body.|Adjust armrests so they support without lifting the shoulders.|Check that you can move close to the keyboard without pressing on a hard edge.',
    'Avoid prolonged pressure on a sore elbow. Persistent pain or altered sensation needs assessment.'),
  g('variation', 'Desk', 'Change position between tasks', 'e1-fundamental-positions', 'position work',
    'You can use several comfortable positions during a workday.',
    'Choose a transition such as finishing a call.|Change your seated position, stand if safe or do a different task.|Notice which setup lets you work without bracing or reaching.',
    'Standing for long periods is optional. Stay seated if standing is uncomfortable or unsafe.'),

  g('schedule', 'Understand', 'Choose a break rhythm', 'cn-levels-prevention', 'work fatigue review',
    'Research suggests small short-term benefits for fatigue. It has not established a break schedule that reliably prevents pain.',
    'Choose a reminder interval that fits your work.|Try a brief change of task or position at a natural stopping point.|Review your comfort and adjust the interval. The timer is a preference.',
    'Persistent symptoms deserve assessment even if a break helps briefly.'),
  g('activity', 'Understand', 'Build a movement habit', 'fitt', 'who walk',
    'Frequency, effort, duration and activity type are separate choices you can adapt.',
    'Choose something familiar that you enjoy.|Start with a manageable amount in your current routine.|Review how it felt before changing the time or effort.',
    'Short desk breaks are only part of overall activity. Ask a clinician about restrictions after illness, injury or surgery.'),
  g('pain', 'Understand', 'Make sense of pain ratings', 'pain-science', 'pain back',
    'Pain is personal. A number alone cannot identify a cause or measure tissue damage.',
    'Note what you were doing when symptoms appeared.|Record the impact on daily tasks as well as intensity.|Compare similar situations and bring recurring concerns to a professional.',
    'Do not use a lower rating to rule out a serious problem. Review warning signs when symptoms change.'),
  g('evidence', 'Understand', 'Read evidence critically', 'levels-evidence', 'ebm review',
    'A study result may not apply to your own situation.',
    'Check who participated and what was compared.|Look for the outcome that matters to you, such as fatigue or pain.|Ask what remains uncertain and whether the advice fits your preferences.',
    'An exercise timer, personal trend or study example cannot confirm that a treatment is safe for you.'),

  g('hand-help', 'Get help', 'Tingling or weak grip', 'carpal-tunnel', 'hands arm stroke',
    'Different problems can cause similar symptoms in the hand.',
    'Pause the activity and note which fingers are affected.|Record whether it wakes you at night or makes you drop objects.|Arrange assessment if symptoms persist or worsen. Seek prompt help for new weakness.',
    'Sudden weakness on one side, facial drooping or speech changes require emergency help, even if they resolve.'),
  g('arm-help', 'Get help', 'Neck and arm symptoms', 'cervical-radiculopathy', 'neck arm shoulder stroke',
    'Pain spreading into an arm needs context that an app cannot assess.',
    'Stop movements that reproduce the symptoms.|Note any numbness, weakness or change in hand function.|Seek prompt medical advice for these changes or a cold arm.',
    'Do not use self-traction, forceful neck movements or nerve tests. Sudden one-sided weakness or speech trouble is an emergency.'),
  g('back-help', 'Get help', 'Back pain warning signs', 'lumbar-disc', 'back',
    'Some changes with back pain need immediate assessment.',
    'Stop exercise if pain worsens.|Seek urgent advice for sudden severe pain, rapid worsening or feeling unwell.|For emergency signs below, get help immediately without waiting to finish a log.',
    'Emergency signs include symptoms in both legs, numbness around the groin or anus, new bladder or bowel changes, or pain after a serious accident.'),
  g('urgent', 'Get help', 'When to stop immediately', 'cn-health-care-delivery', 'chest stroke breath back vision',
    'Call 112 in India or your local emergency number now for the warning signs below. Do not drive yourself.',
    'Stop and get help for severe difficulty breathing or sudden persistent chest pressure.|Act immediately for sudden facial droop, arm weakness, speech changes or sudden vision loss.|With back pain, new bladder or bowel trouble or numbness around the groin also needs emergency care.',
    'These examples cannot cover every emergency. If you think you are in danger, seek immediate help.'),
];

export const guideById = (id) => GUIDES.find((x) => x.id === id);
export const DESK_GUIDES = GUIDES.filter((x) => x.group === 'Desk');

// Background shown with the library and on the Science page.
export const LIBRARY_NOTE = [
  'Topic links and reading leads come from Learn Anywhere, Dr. Syson Jose’s free physiotherapy handbook. The guides were written for Ctrl+Move from the linked public sources. Research references describe their own populations and methods.',
  'Learn Anywhere lessons and quizzes are licensed under CC BY-NC-SA 4.0 and are not copied into Ctrl+Move.',
];
export const CHECKIN_REFS = [
  ['Kuorinka et al. · Nordic questionnaires (1987)', 'https://pubmed.ncbi.nlm.nih.gov/15676628/'],
  ['Finucane et al. · Spinal warning signs (2020)', 'https://pubmed.ncbi.nlm.nih.gov/32438853/'],
  ['Rushton et al. · Cervical framework (2023)', 'https://pubmed.ncbi.nlm.nih.gov/36099171/'],
  ['Emergency Response Support System · 112 India', 'https://112.gov.in/'],
];
