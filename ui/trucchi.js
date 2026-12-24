// Trucchi che seguono le espressioni, facce sugli oggetti, bocca e occhi che fanno cose. Si appoggia a ui/filtri.js.
import { SHEET } from './maglia.js';

const TAU = Math.PI * 2;
const LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
const MOUTH = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
const EYES = [[33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246], [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]];
export const PAINTS = ['tigre', 'leopardo', 'farfalla', 'teschio', 'clown', 'tricolore', 'zebra', 'panda', 'ragnatela', 'brina', 'glitter', 'zuccoso', 'cuciture', 'mimo', 'lentiggini', 'cerbiatto', 'sirena', 'dorato', 'marmo', 'robot', 'cranio', 'galassia', 'micetta', 'maschera', 'innamorata', 'rughe', 'ciglia'];
const sheets = {};
export const sheetPic = (k) => (sheets[k] ||= Object.assign(new Image(), { src: new URL(`trucchi/${k}.webp`, import.meta.url).href }));

// Colora il viso con un foglio disegnato, mantenendo luci e ombre della pelle vera. T: strumenti WebGL di filtri.js
let prog = null, from = null;
export function paintFace(T, g, pts, w, k, tris, still, strength = 1) {
  const im = sheetPic(k); if (!im.complete || !im.naturalWidth || !tris) return;
  const gl = T.gl;
  if (from !== gl) { from = gl; prog = T.program('attribute vec2 p;attribute vec2 t;varying vec2 v,s;void main(){v=p;s=t;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}',
    `precision highp float;varying vec2 v,s;uniform sampler2D img,mask;uniform float skin,relief,power;void main(){vec3 c=texture2D(img,v).rgb;vec4 t=texture2D(mask,s);float l=dot(c,vec3(.3,.55,.15));
      if(relief>0.){float q=t.r*2.;vec3 o=q<1.?c*mix(1.,q,power):1.-(1.-c)*(1.-(q-1.)*.55*power);float y=dot(o,vec3(.3,.55,.15));o=mix(o,vec3(y),.14);gl_FragColor=vec4(o,1.);return;}
      float a=t.a*power;vec3 q=t.a>0.?t.rgb/t.a:t.rgb;float k=clamp(l/skin,.25,1.45);vec3 o=q*mix(1.,k,.85)+vec3(max(0.,l-skin*1.25))*.35;gl_FragColor=vec4(min(o,1.)*a,a);}`); }
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, side = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.06;
  const src = T.crop(g, cx, cy, side, still ? 1400 : 460), n = src.width, mean = T.average(src), P = [], S = [];
  for (const t of tris) for (const i of t) { if (i > 467) continue; P.push((pts[i].x - cx) / side + 0.5, (pts[i].y - cy) / side + 0.5); S.push(SHEET[i * 2], SHEET[i * 2 + 1]); }
  T.begin(prog, n, n); const used = [T.texture(0, src), T.texture(1, im)], set = (u, v) => gl.uniform1f(gl.getUniformLocation(prog, u), v);
  gl.uniform1i(gl.getUniformLocation(prog, 'img'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'mask'), 1); set('skin', Math.max(0.18, mean[0] * 0.3 + mean[1] * 0.55 + mean[2] * 0.15)); set('relief', k === 'rughe' ? 1 : 0); set('power', strength);
  const off = [T.attribute(prog, 'p', 2, P), T.attribute(prog, 't', 2, S)]; gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, P.length / 2);
  g.drawImage(T.box, cx - side / 2, cy - side / 2, side, side); off.forEach((f) => f()); used.forEach((t) => gl.deleteTexture(t));
}

const at = (pts, a, b) => [(pts[a].x + pts[b].x) / 2, (pts[a].y + pts[b].y) / 2];
const path = (g, pts, ids) => { ids.forEach((k, i) => g[i ? 'lineTo' : 'moveTo'](pts[k].x, pts[k].y)); g.closePath(); };

