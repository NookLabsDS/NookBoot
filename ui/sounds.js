// Conto, scatto e musiche sono registrati in suoni/ (vedi CREDITI.txt). Le frasi pronte sono registrate in voci/ (modello Kokoro, licenza Apache 2.0);
// quelle scritte dall'operatore le legge la voce di Windows.
import { FESTE, festaOf } from './feste.js';
export const PHRASES = ['Sorridi! Cheese!', 'Dite cheese!', 'Sorridete!', 'Buon Natale!', 'Tutti insieme: auguri!', 'Fate una faccia buffa!', 'Mandate un bacio!'];
export const COUNT = { campanelli: 'Campanelli', slitta: 'Sonagli della slitta', marimba: 'Marimba', timpani: 'Timpani', legno: 'Tic tac', bip: 'Bip', '': 'Nessuno' };
export const SHOT = { otturatore: 'Macchina fotografica', raffica: 'Raffica di scatti', '': 'Nessuno' };
export const MUSIC = { jingle: 'Jingle Bells', auguri: 'We Wish You a Merry Christmas', ghirlande: 'Deck the Halls', campane: 'Campane', magia: 'Magia', fanfara: 'Fanfara', compleanno: 'Tanti auguri a te', nozze: 'Marcia nuziale', festa: 'Festa', brivido: 'Brivido', '*': 'Una diversa ogni volta', '': 'Nessuna' };

let ac;
const vol = (c) => (c.volume ?? 80) / 80;
function note(c, f, at, d, { type = 'sine', gain = 0.18 } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(Math.max(0.0002, gain * vol(c)), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
}
const bell = (c, f, at = 0, d = 0.7, gain = 0.13) => { note(c, f, at, d, { gain }); note(c, f * 2.76, at, d * 0.45, { gain: gain * 0.35 }); note(c, f * 5.4, at, d * 0.2, { gain: gain * 0.15 }); };
const on = (c) => { if (!c.sounds || !vol(c)) return false; ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); return true; };

// Già pronti in memoria: devono partire nell'istante giusto
const files = {}, names = (o) => Object.keys(o).filter((k) => k && k !== '*');
export const loaded = Promise.all([...names(COUNT).flatMap((k) => [`conto-${k}`, `conto-${k}-ultimo`]), ...names(SHOT).map((k) => `scatto-${k}`), ...names(MUSIC).map((k) => `musica-${k}`)].map(async (n) => {
  try { files[n] = await new OfflineAudioContext(2, 1, 44100).decodeAudioData(await (await fetch(`suoni/${n}.mp3`)).arrayBuffer()); } catch { /* quel suono resta muto */ }
})).then(() => files);
function play(c, name, gain = 0.8) {
  if (!on(c) || !files[name]) return null;
  const s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = files[name]; g.gain.value = gain * vol(c); s.connect(g).connect(ac.destination); s.start();
  return { s, g, level: g.gain.value };
}
export const tickSound = (c, last) => { play(c, `conto-${c.countSound}${last ? '-ultimo' : ''}`); };
export const shotSound = (c) => { play(c, `scatto-${c.shotSound === 'bip' ? 'otturatore' : c.shotSound}`, 1); };
let tune = null;
const fade = (to, secs) => { const t = ac.currentTime, p = tune.g.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(to, t + secs); };
function stopTune() { if (!tune) return; fade(0, 0.25); tune.s.stop(ac.currentTime + 0.3); tune = null; }
export function music(c) {
  stopTune();
  const l = c.xmas === false ? ['festa', 'fanfara', 'magia', 'campane'] : ['jingle', 'auguri', 'ghirlande', 'campane', 'magia'], k = c.readyMusic === '*' ? l[Math.floor(Math.random() * l.length)] : c.readyMusic;
  const mine = tune = play(c, `musica-${k}`, 0.7);
  if (mine) mine.s.onended = () => { if (tune === mine) tune = null; };
}
// La musica si abbassa mentre la voce parla
function duck() { if (!tune) return; const t = ac.currentTime, p = tune.g.gain, v = tune.level; fade(v * 0.25, 0.25); p.setValueAtTime(v * 0.25, t + 2); p.linearRampToValueAtTime(v, t + 2.8); }

