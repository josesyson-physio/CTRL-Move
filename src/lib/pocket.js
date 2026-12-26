import {redFlagLevel} from '../data/checkin.js';
export function personalPause(s){
  const flag=redFlagLevel(s.redFlags?.answers);
  return {flag,paused:flag==='emergency'||flag==='soon'||!!s.discomfortPause};
}
export const breaks = [
  {title:'Rest your eyes', label:'Eyes', seconds:20, intro:'A moment away from the screen.', cue:'Look at something about six metres away. Let your eyes rest there and blink naturally.', tip:'Let the sound tell you when to look back.'},
  {title:'Ease your shoulders', label:'Shoulders', seconds:30, intro:'A seated pause between calls.', cue:'Sit on a stable chair without wheels, feet supported. Gently draw your shoulders back and down, then relax. Breathe normally and repeat at your own pace.', tip:'Keep the movement small and comfortable.'},
  {title:'Step away', label:'Walk', seconds:120, intro:'A short walk between tasks.', cue:'Put the screen aside. If walking is comfortable and safe, take an easy walk on a clear, level path.', tip:'Stay seated if walking feels unsafe.'},
  {title:'Seated reset', label:'Seated', seconds:60, intro:'Change position without standing.', cue:'Sit supported on a stable chair without wheels. Slowly straighten one leg, point your toes away and then towards you. Lower it and change sides at your own pace.', tip:'Use a comfortable range. No need to stretch far.'},
  {title:'Upper-back turn',label:'Back',seconds:30,intro:'A small turn between tasks.',cue:'On a stable chair without wheels, keep both feet supported. Fold your arms and gently turn your chest a little each way. Keep your hips still.',tip:'Do not pull on the chair or push into pain.'},
  {title:'Seated marching',label:'Hips',seconds:30,intro:'A change of pace in your chair.',cue:'On a stable non-rolling chair, hold the sides. Lift one knee a little, lower your foot slowly and change sides. Keep your balance.',tip:'Skip if your hips hurt or sitting feels unstable.'},
  {title:'Look left and right',label:'Neck',seconds:30,intro:'A small change of view.',cue:'Sit supported, look forward and relax your shoulders. Turn your head slightly left, return, then right. Move gently without using your hands.',tip:'Skip with injury, new headache, dizziness or arm symptoms.'},
  {title:'Quiet breathing',label:'Relax',seconds:300,intro:'Space between work and the next call.',cue:'Settle into a supported position. Breathe in gently through your nose if comfortable, then out softly. No holding or forcing.',tip:'Stop if lightheaded. Seek medical help for new breathlessness.'},
];
export const time = n => Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
export const lengthLabel = n => n<60 ? n+' sec' : n/60+' min';
export const evidence = [
  ['Short breaks and fatigue','A 2022 review found small improvements in energy and fatigue. The overall effect on performance was inconclusive.','PLOS ONE · 2022','https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0272460'],
  ['Choosing an interval','There is no proven best break schedule for preventing muscle or joint pain. Choose a time that fits your tasks. The timers here are examples.','Cochrane · October 2025','https://www.cochrane.org/evidence/CD012886_work-break-schedules-preventing-musculoskeletal-symptoms-and-disorders-healthy-workers'],
  ['Let your eyes refocus','The 20–20–20 reminder suggests looking around 20 feet away for 20 seconds every 20 minutes.','National Eye Institute','https://www.nei.nih.gov/sites/default/files/hvm/NEI_Healthy-Vision_booklet_WEB_508.pdf#page=25'],
  ['Moving while seated','Use a stable chair and move gently within your own comfortable range. The prompts here are adapted for short breaks.','NHS · Sitting exercises','https://www.nhs.uk/live-well/exercise/sitting-exercises/'],
  ['Change tasks or move','Short, frequent changes of activity can fit into ordinary desk work. Adapt them to your mobility and work demands.','HSE · Working with screens','https://www.hse.gov.uk/Msd/dse/work-routine.htm'],
  ['Screen placement','Centre your primary screen and choose a distance that lets you read without leaning forward.','OSHA · Monitors','https://www.osha.gov/etools/computer-workstations/components/monitors'],
  ['When back pain needs urgent care','Back pain with symptoms in both legs, altered feeling around the groin or new bladder or bowel changes needs emergency care.','NHS · Back pain','https://www.nhs.uk/conditions/back-pain/']
];
