// Video finale: titolo, foto della serata con passaggi morbidi, saluti e musica. Si registra in tempo reale sul PC.
import { cover, scene, fonts, family, canvas, image } from './render.js';

const W = 1280, H = 720, FPS = 25, INTRO = 3.2, EACH = 2.8, FADE = 0.6, OUTRO = 3.8;
export const filmSeconds = (n) => Math.round(INTRO + n * EACH + OUTRO);
const TYPES = ['video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,opus', 'video/mp4', 'video/webm;codecs=vp8,opus'];

// Prima gli scatti stampati, poi gli altri presi lungo tutta la serata, infine in ordine di orario
export function pickBest(list, n) {
  const all = list.filter((s) => s.type === 'photo').sort((a, b) => a.at.localeCompare(b.at));
  if (all.length <= n) return all;
  const liked = all.filter((s) => s.prints > 0).sort((a, b) => b.prints - a.prints).slice(0, Math.ceil(n * 0.6)), rest = all.filter((s) => !liked.includes(s)), k = n - liked.length;
  const more = Array.from({ length: Math.min(k, rest.length) }, (_, i) => rest[Math.floor((i * rest.length) / k)]);
  return [...new Set([...liked, ...more])].sort((a, b) => a.at.localeCompare(b.at));
}

function card(c, lines) {
  const o = canvas(W, H), g = o.getContext('2d');
  g.fillStyle = c.bg; g.fillRect(0, 0, W, H);
  const d = canvas(W, H); scene(d.getContext('2d'), W, H, c, false); g.drawImage(d, 0, 0);
  g.textAlign = 'center'; g.fillStyle = c.ink; let y = H / 2 - (lines.length - 1) * 38;
  lines.forEach((t, i) => {
    let s = i ? 34 : 108; const f = () => { g.font = i ? `600 ${s}px Bricolage, sans-serif` : `700 ${s}px ${family(c)}, sans-serif`; return g.measureText(t).width; };
    while (f() > W * 0.72 && s > 18) s -= 2;
    g.fillText(t, W / 2, y + s * 0.3); y += i ? 52 : 118;
  });
  return o;
}
// La foto intera davanti a una copia sfocata di se stessa
async function slide(url) {
  const im = await image(url); if (!im) throw new Error('foto illeggibile');
  const o = canvas(W, H), g = o.getContext('2d'), s = canvas(48, 27); cover(s.getContext('2d'), im, { x: 0, y: 0, w: 48, h: 27 });
  g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H);
  const k = Math.min((W * 0.9) / im.naturalWidth, (H * 0.9) / im.naturalHeight), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k), f = canvas(w, h);
  const q = f.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, w, h);
  return { back: o, front: f };
}

// urls: foto; music: indirizzo del brano o ''; stop(): vero se si interrompe
export async function makeFilm({ cfg, urls, music, end, onProgress, stop }) {
  await fonts();
  const c = canvas(W, H), g = c.getContext('2d'), first = card(cfg, [cfg.eventName, cfg.eventSub].filter(Boolean)), last = card(cfg, end), total = filmSeconds(urls.length);
  const stream = c.captureStream(FPS); let ac, src;
  const cache = new Map(), load = (i) => { if (i >= 0 && i < urls.length && !cache.has(i)) cache.set(i, slide(urls[i]).then((s) => { cache.set(i, s); return s; }, () => { cache.set(i, null); return null; })); };
  const paint = (i, age, alpha) => {
    if (alpha <= 0) return; g.globalAlpha = Math.min(1, alpha);
    if (i < 0) g.drawImage(first, 0, 0); else if (i >= urls.length) g.drawImage(last, 0, 0);
    else { const s = cache.get(i); if (s?.back) { const z = 1 + 0.045 * (age / EACH), w = s.front.width * z, h = s.front.height * z; g.drawImage(s.back, 0, 0); g.drawImage(s.front, (W - w) / 2, (H - h) / 2, w, h); } }
    g.globalAlpha = 1;
  };
  try {
    load(0); await cache.get(0); load(1); load(2);
    if (music) {
      ac = new AudioContext(); const buf = await ac.decodeAudioData(await (await fetch(music)).arrayBuffer()), out = ac.createMediaStreamDestination(), v = ac.createGain();
      src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(v).connect(out); v.gain.setValueAtTime(0.0001, ac.currentTime); v.gain.linearRampToValueAtTime(0.9, ac.currentTime + 1); v.gain.setValueAtTime(0.9, ac.currentTime + total - 3); v.gain.linearRampToValueAtTime(0.0001, ac.currentTime + total);
      out.stream.getAudioTracks().forEach((t) => stream.addTrack(t)); await ac.resume();
    }
    const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t)), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6 }), parts = [];
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const done = new Promise((res, rej) => { rec.onstop = res; rec.onerror = (e) => rej(e.error || new Error('Registrazione non riuscita')); });
    paint(-1, 0, 1); rec.start(1000); src?.start();
    const t0 = performance.now(); let halted = false;
    await new Promise((res) => {
      const timer = setInterval(() => {
        const t = (performance.now() - t0) / 1000; if (t >= total || (halted = stop?.()) || rec.state !== 'recording') { clearInterval(timer); res(); return; }
        const p = t - INTRO, i = p < 0 ? -1 : Math.min(urls.length, Math.floor(p / EACH)), age = i < 0 ? t : p - i * EACH;
        load(i + 1); load(i + 2); for (const k of cache.keys()) if (k < i - 1) cache.delete(k);
        if (age < FADE && i >= 0) { paint(i - 1, i ? EACH + age : INTRO, 1); paint(i, age, age / FADE); } else paint(i, age, 1);
        onProgress?.(t / total);
      }, 1000 / FPS);
    });
    if (rec.state !== 'inactive') rec.stop(); await done;
    if (halted) return null;
    const blob = new Blob(parts, { type }); if (blob.size < 5000) throw new Error('Il video è vuoto');
    return { data: await blob.arrayBuffer(), ext: type.includes('mp4') ? 'mp4' : 'webm' };
  } finally { stream.getTracks().forEach((t) => t.stop()); ac?.close(); }
}