// La faccia su un oggetto: si ritagliano occhi e bocca e si rimettono, più grandi, sull'oggetto. where: [occhi x, occhi y, bocca y, ingrandimento]
export const OBJECTS = { arancia: [0.42, 0.12, -0.55, 1.55], patata: [0.36, 0.12, -0.52, 1.4], biscotto: [0.38, 0.14, -0.5, 1.4], pallina: [0.42, 0.08, -0.55, 1.5], toast: [0.4, 0.08, -0.55, 1.5], girasole: [0.29, -0.06, -0.48, 1.12], avocado: [0.27, 0.16, -0.3, 1.1], panettone: [0.4, 0.1, -0.62, 1.4], ciambella: [0.46, 0.24, -0.87, 1.15], pizza: [0.36, 0.1, -0.56, 1.3], anguria: [0.38, 0.1, -0.56, 1.4], uovo: [0.25, 0.0, -0.43, 1.0], fragola: [0.4, 0.14, -0.5, 1.35], limone: [0.36, 0.12, -0.52, 1.35], formaggio: [0.4, 0.1, -0.56, 1.45], zuccona: [0.42, 0.06, -0.55, 1.45], cactus: [0.3, 0.12, -0.45, 1.15], pallone: [0.42, 0.12, -0.55, 1.5], basket: [0.42, 0.12, -0.55, 1.5], luna: [0.42, 0.12, -0.55, 1.55] };
export function onObject(T, g, pts, m, k, pic, box) {
  const im = pic(k); if (!im.naturalWidth) return; const [ex, ey, my, z] = OBJECTS[k], w = m.w, cut = (ids, grow, soft) => {
    const xs = ids.map((i) => pts[i].x), ys = ids.map((i) => pts[i].y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, side = w * 0.75, c = T.crop(g, cx, cy, side, 900), n = c.width, q = c.getContext('2d'), h = document.createElement('canvas'); h.width = h.height = n;
    const d = h.getContext('2d'); d.filter = `blur(${n * soft}px)`; d.beginPath(); ids.forEach((i, j) => { const x = ((pts[i].x - cx) * grow[0] / side + 0.5) * n, y = ((pts[i].y - cy) * grow[1] / side + 0.5) * n; d[j ? 'lineTo' : 'moveTo'](x, y); }); d.closePath(); d.lineJoin = 'round'; d.lineWidth = n * grow[2]; d.fill(); d.stroke();
    q.globalCompositeOperation = 'destination-in'; q.drawImage(h, 0, 0); return [c, side];
  };
  const parts = [[...cut(EYES[0], [1.05, 1.1, 0.035], 0.012), -ex, ey], [...cut(EYES[1], [1.05, 1.1, 0.035], 0.012), ex, ey], [...cut(LIPS, [1.02, 1.03, 0.012], 0.01), 0, my]];
  const e = at(pts, 33, 263); g.save(); g.translate(...e); g.rotate(m.a); g.scale(w, w); const [x, y, bw, bh] = box; g.drawImage(im, x - bw / 2, -y - bh / 2, bw, bh);
  for (const [c, side, px, py] of parts) { const s = (side / w) * z; g.save(); g.translate(px, -py); g.rotate(-m.a); g.shadowColor = 'rgba(40,15,5,.55)'; g.shadowBlur = w * 0.03; g.drawImage(c, -s / 2, -s / 2, s, s); g.restore(); }
  g.restore();
}

// ---------- pianto ----------
export function cry(g, pts, w) {
  const t = performance.now() / 1000; g.save();
  g.globalCompositeOperation = 'multiply'; g.filter = `blur(${w * 0.012}px)`; g.fillStyle = 'rgba(225,95,95,.45)'; for (const e of EYES) { const xs = e.map((i) => pts[i].x), ys = e.map((i) => pts[i].y); g.beginPath(); g.ellipse((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2, w * 0.13, w * 0.075, 0, 0, TAU); path(g, pts, e); g.fill('evenodd'); }
  g.globalCompositeOperation = 'source-over'; const jaw = [[145, 119, 50, 187, 192, 138], [374, 348, 280, 411, 416, 367]];
  for (const [s, ids] of jaw.entries()) for (const [o, wide] of [[0, 1], [s ? 0.07 : -0.07, 0.6]]) {
    const P = ids.map((i) => [pts[i].x + o * w, pts[i].y + (o ? w * 0.01 : 0)]), line = () => { g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); };
    g.lineCap = 'round'; for (const [c, k, b, dx] of [['rgba(60,40,50,.24)', 0.046, 0.008, 0.004], ['rgba(205,232,250,.26)', 0.036, 0.006, 0], ['rgba(255,255,255,.7)', 0.006, 0.0025, -0.011]]) { g.filter = `blur(${Math.max(0.3, w * b)}px)`; g.strokeStyle = c; g.lineWidth = w * k * wide; g.save(); g.translate(dx * w, 0); line(); g.stroke(); g.restore(); }
    for (let d = 0; d < 2; d++) { const q = ((t * 0.55 + d * 0.5 + s * 0.27 + Math.abs(o) * 4) % 1) * (P.length - 2), i = Math.floor(q), f = q - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, y = P[i][1] + (P[i + 1][1] - P[i][1]) * f, r = w * 0.03 * wide; drop(g, x, y, r); }
  }
  g.restore();
}
function drop(g, x, y, r) {
  g.save(); g.translate(x, y); g.filter = 'none'; g.beginPath(); g.moveTo(0, -r * 1.9); g.bezierCurveTo(r * 0.5, -r * 0.7, r, -r * 0.3, r, r * 0.25); g.arc(0, r * 0.25, r, 0, Math.PI); g.bezierCurveTo(-r, -r * 0.3, -r * 0.5, -r * 0.7, 0, -r * 1.9); g.closePath();
  const q = g.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r * 1.5); q.addColorStop(0, 'rgba(240,250,255,.55)'); q.addColorStop(0.6, 'rgba(160,205,235,.55)'); q.addColorStop(1, 'rgba(70,110,150,.75)'); g.fillStyle = q; g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.1, r * 0.16, r * 0.34, 0.3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(r * 0.25, r * 0.75, r * 0.4, r * 0.14, -0.4, 0, TAU); g.fill(); g.restore();
}

