import { BINGO_GUIDE } from './bingoGuide.js';
import { LINES } from './bingo.js';

// Quick Relief moves and routines.
// Add a physio video to any move with `video: 'https://…/clip.mp4'` and the
// player shows it automatically. `locked: true` shows "coming soon".

export const MOVES = {
  'cat-cow': { motion: 'extend', name: 'Cat Cow Pose', tag: 'Back', focus: 'Spine mobility', sec: 45, cue: 'On hands and knees, slowly round your back up, then let it dip down. Move with your breath.' },
  'giraffe-neck': { name: 'Giraffe Neck Stretch', tag: 'Neck', focus: 'Cervical tension', sec: 30, locked: true, cue: 'Video guide coming soon.' },
  'wrist-flexor': { motion: 'wrist', name: 'Wrist Flexor Stretch', tag: 'Arms', focus: 'Tendinopathy relief', sec: 30, cue: 'Arm out, palm up. Gently pull your fingers back with the other hand until you feel a stretch. Switch sides.' },
  'spinal-twist': { motion: 'twist', name: 'Seated Spinal Twist', tag: 'Back', focus: 'Thoracic rotation', sec: 45, cue: 'Sit tall, hold the back of your chair, and rotate your upper body gently to one side. Keep your hips facing forward. Switch sides.' },
  'hamstring-reach': { motion: 'sit-stand', name: 'Hamstring Reach', tag: 'Legs', focus: 'Posterior chain', sec: 60, cue: 'Sit on the edge of your chair with one leg straight, heel down. Hinge forward from the hips until you feel a stretch behind the thigh.' },
  'shoulder-rolls': { motion: 'shoulder-roll', name: 'Cervical Shoulder Rolls', tag: 'Shoulders', focus: 'Scapular mobility', sec: 30, cue: 'Roll your shoulders up, back and down in slow circles. Then reverse the direction.' },
  'chin-tucks': { motion: 'chin-tuck', name: 'Deep Chin Tucks', tag: 'Neck', focus: 'Suboccipital release', sec: 30, cue: 'Sit tall. Draw your chin straight back, as if making a double chin. Hold 5 seconds, release, repeat.' },
  'calf-raises': { name: 'Eccentric Calf Raises', tag: 'Legs', focus: 'Calf strength', sec: 45, draft: true, cue: 'Rise up on both toes, then lower slowly on one leg over 3 seconds. Hold a desk for balance.' },
  'eye-reset': { motion: 'breathe', name: 'Eye Reset', tag: 'Eyes', focus: '20-20-20 rule', sec: 20, cue: 'Look at something about 6 metres away for 20 seconds. Then blink slowly ten times.' },
  // Evidence-based desk-worker moves used by Your Move Plan (see data/science.js).
  'band-lateral-raise': { motion: 'arm-raise', name: '2-Minute Band Raise', tag: 'Shoulders', focus: 'Daily strength · Andersen 2011', sec: 120, cue: 'Stand on the middle of a resistance band, one end in each hand. Raise both arms out to the side to shoulder height, then lower slowly. Keep going for 2 minutes, with short pauses when you need them. No band yet? Hold two full water bottles. When 20 raises feel easy, use a stronger band.' },
  'scap-squeeze': { motion: 'shoulder-roll', name: 'Shoulder Blade Squeeze', tag: 'Shoulders', focus: 'Postural strength', sec: 45, cue: 'Sit tall. Draw your shoulder blades back and down, as if tucking them into your back pockets. Hold 5 seconds, relax, and repeat.' },
  'wall-angels': { motion: 'arm-raise', name: 'Wall Angels', tag: 'Back', focus: 'Upper-back posture', sec: 60, cue: 'Stand with your head, upper back and bottom against a wall. Arms in a goalpost shape against the wall, slide them slowly up and down while keeping contact. Only go as high as you can without arching your lower back.' },
  'thoracic-extension': { motion: 'extend', name: 'Chair Back Extension', tag: 'Back', focus: 'Upper-back mobility', sec: 45, cue: 'Sit tall with your hands behind your head. Gently lean your upper back over the top of the chair and look slightly up, then return. Slow, smooth and pain-free.' },
  'doorway-pec-stretch': { motion: 'arm-raise', name: 'Doorway Chest Stretch', tag: 'Shoulders', focus: 'Opens rounded shoulders', sec: 60, cue: 'Rest your forearms on a door frame at shoulder height. Step one foot through until you feel a stretch across your chest. Hold 30 seconds, breathing slowly, then repeat.' },
  'upper-trap-stretch': { motion: 'side-bend', name: 'Side Neck Stretch', tag: 'Neck', focus: 'Upper trapezius', sec: 60, cue: 'Sit on your right hand. Tip your left ear towards your left shoulder until you feel a gentle stretch on the right side of your neck. Hold 20–30 seconds, then switch sides.' },
  'hip-flexor-stretch': { motion: 'sit-stand', name: 'Hip Flexor Stretch', tag: 'Legs', focus: 'Front of the hip', sec: 60, cue: 'Step one foot forward into a small lunge. Tuck your tailbone under and shift gently forward until you feel a stretch at the front of the back hip. 30 seconds each side.' },
  'sit-to-stand': { motion: 'sit-stand', name: 'Sit to Stand', tag: 'Legs', focus: 'Leg strength and a sitting break', sec: 45, cue: 'Feet hip-width apart. Stand up without using your hands, then sit down slowly over 3 seconds. Keep going for 45 seconds.' },
  'standing-back-extension': { motion: 'extend', name: 'Standing Back Bend', tag: 'Back', focus: 'Undo the sitting curve', sec: 30, cue: 'Stand with your hands on your lower back. Lean back gently, hold for 2 seconds and return. Repeat 5 times. Skip it if it sends pain down your leg.' },
  'side-bend': { motion: 'side-bend', name: 'Standing Side Bend', tag: 'Back', focus: 'Side-body mobility', sec: 40, cue: 'Stand tall, reach one arm overhead and bend gently to the other side. Breathe, then switch sides.' },
  'walk-break': { motion: 'walk', name: 'Walking Break', tag: 'Whole body', focus: 'Active break', sec: 120, cue: 'Stand up and walk for 2 minutes: to the water, up a flight of stairs or around the room. Let your arms swing.' },
  'box-breathing': { motion: 'breathe', name: 'Box Breathing', tag: 'Whole body', focus: 'Stress and shoulder tension', sec: 60, cue: 'Breathe in for 4, hold for 4, out for 4, hold for 4. Let your shoulders drop each time you breathe out.' },
};