export const VOICES = { sara: 'Sara (naturale)', nicola: 'Nicola (naturale)' };
const READY = { 'Sorridi! Cheese!': 'cheese', 'Dite cheese!': 'dite', 'Sorridete!': 'sorridete', 'Buon Natale!': 'natale', 'Tutti insieme: auguri!': 'auguri', 'Fate una faccia buffa!': 'buffa', 'Mandate un bacio!': 'bacio',
  'Guardate l\'obiettivo!': 'obiettivo', 'Che bella foto!': 'bella', 'Cambia posa!': 'posa', 'Pronti a muovervi!': 'muovervi', 'Pronti per il video!': 'video',
  'Ciao! Vieni a farti una foto!': 'ciao', 'Ciao! Che bello vederti!': 'vederti', 'Benvenuti! Facciamo una foto?': 'benvenuti' };
const FEST = new Map(Object.entries(FESTE).flatMap(([k, f]) => (k === 'semplice' ? [] : [[f.ciao, `${k}-ciao`], [f.posa, `${k}-posa`]])));
export const POSE = Object.entries(FESTE).filter(([k]) => k !== 'semplice').map(([, f]) => f.posa);
export const HELLO = ['Ciao! Vieni a farti una foto!', 'Ciao! Che bello vederti!', 'Benvenuti! Facciamo una foto?'];
const plain = (t) => t.toLowerCase().replace(/[^a-zà-ú]+/g, ' ').trim();
const index = new Map([...FEST, ...Object.entries(READY)].map(([t, f]) => [plain(t), f]));
export const recorded = (t) => index.get(plain(t));

const voices = () => window.speechSynthesis?.getVoices() || [];
voices(); // la prima richiesta avvia il caricamento dell'elenco
export const italians = () => voices().filter((v) => /^it/i.test(v.lang));
// Per le frasi scritte a mano: la voce scelta, altrimenti una femminile (Elsa, Isabella) prima di Cosimo
const windowsVoice = (c) => { const l = italians(); return l.find((v) => 'w:' + v.name === c.voiceName) || l.find((v) => /elsa|isabella/i.test(v.name)) || l[0] || voices()[0]; };
export const phrase = (t, c) => { if (t !== '*') return t; const l = [...PHRASES.filter((p) => c?.xmas !== false || p !== 'Buon Natale!'), festaOf(c || {}).posa]; return l[Math.floor(Math.random() * l.length)]; };

let clip = null;
const quiet = () => { clip?.pause(); clip = null; window.speechSynthesis?.cancel(); };
export function hush() { quiet(); stopTune(); }
// Restituisce falso se il PC non ha una voce: al suo posto suona un campanello
export function say(c, text) {
  if (!text || !c.voice || !on(c)) return true;
  quiet(); duck();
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

// ---------- sottofondo dello schermo d'attesa ----------
export const BACK = { carillon: 'Carillon di Natale', pianoforte: 'Natale al pianoforte', salotto: 'Jazz da salotto', romantica: 'Romantica', festa: 'Allegra', brivido: 'Brivido', mie: 'Le mie musiche', '': 'Nessuna' };
export const ownUrl = (n) => 'booth://asset/Musica/' + encodeURIComponent(n);
export const backUrl = (c) => (c.bgMusic === 'mie' ? (c.bgOwn[0] ? ownUrl(c.bgOwn[0]) : '') : BACK[c.bgMusic] && c.bgMusic ? `suoni/fondo-${c.bgMusic}.mp3` : '');
let under = null;
const glide = (a, to, ms, then) => { clearInterval(a.gl); const from = a.volume, t0 = performance.now(); a.gl = setInterval(() => { const t = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (to - from) * t; if (t === 1) { clearInterval(a.gl); then?.(); } }, 40); };
export function backStart(c) {
  if (under || !c.sounds || !backUrl(c)) return;
  const own = c.bgMusic === 'mie' ? [...c.bgOwn].sort(() => Math.random() - 0.5) : null, a = under = new Audio(); let i = 0, misses = 0;
  const go = () => { a.src = own ? ownUrl(own[i++ % own.length]) : backUrl(c); a.play().then(() => { misses = 0; }).catch(() => {}); };
  a.onended = go; a.onerror = () => { if (under === a && own && ++misses < own.length) go(); }; // un brano illeggibile si salta
  a.volume = 0; go(); glide(a, Math.min(1, ((c.volume ?? 80) / 100) * (c.bgVol / 100) * 1.25), 2000);
}
export function backStop(ms = 700) { const a = under; if (!a) return; under = null; a.onended = a.onerror = null; glide(a, 0, ms, () => { a.pause(); a.removeAttribute('src'); }); }
export const backOn = () => !!under;
