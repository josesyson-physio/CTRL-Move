// Desk Audit: adapted and shortened from the OSHA Computer Workstations eTool
// evaluation checklist. Every "no" comes with the fix.

export const DESK_GROUPS = [
  {
    id: 'posture', title: 'How you sit',
    items: [
      { id: 'head', q: 'Your head and neck stay upright, in line with your body', fix: 'Raise the screen and sit back in the chair so your ears stay over your shoulders.' },
      { id: 'twist', q: 'Your main screen is straight in front of you', fix: 'Turn the screen and keyboard so you face them square on, without twisting.' },
      { id: 'lumbar', q: 'The chair supports your lower back', fix: 'Sit all the way back. Add a small cushion or rolled towel at belt height if the chair has no lumbar support.' },
      { id: 'elbows', q: 'Shoulders relaxed, elbows close to your sides at about 90–100°', fix: 'Bring the keyboard closer and lower it, or raise the chair, so your shoulders can drop.' },
      { id: 'wrists', q: 'Wrists straight while you type and use the mouse', fix: 'Keep the keyboard flat and level with your elbows. Avoid resting the heel of your hand on a hard edge.' },
      { id: 'feet', q: 'Feet flat on the floor, thighs about level', fix: 'Lower the chair, or use a footrest or a sturdy box if the desk is high.' },
    ],
  },
  {
    id: 'chair', title: 'Chair',
    items: [
      { id: 'seatEdge', q: 'The seat edge doesn\u2019t press behind your knees', fix: 'Leave about 2–3 fingers of space between the seat edge and the back of your knees.' },
      { id: 'armrests', q: 'Armrests (if any) support your forearms without lifting your shoulders', fix: 'Lower the armrests, or remove them if they push your shoulders up.' },
    ],
  },
  {
    id: 'input', title: 'Keyboard and mouse',
    items: [
      { id: 'mouse', q: 'The mouse sits right beside the keyboard, at the same height', fix: 'Move the mouse in close so your arm stays by your side. A compact keyboard without a number pad helps.' },
      { id: 'slope', q: 'The keyboard is flat or tilted slightly away from you', fix: 'Fold the keyboard feet away so your wrists don\u2019t bend back.' },
    ],
  },
  {
    id: 'monitor', title: 'Screen',
    items: [
      { id: 'height', q: 'The top of the screen is at or slightly below eye level', fix: 'Raise the screen on a stand or books. With bifocals, set it a little lower.' },
      { id: 'distance', q: 'The screen is about an arm\u2019s length away', fix: 'Push the screen back to arm\u2019s length and make the text bigger instead of leaning in.' },
      { id: 'glare', q: 'No glare or reflections on the screen', fix: 'Place the screen side-on to windows and adjust brightness to the room.' },
    ],
  },
  {
    id: 'mobile', title: 'Laptop and phone',
    items: [
      { id: 'laptop', q: 'A laptop used for hours is raised, with a separate keyboard and mouse', fix: 'Put the laptop on a stand at eye level and plug in a keyboard and mouse.' },
      { id: 'calls', q: 'You use a headset or speaker for calls', fix: 'Never wedge the phone between ear and shoulder. Use a headset or speaker.' },
      { id: 'phone', q: 'You raise your phone towards eye level when reading', fix: 'Bring the phone up to your eyes, elbows resting on your body or a table.' },
    ],
  },
  {
    id: 'habits', title: 'Work habits',
    items: [
      { id: 'breaks', q: 'You break up screen work with short movement breaks', fix: 'Start the work-block timer or Posture Guard. Aim to move every 30–45 minutes.' },
      { id: 'stand', q: 'You can switch between sitting and standing', fix: 'Stand for calls and reading. A sit-stand desk or a high counter works too.' },
      { id: 'reach', q: 'Things you use often are within easy reach', fix: 'Keep phone, notes and water within forearm reach so you don\u2019t stretch and twist.' },
    ],
  },
];

export const DESK_ITEMS = DESK_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.id })));

export function deskScore(answers) {
  if (!answers) return null;
  const answered = DESK_ITEMS.filter((i) => answers[i.id] != null);
  if (!answered.length) return null;
  return Math.round((answered.filter((i) => answers[i.id]).length / answered.length) * 100);
}
