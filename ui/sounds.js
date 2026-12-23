// Suoni creati al momento. Le frasi pronte sono registrate in voci/ (modello Kokoro, licenza Apache 2.0);
// quelle scritte dall'operatore le legge la voce di Windows.
export const PHRASES = ['Sorridi! Cheese!', 'Dite cheese!', 'Sorridete!', 'Buon Natale!', 'Tutti insieme: auguri!', 'Fate una faccia buffa!', 'Mandate un bacio!'];
export const COUNT = { bip: 'Bip', campanelli: 'Campanelli', legno: 'Tic tac', '': 'Nessuno' };
export const SHOT = { otturatore: 'Macchina fotografica', bip: 'Bip', '': 'Nessuno' };
export const MUSIC = { jingle: 'Jingle Bells', fanfara: 'Fanfara', campane: 'Campanelle', '': 'Nessuna' };

let ac;
const vol = (c) => (c.volume ?? 80) / 80;
function note(c, f, at, d, { type = 'sine', gain = 0.18 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, gain * vol(c)), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
}
const bell = (c, f, at = 0, d = 0.7, gain = 0.13) => { note(c, f, at, d, { gain }); note(c, f * 2.76, at, d * 0.45, { gain: gain * 0.35 }); note(c, f * 5.4, at, d * 0.2, { gain: gain * 0.15 }); };
function noise(c, at, d, freq, gain) {
  const n = Math.ceil(ac.sampleRate * d), b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; q.type = 'bandpass'; q.frequency.value = freq; q.Q.value = 0.8; g.gain.value = gain * vol(c);
  s.connect(q).connect(g).connect(ac.destination); s.start(ac.currentTime + at);
}
const on = (c) => { if (!c.sounds || !vol(c)) return false; ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); return true; };

export function tickSound(c, last) {
  if (!on(c)) return;
  if (c.countSound === 'bip') note(c, last ? 880 : 620, 0, 0.12);
  else if (c.countSound === 'campanelli') bell(c, last ? 1568 : 1175);
  else if (c.countSound === 'legno') noise(c, 0, 0.05, last ? 2400 : 1500, 0.9);
}
export function shotSound(c) {
  if (!on(c)) return;
  if (c.shotSound === 'bip') note(c, 1200, 0, 0.2);
  else if (c.shotSound === 'otturatore') { noise(c, 0, 0.05, 3200, 1); noise(c, 0.09, 0.08, 1800, 0.8); }
}
export function music(c) {
  if (!on(c)) return;
  const E = 659, G = 784, C5 = 523, D = 587;
  if (c.readyMusic === 'jingle') [[E, 0], [E, 1], [E, 2], [E, 4], [E, 5], [E, 6], [E, 8], [G, 9], [C5, 10], [D, 11.5], [E, 12]].forEach(([f, t], i) => bell(c, f * 2, t * 0.17, i === 10 ? 1.4 : 0.5));
  else if (c.readyMusic === 'fanfara') [[C5, 0], [C5, 1], [C5, 2], [E, 3], [G, 5], [1047, 6]].forEach(([f, t], i) => note(c, f, t * 0.13, i === 5 ? 0.7 : 0.2, { type: 'triangle', gain: 0.2 }));
  else if (c.readyMusic === 'campane') [G, 988, 1175, 1568].forEach((f, i) => bell(c, f, i * 0.12, 1));
}

export const VOICES = { sara: 'Sara (naturale)', nicola: 'Nicola (naturale)' };
const READY = { 'Sorridi! Cheese!': 'cheese', 'Dite cheese!': 'dite', 'Sorridete!': 'sorridete', 'Buon Natale!': 'natale', 'Tutti insieme: auguri!': 'auguri', 'Fate una faccia buffa!': 'buffa', 'Mandate un bacio!': 'bacio',
  'Guardate l\'obiettivo!': 'obiettivo', 'Che bella foto!': 'bella', 'Cambia posa!': 'posa', 'Pronti a muovervi!': 'muovervi', 'Pronti per il video!': 'video' };
const plain = (t) => t.toLowerCase().replace(/[^a-zà-ú]+/g, ' ').trim();
const index = new Map(Object.entries(READY).map(([t, f]) => [plain(t), f]));
export const recorded = (t) => index.get(plain(t));

const voices = () => window.speechSynthesis?.getVoices() || [];
voices(); // la prima richiesta avvia il caricamento dell'elenco
export const italians = () => voices().filter((v) => /^it/i.test(v.lang));
// Per le frasi scritte a mano: la voce scelta, altrimenti una femminile (Elsa, Isabella) prima di Cosimo
const windowsVoice = (c) => { const l = italians(); return l.find((v) => 'w:' + v.name === c.voiceName) || l.find((v) => /elsa|isabella/i.test(v.name)) || l[0] || voices()[0]; };
export const phrase = (t) => (t === '*' ? PHRASES[Math.floor(Math.random() * PHRASES.length)] : t);

let clip = null;
export function hush() { clip?.pause(); clip = null; window.speechSynthesis?.cancel(); }
// Restituisce falso se il PC non ha una voce: al suo posto suona un campanello
export function say(c, text) {
  if (!text || !c.voice || !on(c)) return true;
  hush();
  const file = VOICES[c.voiceName] && recorded(text);
  if (file) {
    clip = new Audio(`voci/${c.voiceName}-${file}.mp3`); clip.volume = Math.min(1, (c.volume ?? 80) / 90);
    clip.play().catch(() => {});
    return true;
  }
  const v = windowsVoice(c);
  if (!v) { bell(c, 1047); bell(c, 1319, 0.12); bell(c, 1568, 0.24); return false; }
  // la voce italiana legge "cheese" male: si scrive come suona
  const u = new SpeechSynthesisUtterance(/^it/i.test(v.lang) ? text.replace(/chee+se/gi, 'ciiis') : text);
  u.voice = v; u.lang = v.lang; u.rate = 1.1; u.pitch = 1.15; u.volume = Math.min(1, (c.volume ?? 80) / 100);
  speechSynthesis.speak(u);
  return true;
}