// Single-move routines appear in the Quick Relief list, in this order.
export const RELIEF_LIST = ['cat-cow', 'giraffe-neck', 'wrist-flexor', 'spinal-twist', 'hamstring-reach', 'shoulder-rolls', 'chin-tucks', 'calf-raises'];

// Multi-move routines.
export const ROUTINES = {
  'desk-reset': { name: 'Desk reset', summary: 'Neck, wrists and eyes · 3 moves · about 1.5 min', moves: ['chin-tucks', 'wrist-flexor', 'eye-reset'] },
};

const toMove = (g, e) => ({ name: e.title, tag: g.name, focus: e.dose || 'Physio guided', sec: e.sec, cue: e.text });
const minutes = (moves) => Math.max(1, Math.round(moves.reduce((s, m) => s + m.sec, 0) / 60));

// Resolves a routine id to { id, name, summary, moves: [move objects] }.
//   'desk-reset'        a multi-move routine from ROUTINES
//   'chin-tucks'        a single move from MOVES
//   'bingo:<slug>'      the 5 exercises for one Pain Bingo symptom
//   'line:<n>'          one short exercise per symptom on bingo line n
export function routineById(id) {
  if (!id) return null;
  if (id.startsWith('bingo:')) {
    const g = BINGO_GUIDE.find((x) => x.slug === id.slice(6));
    if (!g) return null;
    const moves = g.exercises.map((e) => toMove(g, e));
    return { id, name: `${g.name} relief`, summary: `${moves.length} exercises · about ${minutes(moves)} min`, moves };
  }
  if (id.startsWith('line:')) {
    const line = LINES[Number(id.slice(5))];
    if (!line) return null;
    // One short exercise per symptom, never repeating one already in the routine.
    const used = new Set();
    const moves = line.map((i) => {
      const g = BINGO_GUIDE[i];
      const fresh = g.exercises.filter((x) => !used.has(x.title.toLowerCase()));
      const e = fresh.find((x) => x.sec <= 90) || fresh[0] || g.exercises[0];
      used.add(e.title.toLowerCase());
      return toMove(g, e);
    });
    return { id, name: 'Bingo line routine', summary: `${moves.length} moves · about ${minutes(moves)} min`, moves };
  }
  if (id.startsWith('mix:')) {
    // 'mix:<move>,<move>|<name>' — an ad-hoc session (used by Your Move Plan).
    const [list, name] = id.slice(4).split('|');
    const moves = list.split(',').filter((m) => MOVES[m] && !MOVES[m].locked).map((m) => ({ id: m, ...MOVES[m] }));
    if (!moves.length) return null;
    return { id, name: name || 'Your session', summary: `${moves.length} moves · about ${minutes(moves)} min`, moves };
  }
  if (ROUTINES[id]) return { id, ...ROUTINES[id], moves: ROUTINES[id].moves.map((m) => ({ id: m, ...MOVES[m] })) };
  if (MOVES[id]) return { id, name: MOVES[id].name, summary: `${MOVES[id].focus} · ${MOVES[id].sec} s`, moves: [{ id, ...MOVES[id] }] };
  return null;
}

// Which routine helps which body system (used for recommendations).
export const AREA_ROUTINE = {
  neck: 'chin-tucks', shoulders: 'shoulder-rolls', back: 'spinal-twist',
  wrists: 'wrist-flexor', legs: 'hamstring-reach', eyes: 'eye-reset',
};

export const mixId = (moves, name) => `mix:${moves.join(',')}${name ? '|' + name : ''}`;
export const playLink = (moves, name, slot) => `/play/${encodeURIComponent(mixId(moves, name))}${slot ? `?slot=${slot}` : ''}`;
export const sessionSeconds = (moves) => moves.reduce((s, m) => s + ((MOVES[m] && MOVES[m].sec) || 0), 0);