// ---------- arcobaleno e fiamme dalla bocca ----------
const RAIN = ['#ff3b3b', '#ff962e', '#ffe23b', '#42d65a', '#37b6ff', '#4a5bff', '#a849ff'];
const layer = (() => { let c; return (w, h) => { c ||= document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.globalAlpha = 1; return [c, g]; }; })();
export function rainbow(g, pts, m, W, H) {
  const w = m.w, a = pts[78], b = pts[308], open = Math.hypot(pts[13].x - pts[14].x, pts[13].y - pts[14].y) / w; if (open < 0.07) return;
  const t = performance.now() / 1000, [c, q] = layer(Math.round(W), Math.round(H)), y0 = (pts[13].y + pts[14].y) / 2, x0 = (a.x + b.x) / 2, half = Math.abs(b.x - a.x) * 0.42, L = H - y0 + 20, N = 40;
  const X = (u, v) => x0 + (u - 0.5) * 2 * half * (1 + v * L / w * 0.42 + 0.35 * Math.min(1, v * 8)) + Math.sin(v * L / w * 3 - t * 5) * w * 0.035 * Math.min(1, v * 4) + (pts[4].x - m.x) * v * L / w * 0.5;
  RAIN.forEach((col, i) => { q.fillStyle = col; q.beginPath(); for (let j = 0; j <= N; j++) q.lineTo(X(i / 7, j / N), y0 + (j / N) * L); for (let j = N; j >= 0; j--) q.lineTo(X((i + 1.06) / 7, j / N), y0 + (j / N) * L); q.fill(); });
  q.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 16; i++) { const v = ((i / 16 + t * 0.55) % 1), y = y0 + v * L, k = q.createLinearGradient(0, y - w * 0.1, 0, y + w * 0.1); k.addColorStop(0, 'rgba(255,255,255,0)'); k.addColorStop(0.5, `rgba(255,255,255,${i % 3 ? 0.2 : 0.42})`); k.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = k; q.fillRect(0, y - w * 0.1, W, w * 0.2); }
  const sh = q.createLinearGradient(X(0, 0.4), 0, X(1, 0.4), 0); sh.addColorStop(0, 'rgba(40,0,40,.4)'); sh.addColorStop(0.25, 'rgba(255,255,255,.18)'); sh.addColorStop(0.7, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(20,0,60,.45)'); q.fillStyle = sh; q.fillRect(0, 0, W, H); q.fillStyle = q.createLinearGradient(0, y0, 0, y0 + w * 0.16); q.fillStyle.addColorStop(0, 'rgba(30,0,10,.75)'); q.fillStyle.addColorStop(1, 'rgba(30,0,10,0)'); q.fillRect(0, y0 - w, W, w * 1.2);
  // dentro la bocca esce da dietro il labbro di sopra e passa sopra a quello di sotto
  g.save(); g.beginPath(); path(g, pts, MOUTH); g.rect(0, y0, W, H); g.clip(); g.globalAlpha = 0.93; g.drawImage(c, 0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const v = (i * 0.37 + t * 0.4) % 1, u = (i * 0.618) % 1, s = w * 0.05 * Math.abs(Math.sin(t * 4 + i * 2)); spark(g, X(u * 1.3 - 0.15, v), y0 + v * L, s, '#fff'); } g.restore();
}
export function spark(g, x, y, s, c, a = 0) {
  if (s < 0.5) return; const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, c); q.addColorStop(0.3, c + (c.length < 5 ? '6' : '66')); q.addColorStop(1, c + (c.length < 5 ? '0' : '00')); g.fillStyle = q; g.beginPath(); g.arc(x, y, s * 0.55, 0, TAU); g.fill();
  for (let i = 0; i < 2; i++) { const e = a + i * Math.PI / 2; g.beginPath(); for (let k = 0; k < 4; k++) { const d = e + k * Math.PI / 2, r = k % 2 ? s * 0.05 : s * 1.3; g.lineTo(x + Math.cos(d) * r, y + Math.sin(d) * r); } g.fill(); }
}
let fire = null, fireGl = null;
export function flames(T, g, pts, m) {
  const w = m.w, open = Math.hypot(pts[13].x - pts[14].x, pts[13].y - pts[14].y) / w; if (open < 0.07) return; const gl = T.gl;
  if (fireGl !== gl) { fireGl = gl; fire = T.program('attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}', `precision highp float;varying vec2 v;uniform float time;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
    void main(){float y=1.-v.y,x=v.x-.5;vec2 q=vec2(x*5.,y*3.2-time*2.6);float d=fbm(q+vec2(0.,fbm(q*1.4-time)));x+=(d-.5)*.34*smoothstep(0.,.5,y);float wd=.06+.40*pow(y,.7);float e=1.-abs(x)/wd;float f=e*1.25+(d-.52)*2.3*smoothstep(0.,.25,y)-smoothstep(.35,1.,y)*1.25;f=clamp(f,0.,1.)*smoothstep(0.,.03,y);
      vec3 c=mix(vec3(.75,.06,.0),vec3(1.,.42,.04),smoothstep(.05,.45,f));c=mix(c,vec3(1.,.86,.35),smoothstep(.4,.8,f));c=mix(c,vec3(1.,.98,.88),smoothstep(.78,1.,f));float a=smoothstep(.0,.35,f);gl_FragColor=vec4(c*a,a*.86);}`); }
  T.begin(fire, 384, 512); gl.uniform1f(gl.getUniformLocation(fire, 'time'), (performance.now() / 1000) % 100); const off = T.attribute(fire, 'p', 2, [-1, -1, 1, -1, -1, 1, 1, 1]); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const [x, y] = at(pts, 13, 14), k = 0.85 + Math.min(1, open * 3) * 0.6, turn = (pts[4].x - m.x) / w; // il fuoco va dove guarda il viso
  g.save(); g.translate(x, y); g.rotate(m.a - turn * 2.2); const q = g.createRadialGradient(0, w * 0.4, 0, 0, w * 0.4, w * 1.1); q.addColorStop(0, 'rgba(255,130,30,.4)'); q.addColorStop(1, 'rgba(255,90,0,0)'); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(-w * 1.2, -w * 0.8, w * 2.4, w * 2.4); g.globalCompositeOperation = 'source-over'; g.drawImage(T.box, -w * 0.78 * k, -w * 0.03, w * 1.56 * k, w * 1.9 * k); g.restore(); off();
}

