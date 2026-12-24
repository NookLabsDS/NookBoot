// Luce sistemata da sola: schiarisce le foto scure e toglie la dominante gialla o blu, poco e solo quando serve.
// Si misura su una copia piccola; i colori molto vivi (telo verde, vestiti, luci) non contano per il bianco.
const LIN = new Float32Array(256).map((_, i) => ((i / 255) <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
const back = (x) => 255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// faces: visi trovati (punti in frazioni), per misurare la luce sulle persone e non sullo sfondo
export function measureLight(src, faces = []) {
  const w = 240, h = Math.max(1, Math.round((w * (src.height || src.videoHeight)) / (src.width || src.videoWidth))), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
  const boxes = faces.map((f) => { const x = f.points.map((p) => p.x * w), y = f.points.map((p) => p.y * h); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; });
  const all = new Uint32Array(256), skin = []; let R = 0, G = 0, B = 0, n = 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const r = d[i], v = d[i + 1], b = d[i + 2], hi = Math.max(r, v, b), lo = Math.min(r, v, b), l = 0.2126 * LIN[r] + 0.7152 * LIN[v] + 0.0722 * LIN[b]; all[clamp(Math.round(back(l)), 0, 255)]++;
    if (boxes.some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3])) { skin.push(l); continue; } // la pelle è calda di suo
    if (hi > 40 && hi < 250 && (hi - lo) / hi < 0.42) { const k = (hi / 255) ** 4; R += LIN[r] * k; G += LIN[v] * k; B += LIN[b] * k; n++; } // i grigi chiari dicono di che colore è la luce
  }
  const tot = w * h, at = (q) => { let s = 0; for (let i = 0; i < 256; i++) if ((s += all[i]) >= tot * q) return i; return 255; };
  const top = at(0.985), mid = at(0.5), burnt = all.slice(251).reduce((a, x) => a + x, 0) / tot; skin.sort((a, b) => a - b);
  const face = skin.length > 30 ? back(skin[Math.floor(skin.length * 0.6)]) : 0;
  let gain = 1; // quanto manca alla luce giusta
  if (top < 200) gain = (LIN[222] / Math.max(0.01, LIN[top])) ** 0.85; // tutta la foto è scura
  if (face) { // solo i visi in ombra; la pelle scura ben illuminata resta com'è, e nessun viso diventa slavato
    if (face < 100) gain = Math.max(gain, (LIN[108] / Math.max(0.004, LIN[Math.round(face)])) ** 0.8);
    gain = Math.min(gain, LIN[172] / Math.max(0.004, LIN[Math.round(face)]));
  }
  if (top > 235) gain = Math.min(gain, 1.5); gain = clamp(gain, 1, 6);
  let wb = [1, 1, 1];
  if (n > tot * 0.04) { const m = (R + G + B) / 3, k = [R, G, B].map((v) => clamp((m / v) ** 0.75, 0.72, 1.45)), l = 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2], off = Math.max(...k) / Math.min(...k); if (off > 1.16) wb = k.map((v) => v / l); }
  return { gain, wb, face, top, mid, burnt };
}
export function fixLight(src, faces) {
  const { gain, wb } = measureLight(src, faces); if (gain < 1.06 && wb.every((v) => v === 1)) return src; // già giusta: non si tocca
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
  const curve = wb.map((k) => new Uint8ClampedArray(256).map((_, i) => { const x = LIN[i] * k * gain, s = 0.62; return back(x <= s ? x : s + (1 - s) * (1 - Math.exp(-(x - s) / (1 - s)))); })); // le luci si comprimono invece di bruciarsi
  if (gain < 1.06) wb.forEach((k, j) => { for (let i = 0; i < 256; i++) curve[j][i] = back(Math.min(1, LIN[i] * k)); });
  for (let y = 0; y < c.height; y += 256) { const h = Math.min(256, c.height - y), p = g.getImageData(0, y, c.width, h), d = p.data; for (let i = 0; i < d.length; i += 4) { d[i] = curve[0][d[i]]; d[i + 1] = curve[1][d[i + 1]]; d[i + 2] = curve[2][d[i + 2]]; } g.putImageData(p, 0, y); }
  return c;
}
