// Luce sistemata da sola: schiarisce le foto scure e toglie la dominante gialla o blu, poco e solo quando serve.
// Si misura su una copia piccola; i colori molto vivi (telo verde, vestiti, luci) non contano per il bianco.
import { Gl } from './figura.js';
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

// ---------- dal vivo ----------
// La Canon mostra dal vivo la luce vera della stanza: con tempi veloci (o in attesa del flash) è scura anche se la foto verrà bene. Qui si schiarisce l'immagine appena arriva.
const LIFT = `precision highp float;varying vec2 v;uniform sampler2D img;uniform vec2 px;uniform float gain;
void main(){vec3 c=texture2D(img,v).rgb,s=c;float w=1.,k=700./(gain*gain);
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){if(i==0&&j==0)continue;vec3 q=texture2D(img,v+vec2(float(i),float(j))*px).rgb,d=q-c;float z=exp(-dot(d,d)*k)*smoothstep(1.2,2.5,gain);s+=q*z;w+=z;}
c=pow(s/w,vec3(2.2))*gain;vec3 h=.55+.45*(1.-exp(-(c-.55)/.45));c=mix(c,h,step(.55,c));gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`;
class Lift extends Gl {
  build() { this.p = this.prog(LIFT); }
  draw(src, w, h, gain) { const g = this.start(src, w, h, w); if (!g) return null; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, w, h); g.useProgram(this.p); g.uniform2f(this.at(this.p, 'px'), 1 / w, 1 / h); g.uniform1f(this.at(this.p, 'gain'), gain); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return this.c; }
}
const eye = document.createElement('canvas'); eye.width = 64; eye.height = 36; const eyeG = eye.getContext('2d', { willReadFrequently: true });
let lift = null, now = 1, seenAt = -1e9;
// mask: figura della persona 256x144, se c'è: conta la luce su di lei, non quella di una finestra dietro
export function liveGain(src, mask) {
  eyeG.drawImage(src, 0, 0, 64, 36); const d = eyeG.getImageData(0, 0, 64, 36).data, all = [], who = [];
  for (let i = 0; i < 2304; i++) { const l = 0.2126 * LIN[d[i * 4]] + 0.7152 * LIN[d[i * 4 + 1]] + 0.0722 * LIN[d[i * 4 + 2]]; all.push(l); if (mask && mask[((i >> 6) * 4 + 2) * 256 + (i & 63) * 4 + 2] > 190) who.push(l); }
  const l = who.length > 90 ? who : all; l.sort((a, b) => a - b); const p = l[Math.floor(l.length * 0.86)]; return p > 0.26 ? 1 : clamp(0.4 / Math.max(0.004, p), 1, 12); // sotto un certo buio resta comunque scura
}
export async function liftLive(b, mask) {
  const t = performance.now(); if (t - seenAt > 400) { const want = liveGain(b, mask), jump = want / now; now = seenAt < 0 || jump > 2.5 || jump < 0.4 ? want : Math.abs(jump - 1) < 0.08 ? now : now * jump ** 0.35; seenAt = t; }
  if (now < 1.12) return b; const c = (lift ||= new Lift()).draw(b, b.width, b.height, now); if (!c) return b; const o = await createImageBitmap(c); b.close(); return o;
}