// ---------- occhi ----------
export function lasers(g, pts, m, W, H) {
  const w = m.w, turn = (pts[4].x - m.x) / w, t = performance.now() / 1000; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const [i, [a, b]] of [[33, 133], [263, 362]].entries()) {
    const [x, y] = pts.length > 477 ? [pts[i ? 473 : 468].x, pts[i ? 473 : 468].y] : at(pts, a, b), d = m.a + Math.PI / 2 - turn * 3.4 + (i ? -0.16 : 0.16), L = Math.hypot(W, H), ex = x + Math.cos(d) * L, ey = y + Math.sin(d) * L, f = 0.92 + 0.08 * Math.sin(t * 40 + i);
    for (const [c, k, bl] of [['rgba(255,20,10,.28)', 0.2, 0.05], ['rgba(255,30,20,.6)', 0.085, 0.018], ['rgba(255,120,90,.9)', 0.04, 0.006], ['#fff2ea', 0.018, 0.002]]) { g.filter = `blur(${w * bl}px)`; g.strokeStyle = c; g.lineWidth = w * k * f; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); }
    g.filter = 'none'; const q = g.createRadialGradient(x, y, 0, x, y, w * 0.22); q.addColorStop(0, 'rgba(255,240,230,1)'); q.addColorStop(0.2, 'rgba(255,70,40,.8)'); q.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = q; g.fillRect(x - w * 0.22, y - w * 0.22, w * 0.44, w * 0.44); spark(g, x, y, w * 0.2 * f, '#ffd0c0');
  }
  g.restore();
}
export function heartEyes(g, pts, m, im) {
  if (!im.naturalWidth) return; const t = performance.now() / 1000, w = m.w, p = 0.36 + 0.035 * Math.max(0, Math.sin(t * 7)) ** 3;
  for (const [a, b, s] of [[33, 133, -1], [263, 362, 1]]) { const [x, y] = at(pts, a, b); g.save(); g.translate(x, y); g.rotate(m.a + s * 0.06); g.shadowColor = 'rgba(50,0,10,.55)'; g.shadowBlur = w * 0.05; g.shadowOffsetY = w * 0.03; g.drawImage(im, -w * p / 2, -w * p / 2, w * p, w * p); g.restore(); }
}

