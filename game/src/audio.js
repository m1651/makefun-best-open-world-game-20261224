// Procedural WebAudio: soft plucked melody plus interaction chimes. No audio files.
let ctx = null, master = null, noteTimer = 0, step = 0;
export const audioState = { enabled: true, started: false };
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

export function startAudio() {
  if (ctx || !audioState.enabled) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.16; master.connect(ctx.destination);
    audioState.started = true;
  } catch { ctx = null; }
}
function tone(freq, dur, type, vol, when = 0) {
  if (!ctx || !audioState.enabled) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t + dur + 0.02);
}
export function playChime(kind) {
  if (kind === 'shard') { tone(880, 0.35, 'sine', 0.5); tone(1318, 0.45, 'sine', 0.4, 0.09); }
  else if (kind === 'quest') { tone(523, 0.3, 'triangle', 0.5); tone(659, 0.3, 'triangle', 0.5, 0.12); tone(784, 0.5, 'triangle', 0.5, 0.24); }
  else if (kind === 'beacon') { tone(392, 0.6, 'sine', 0.5); tone(784, 0.8, 'sine', 0.35, 0.15); }
  else if (kind === 'win') [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.7, 'triangle', 0.45, i * 0.16));
  else tone(660, 0.15, 'sine', 0.3);
}
export function updateMusic(dt) {
  if (!ctx || !audioState.enabled) return;
  noteTimer -= dt;
  if (noteTimer <= 0) {
    noteTimer = 0.42;
    tone(SCALE[MELODY[step % MELODY.length]], 0.5, 'triangle', 0.16);
    if (step % 4 === 0) tone(SCALE[MELODY[step % MELODY.length]] / 2, 1.4, 'sine', 0.12);
    step++;
  }
}
export function toggleAudio() {
  audioState.enabled = !audioState.enabled;
  if (audioState.enabled) startAudio();
  return audioState.enabled;
}
