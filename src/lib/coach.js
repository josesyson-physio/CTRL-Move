// Voice, sound and vibration cues. Everything is optional and fails quietly
// on browsers that don't support it.

let audio = null;
function ctx() {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    return audio;
  } catch (e) { return null; }
}

// A short, soft tone. `kind`: 'tick' | 'go' | 'nudge' | 'done'
export function beep(kind = 'tick') {
  const a = ctx();
  if (!a) return;
  const tones = { tick: [880, 0.08], go: [1320, 0.16], nudge: [520, 0.22], done: [990, 0.3] };
  const [f, d] = tones[kind] || tones.tick;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = 'sine';
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.18, a.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + d + 0.02);
}

export function say(text, { rate = 1, interrupt = true } = {}) {
  try {
    if (!('speechSynthesis' in window)) return;
    if (interrupt) window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = rate;
    u.pitch = 1;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find((x) => /en-IN/i.test(x.lang)) || voices.find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    window.speechSynthesis.speak(u);
  } catch (e) { /* speech not available */ }
}

export const hush = () => { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } };

export function buzz(pattern = 40) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* ignore */ }
}

// Unlock audio on the first tap (browsers block sound until a gesture).
export const unlockAudio = () => { ctx(); };