// ---------- quattro occhi e faccia capovolta ----------
function patch(T, g, cx, cy, side, rx, ry, soft) {
  const c = T.crop(g, cx, cy, side, 900), n = c.width, q = c.getContext('2d'), h = document.createElement('canvas'); h.width = h.height = n; const d = h.getContext('2d'); d.filter = `blur(${n * soft}px)`; d.beginPath(); d.ellipse(n / 2, n / 2, n * rx, n * ry, 0, 0, TAU); d.fill(); q.globalCompositeOperation = 'destination-in'; q.drawImage(h, 0, 0); return c;
}
export function fourEyes(T, g, pts, m) {
  const w = m.w, up = [Math.sin(m.a), -Math.cos(m.a)], P = [[33, 133], [263, 362]].map(([a, b]) => { const [x, y] = at(pts, a, b); return [patch(T, g, x, y, w * 0.6, 0.27, 0.10, 0.035), x, y]; });
  for (const [c, x, y] of P) g.drawImage(c, x + up[0] * w * 0.29 - w * 0.3, y + up[1] * w * 0.29 - w * 0.3, w * 0.6, w * 0.6);
}
export function upsideDown(T, g, pts, m) {
  const w = m.w, a = pts[10], b = pts[152], cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2 + w * 0.02, c = patch(T, g, cx, cy, w * 1.5, 0.27, 0.36, 0.05); g.save(); g.translate(cx, cy); g.rotate(Math.PI); g.drawImage(c, -w * 0.75, -w * 0.75, w * 1.5, w * 1.5); g.restore();
}
