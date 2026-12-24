// Decorazioni disegnate dal programma: seguono i colori scelti e si adattano a ogni formato.
export const DECOR = {
  ghirlanda: 'Ghirlanda con palline', maglione: 'Maglione di Natale', bosco: 'Bosco innevato', luci: 'Fili di luci',
  fuochi: 'Fuochi d\'artificio', fiocchi: 'Fiocchi di neve', coriandoli: 'Coriandoli',
  palloncini: 'Palloncini', cuori: 'Cuori', fiori: 'Fiori e foglie', stelle: 'Stelle dorate', halloween: 'Halloween',
  nuvole: 'Nuvole e stelle', uova: 'Prato con le uova', calze: 'Calze appese', tropici: 'Foglie tropicali', nessuna: 'Nessuna',
};

export function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const TAU = Math.PI * 2;
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
// Le misure crescono meno del foglio, così anche strisce e GIF hanno decorazioni leggibili
const unit = (w, h) => Math.pow(Math.min(w, h) / 1200, 0.7);

// ---------- pezzi ----------
function flake(g, x, y, s) {
  g.lineWidth = s / 9; g.lineCap = 'round';
  for (let a = 0; a < 6; a++) {
    g.save(); g.translate(x, y); g.rotate((a * Math.PI) / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s);
    g.moveTo(-s / 4, -s * 0.8); g.lineTo(0, -s * 0.55); g.lineTo(s / 4, -s * 0.8); g.stroke(); g.restore();
  }
}
// true dove passa la scritta: lì niente disegni
const onText = (b, x, y, m) => b && y > b.y - m && y < b.y + b.h + m && Math.abs(x - b.x - b.w / 2) < Math.min(b.w * 0.48, 470) + m;
function scatter(g, W, H, u, n, box, fn, seed = 77) {
  const q = rng(seed);
  for (let i = 0; i < n; i++) { const x = q() * W, y = q() * H, s = 6 + q() * 20; if (!onText(box, x, y, 10 * u)) fn(x, y, s * u * 1.2, q); }
}

function bauble(g, x, y, r, col) {
  g.fillStyle = '#d9b25a'; g.fillRect(x - r * 0.22, y - r * 1.2, r * 0.44, r * 0.35);
  const s = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  s.addColorStop(0, mix(col, '#ffffff', 0.65)); s.addColorStop(0.35, col); s.addColorStop(1, mix(col, '#000000', 0.38));
  g.fillStyle = s; dot(g, x, y, r);
}
// Ramo d'abete lungo una serie di punti
function bough(g, pts, len, u, col, q) {
  const cols = [mix(col, '#000000', 0.35), mix(col, '#000000', 0.12), col, mix(col, '#ffffff', 0.18)];
  g.save(); g.lineCap = 'round'; g.lineWidth = Math.max(1, 2.6 * u);
  cols.forEach((k, pass) => {
    g.strokeStyle = k; g.beginPath();
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i], a = Math.atan2(y - pts[i - 1][1], x - pts[i - 1][0]);
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) {
        const d = a + s * (0.45 + q() * 0.75), l = len * (1 - pass * 0.13) * (0.65 + q() * 0.45);
        g.moveTo(x, y); g.lineTo(x + Math.cos(d) * l, y + Math.sin(d) * l);
      }
    }
    g.stroke();
  });
  g.restore();
}
const line = (x0, y0, x1, y1, sag, step) => {
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)]; });
};
function sprig(g, x, y, dir, u, c, q) {
  const l = 170 * u;
  for (const [a, k] of [[-1.35, 0.72], [-0.85, 0.9], [-0.35, 1], [0.05, 0.8]]) bough(g, line(x, y, x + dir * Math.cos(a) * l * k, y + Math.sin(a) * l * k, 0, 6 * u), 27 * u, u, c.deco, q);
  bauble(g, x + dir * 62 * u, y - 48 * u, 25 * u, c.accent);
  bauble(g, x + dir * 26 * u, y - 88 * u, 18 * u, c.ink);
  bauble(g, x + dir * 112 * u, y - 24 * u, 16 * u, '#c8313a');
}
function garland(g, W, u, c) {
  const q = rng(12), n = Math.max(2, Math.round(W / (560 * u))), w = W / n;
  for (let i = 0; i < n; i++) bough(g, line(i * w, 0, (i + 1) * w, 0, 58 * u, 5 * u), 33 * u, u, c.deco, q);
  const cols = [c.accent, '#c8313a', c.ink];
  for (let i = 0; i < n; i++) for (const [t, r, d] of [[0.18, 15, 26], [0.36, 21, 40], [0.5, 27, 52], [0.66, 19, 38], [0.83, 15, 24]]) {
    bauble(g, (i + t) * w, 58 * u * 4 * t * (1 - t) + d * u * 0.55, r * u, cols[(i + Math.round(t * 10)) % 3]);
  }
  for (let i = 0; i <= n; i++) { // fiocco a ogni giunta
    const x = i * w, y = 6 * u; g.fillStyle = '#c8313a';
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s * 22 * u, y - 26 * u, x + s * 62 * u, y - 14 * u, x + s * 52 * u, y + 14 * u); g.bezierCurveTo(x + s * 42 * u, y + 30 * u, x + s * 16 * u, y + 16 * u, x, y); g.fill();
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 34 * u, y + 66 * u); g.lineTo(x + s * 20 * u, y + 60 * u); g.lineTo(x + s * 10 * u, y + 72 * u); g.fill();
    }
    g.fillStyle = '#93202a'; dot(g, x, y + 2 * u, 12 * u);
  }
}
function lights(g, W, u, c) {
  const n = Math.max(2, Math.round(W / (460 * u))), w = W / n, cols = [c.accent, '#ff6b5e', '#ffd35c', '#6bb7ff'];
  let k = 0;
  for (const [off, y0, sag] of [[0.5, -8, 92], [0, -8, 62]]) for (let i = -1; i <= n; i++) {
    const p = line((i + off) * w, y0 * u, (i + 1 + off) * w, y0 * u, sag * u, 12 * u);
    g.strokeStyle = 'rgba(8,16,14,.85)'; g.lineWidth = 3 * u; g.beginPath(); p.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    for (let t = 1; t < 7; t++) {
      const [x, y] = p[Math.round((t / 7) * (p.length - 1))], col = cols[k++ % 4], r = 12 * u;
      const s = g.createRadialGradient(x, y + r * 1.8, 0, x, y + r * 1.8, r * 4.2); s.addColorStop(0, col); s.addColorStop(1, col + '00');
      g.save(); g.globalAlpha = 0.5; g.fillStyle = s; dot(g, x, y + r * 1.8, r * 4.2); g.restore();
      g.fillStyle = '#1d2b28'; g.fillRect(x - r * 0.42, y - r * 0.2, r * 0.84, r * 0.8);
      g.fillStyle = mix(col, '#ffffff', 0.25); g.beginPath(); g.ellipse(x, y + r * 1.8, r * 0.85, r * 1.35, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x - r * 0.25, y + r * 1.4, r * 0.2, r * 0.45, 0, 0, TAU); g.fill();
    }
  }
}
function burst(g, x, y, R, col, core) {
  g.save(); g.lineCap = 'round';
  for (const [n, a0, a1, k, w] of [[26, 0.3, 0.96, col, 0.016], [18, 0.16, 0.6, core, 0.013]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + a0, l = R * a1 * (i % 2 ? 1 : 0.82), dx = Math.cos(a), dy = Math.sin(a);
    const s = g.createLinearGradient(x, y, x + dx * l, y + dy * l); s.addColorStop(0, k + '00'); s.addColorStop(1, k);
    g.strokeStyle = s; g.lineWidth = R * w; g.beginPath(); g.moveTo(x + dx * R * 0.14, y + dy * R * 0.14); g.lineTo(x + dx * l, y + dy * l); g.stroke();
    g.fillStyle = k; dot(g, x + dx * l * 1.06, y + dy * l * 1.06, R * w * 1.05);
  }
  g.restore();
}
function fir(g, x, y, h, col, snow) {
  g.fillStyle = mix(col, '#3a2417', 0.7); g.fillRect(x - h * 0.03, y - h * 0.12, h * 0.06, h * 0.13);
  for (let i = 0; i < 4; i++) {
    const t = y - h + i * h * 0.2, hw = h * (0.13 + i * 0.055), b = h * 0.3;
    g.fillStyle = mix(col, '#000000', 0.26 - i * 0.06);
    g.beginPath(); g.moveTo(x, t); g.lineTo(x + hw, t + b); g.quadraticCurveTo(x, t + b * 1.18, x - hw, t + b); g.fill();
    g.fillStyle = snow; g.beginPath(); g.moveTo(x, t); g.lineTo(x + hw * 0.56, t + b * 0.56); g.lineTo(x + hw * 0.22, t + b * 0.46); g.lineTo(x - hw * 0.05, t + b * 0.64); g.lineTo(x - hw * 0.28, t + b * 0.45); g.lineTo(x - hw * 0.5, t + b * 0.5); g.fill();
  }
}
function mound(g, W, H, y, u, col) {
  const top = (x) => y + Math.sin((x / W) * 5.2 + 0.7) * 11 * u + Math.sin((x / W) * 11) * 4 * u;
  g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, top(x)); g.lineTo(W, H); g.fill();
}
function woods(g, W, H, y, u, c, size) {
  const back = mix(c.deco, c.bg, 0.45);
  for (const s of [0, 1]) {
    const X = (d) => (s ? W - d * u : d * u);
    fir(g, X(150), y + 14 * u, size * 0.62 * u, back, mix(c.ink, c.bg, 0.25));
    fir(g, X(30), y + 20 * u, size * u, c.deco, c.ink);
    fir(g, X(105), y + 30 * u, size * 0.72 * u, c.deco, c.ink);
  }
}

// ---------- altre occasioni ----------
function heart(g, x, y, s, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, s * 0.9);
  g.bezierCurveTo(-s * 1.35, -s * 0.05, -s * 0.75, -s * 1.05, 0, -s * 0.35); g.bezierCurveTo(s * 0.75, -s * 1.05, s * 1.35, -s * 0.05, 0, s * 0.9); g.fill(); g.restore();
}
function star(g, x, y, r, a = 0) {
  g.beginPath(); for (let i = 0; i < 10; i++) { const t = a + (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.45 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * k, y + Math.sin(t) * k); } g.closePath(); g.fill();
}
const shine = (g, x, y, r, col) => { const s = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.15); s.addColorStop(0, mix(col, '#ffffff', 0.7)); s.addColorStop(0.35, mix(col, '#ffffff', 0.1)); s.addColorStop(1, mix(col, '#000000', 0.25)); return s; };
function balloon(g, x, y, r, col, tx, ty) {
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = r * 0.045; g.beginPath(); g.moveTo(x, y + r * 1.25); g.quadraticCurveTo(x + (tx - x) * 0.1, (y + ty) / 2, tx, ty); g.stroke();
  g.fillStyle = shine(g, x, y, r * 1.2, col); g.beginPath(); g.ellipse(x, y, r, r * 1.18, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(x - r * 0.13, y + r * 1.32); g.lineTo(x + r * 0.13, y + r * 1.32); g.lineTo(x, y + r * 1.12); g.fill();
}
// Mazzo di palloncini in un angolo; dir = 1 a sinistra, -1 a destra
function balloons(g, x, y, dir, u, c, down) {
  const k = [c.accent, c.deco, c.ink, mix(c.accent, c.deco, 0.5)], l = [[30, 250, 50], [118, 205, 44], [62, 142, 47], [8, 90, 42], [140, 92, 36]];
  l.forEach(([a, b, r], i) => balloon(g, x + dir * a * u, down ? y - b * u : y + (b - 60) * u, r * u, k[i % 4], x + dir * 50 * u, down ? y + 30 * u : y + 330 * u));
}
function bunting(g, W, u, c) {
  const n = Math.max(2, Math.round(W / (560 * u))), w = W / n, k = [c.accent, c.deco, c.ink]; let j = 0;
  for (let i = 0; i < n; i++) {
    const p = line(i * w, 4 * u, (i + 1) * w, 4 * u, 44 * u, w / 9);
    for (let t = 0; t < p.length - 1; t++) { const [a, b] = p[t], [d, e] = p[t + 1], h = 62 * u; g.fillStyle = k[j++ % 3]; g.beginPath(); g.moveTo(a + 3 * u, b); g.lineTo(d - 3 * u, e); g.lineTo((a + d) / 2, (b + e) / 2 + h); g.fill(); }
    g.strokeStyle = mix(c.ink, c.bg, 0.3); g.lineWidth = 4 * u; g.beginPath(); p.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  }
}
function flower(g, x, y, r, col, core) {
  for (const [n, k, t] of [[7, 1, 0], [6, 0.68, 0.28]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + t * 2; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = mix(col, i % 2 ? '#ffffff' : '#000000', i % 2 ? 0.18 + t : 0.05);
    g.beginPath(); g.ellipse(r * 0.55 * k, 0, r * 0.52 * k, r * 0.36 * k, 0, 0, TAU); g.fill(); g.restore();
  }
  g.fillStyle = core; dot(g, x, y, r * 0.2);
}
function leafy(g, x, y, a, l, u, col) {
  g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = mix(col, '#000000', 0.25); g.lineWidth = 3 * u; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l / 2, -l * 0.08, l, 0); g.stroke();
  for (let i = 1; i <= 7; i++) for (const s of [-1, 1]) { const t = i / 7; g.save(); g.translate(l * t, -l * 0.16 * t * (1 - t)); g.rotate(s * 0.75); g.fillStyle = mix(col, s > 0 ? '#ffffff' : '#000000', 0.14); const z = l * 0.15 * (1.15 - t * 0.55); g.beginPath(); g.ellipse(z, 0, z, z * 0.42, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
// Composizione d'angolo: sx e sy dicono da che parte si apre
function posy(g, x, y, sx, sy, u, c) {
  g.save(); g.translate(x, y); g.scale(sx, sy);
  for (const [a, l] of [[0.06, 290], [0.36, 215], [0.8, 190], [1.22, 215], [1.5, 270]]) leafy(g, 0, 0, a, l * u, u, c.deco);
  const w = mix(c.accent, '#ffffff', 0.55);
  for (const [a, b, r, k] of [[128, 26, 34, w], [30, 122, 32, w], [98, 92, 27, c.accent], [48, 46, 54, c.accent], [186, 20, 20, c.accent], [20, 184, 19, c.accent]]) flower(g, a * u, b * u, r * u, k, '#e9c46a');
  g.restore();
}
function hearts(g, W, H, u, c, sides) {
  const q = rng(21), k = [c.accent, c.deco, c.ink];
  for (let i = 0; i < 34; i++) { const t = q(), left = i % 2, x = left ? t * t * W * sides : W - t * t * W * sides, y = q() * H, s = (10 + q() * 30) * u; g.globalAlpha = 0.75 + q() * 0.25; g.fillStyle = k[i % 3]; heart(g, x, y, s, q() - 0.5); }
  g.globalAlpha = 1;
  for (const [x, y, s, a, j] of [[0.03, 0.06, 74, -0.3, 0], [0.09, 0.12, 40, 0.25, 1], [0.97, 0.07, 80, 0.3, 1], [0.905, 0.05, 42, -0.2, 0], [0.025, 0.95, 66, 0.2, 1], [0.975, 0.94, 70, -0.25, 0]]) { g.fillStyle = shine(g, x * W, y * H, s * u, k[j]); heart(g, x * W, y * H, s * u, a); }
}
function stars(g, W, H, u, c, full) {
  const n = Math.max(3, Math.round(W / (150 * u))), q = rng(4);
  for (let i = 0; i <= n; i++) { // stelle appese
    const x = (i / n) * W, l = (40 + q() * 105) * u, r = (15 + q() * 17) * u; g.strokeStyle = mix(c.accent, c.bg, 0.35); g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.stroke();
    g.fillStyle = shine(g, x, l + r, r, i % 3 === 1 ? c.ink : c.accent); star(g, x, l + r, r, q() * 0.4 - 0.2);
  }
  if (full) for (const [x, y, r] of [[0.03, 0.93, 46], [0.09, 0.97, 24], [0.97, 0.92, 50], [0.91, 0.97, 26], [0.02, 0.8, 20], [0.985, 0.78, 20]]) { g.fillStyle = shine(g, x * W, y * H, r * u, c.accent); star(g, x * W, y * H, r * u, x); }
}
function bat(g, x, y, s, col) {
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s * 0.12);
  for (const d of [1, -1]) {
    g.moveTo(x, y - s * 0.1); g.lineTo(x + d * s * 0.08, y - s * 0.3); g.lineTo(x + d * s * 0.16, y - s * 0.12); g.quadraticCurveTo(x + d * s * 0.5, y - s * 0.5, x + d * s, y - s * 0.32);
    g.quadraticCurveTo(x + d * s * 0.82, y - s * 0.08, x + d * s * 0.8, y + s * 0.14); g.quadraticCurveTo(x + d * s * 0.62, y - s * 0.02, x + d * s * 0.46, y + s * 0.18); g.quadraticCurveTo(x + d * s * 0.28, y + s * 0.02, x, y + s * 0.36); g.closePath();
  }
  g.fill();
}
function web(g, x, y, sx, sy, R, col) {
  g.save(); g.translate(x, y); g.scale(sx, sy); g.strokeStyle = col; g.globalAlpha = 0.8; g.lineWidth = R * 0.009; g.beginPath(); const n = 6;
  for (let i = 0; i <= n; i++) { const a = (i / n) * (Math.PI / 2); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
  for (let k = 1; k < 6; k++) for (let i = 0; i < n; i++) { const r = (R * k) / 5.6, a = (i / n) * (Math.PI / 2), b = ((i + 1) / n) * (Math.PI / 2), m = (a + b) / 2; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(Math.cos(m) * r * 0.86, Math.sin(m) * r * 0.86, Math.cos(b) * r, Math.sin(b) * r); }
  g.stroke(); g.restore();
}
function pumpkin(g, x, y, r, col) {
  g.fillStyle = '#4b7a35'; g.fillRect(x - r * 0.09, y - r * 1.05, r * 0.2, r * 0.4);
  for (const [d, w] of [[-0.62, 0.42], [0.62, 0.42], [-0.32, 0.46], [0.32, 0.46], [0, 0.44]]) { g.fillStyle = shine(g, x + d * r, y, r * 0.95, col); g.beginPath(); g.ellipse(x + d * r, y, r * w, r * 0.78, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#2a1206'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * r * 0.2, y - r * 0.08); g.lineTo(x + s * r * 0.58, y - r * 0.12); g.lineTo(x + s * r * 0.42, y - r * 0.42); g.fill(); }
  g.beginPath(); g.moveTo(x - r * 0.62, y + r * 0.12); g.lineTo(x - r * 0.36, y + r * 0.22); g.lineTo(x - r * 0.24, y + r * 0.1); g.lineTo(x, y + r * 0.26); g.lineTo(x + r * 0.24, y + r * 0.1); g.lineTo(x + r * 0.36, y + r * 0.22); g.lineTo(x + r * 0.62, y + r * 0.12); g.quadraticCurveTo(x, y + r * 0.86, x - r * 0.62, y + r * 0.12); g.fill();
}
// Nuvola con il fondo piatto; s = mezza larghezza
function cloud(g, x, y, s) { g.beginPath(); for (const [a, b, r] of [[-0.55, 0, 0.32], [-0.18, -0.24, 0.42], [0.28, -0.14, 0.38], [0.62, 0.03, 0.29]]) { g.moveTo(x + (a + r) * s, y + b * s); g.arc(x + a * s, y + b * s, r * s, 0, TAU); } g.rect(x - 0.6 * s, y - 0.1 * s, 1.25 * s, 0.42 * s); g.fill(); }
function skies(g, W, H, u, c, bottom) {
  const n = Math.max(3, Math.round(W / (230 * u))), q = rng(12);
  for (let i = 0; i <= n; i++) { // nuvole e stelle appese a un filo
    const x = (i / n) * W, l = (45 + q() * 110) * u; g.strokeStyle = mix(c.ink, c.bg, 0.6); g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, l); g.stroke();
    if (i % 2) { g.fillStyle = shine(g, x, l + 22 * u, 24 * u, i % 4 === 1 ? c.accent : '#f3c969'); star(g, x, l + 22 * u, 24 * u, q() * 0.4 - 0.2); } else { g.fillStyle = '#ffffff'; cloud(g, x, l + 26 * u, 62 * u); }
  }
  if (bottom) for (const [x, y, s, a] of [[0.02, 0.985, 190, 1], [0.13, 1.0, 130, 0.85], [0.98, 0.985, 200, 1], [0.87, 1.0, 135, 0.85]]) { g.globalAlpha = a; g.fillStyle = '#ffffff'; cloud(g, x * W, y * H, s * u); g.globalAlpha = 1; }
}
function egg(g, x, y, r, col, a, k) {
  g.save(); g.translate(x, y); g.rotate(a); const p = new Path2D(); p.moveTo(0, -r * 1.28); p.bezierCurveTo(r * 0.72, -r * 1.28, r * 1.02, -r * 0.1, r * 0.98, r * 0.2); p.bezierCurveTo(r * 0.94, r * 1.24, -r * 0.94, r * 1.24, -r * 0.98, r * 0.2); p.bezierCurveTo(-r * 1.02, -r * 0.1, -r * 0.72, -r * 1.28, 0, -r * 1.28);
  g.fillStyle = shine(g, 0, 0, r * 1.25, col); g.fill(p); g.clip(p); g.strokeStyle = g.fillStyle = 'rgba(255,255,255,.88)'; g.lineWidth = r * 0.11;
  for (const y0 of [-0.42, 0.44]) { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo((-1.1 + i * 0.183) * r, (y0 + (i % 2 ? 0.11 : -0.11)) * r); if (k) g.stroke(); else for (let i = 0; i < 6; i++) dot(g, (-0.92 + i * 0.37) * r, y0 * r, r * 0.1); }
  g.fillRect(-r * 1.1, -r * 0.05, r * 2.2, r * 0.1); g.restore();
}
function meadow(g, W, H, u, c) {
  const q = rng(17), k = [c.accent, '#8fc6e8', '#f6cf5f', '#c3a5e4']; let j = 0;
  for (const s of [1, -1]) for (const [x, r, a] of [[52, 46, -0.18], [150, 38, 0.2], [232, 28, -0.1]]) egg(g, s > 0 ? x * u : W - x * u, H - (r * 0.95 + 8) * u, r * u, k[j++ % 4], a * s, j % 2);
  g.lineCap = 'round'; // l'erba è più alta ai lati, così la scritta resta libera
  for (let i = 0; i < W / (5 * u); i++) { const x = q() * W, e = Math.min(x, W - x) / u, h = (e < 330 ? 52 - e * 0.09 : 20) * (0.6 + q() * 0.6) * u; g.strokeStyle = mix(c.deco, q() > 0.5 ? '#ffffff' : '#000000', q() * 0.3); g.lineWidth = (3 + q() * 3) * u; g.beginPath(); g.moveTo(x, H + 4 * u); g.quadraticCurveTo(x, H - h * 0.6, x + (q() - 0.5) * h * 0.8, H - h); g.stroke(); }
}
function stocking(g, x, y, s, col, w, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = shine(g, 0, s * 0.7, s * 1.1, col); g.beginPath(); g.moveTo(-s * 0.3, 0); g.lineTo(s * 0.3, 0); g.lineTo(s * 0.32, s * 0.8); g.bezierCurveTo(s * 0.4, s * 0.95, s * 0.98, s * 0.9, s * 0.98, s * 1.2); g.bezierCurveTo(s * 0.98, s * 1.5, s * 0.3, s * 1.45, 0, s * 1.4); g.bezierCurveTo(-s * 0.36, s * 1.34, -s * 0.34, s * 1.05, -s * 0.3, s * 0.8); g.fill();
  g.fillStyle = w; g.beginPath(); g.roundRect(-s * 0.4, -s * 0.12, s * 0.8, s * 0.32, s * 0.12); g.fill(); g.globalAlpha = 0.9; g.beginPath(); g.ellipse(s * 0.76, s * 1.2, s * 0.2, s * 0.24, 0, 0, TAU); g.fill(); star(g, 0, s * 0.55, s * 0.16, 0); g.restore();
}
function stockings(g, W, u, c) {
  const n = Math.max(2, Math.round(W / (620 * u))), w = W / n, k = ['#b3202a', c.deco, '#2f7a4f', c.accent]; let j = 0;
  for (let i = 0; i < n; i++) {
    const p = line(i * w, 14 * u, (i + 1) * w, 14 * u, 40 * u, 10 * u); g.strokeStyle = mix(c.accent, '#000000', 0.25); g.lineWidth = 5 * u; g.beginPath(); p.forEach(([x, y], z) => (z ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    for (const t of [0.14, 0.38, 0.62, 0.86]) { const [x, y] = p[Math.round(t * (p.length - 1))]; stocking(g, x, y + 8 * u, 46 * u, k[j++ % 4], '#fff4e2', (t - 0.5) * -0.25); }
  }
}
function frond(g, x, y, a, l, u, col) { // foglia di palma
  g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
  for (let i = 2; i <= 17; i++) for (const s of [-1, 1]) { const t = i / 17, z = l * 0.42 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.78)); g.save(); g.translate(l * t, l * 0.16 * t * t); g.rotate(s * (0.95 - 0.45 * t) + 0.12); g.fillStyle = mix(col, s > 0 ? '#ffffff' : '#000000', 0.08 + 0.1 * (i % 2)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(z * 0.5, -l * 0.03, z, 0); g.quadraticCurveTo(z * 0.5, l * 0.03, 0, 0); g.fill(); g.restore(); }
  g.strokeStyle = mix(col, '#ffffff', 0.25); g.lineWidth = 5 * u; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, 0, l, l * 0.16); g.stroke(); g.restore();
}
function jungle(g, W, H, u, c, bottom) {
  const w = mix(c.accent, '#ff5a4a', 0.55);
  for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], ...(bottom ? [[0, H, 1, -1], [W, H, -1, -1]] : [])]) {
    g.save(); g.translate(x, y); g.scale(sx, sy); for (const [a, l] of [[0.05, 330], [1.45, 300], [0.42, 280], [1.05, 260], [0.75, 230]]) frond(g, 0, 0, a, l * u, u, c.deco);
    flower(g, 58 * u, 52 * u, 46 * u, w, '#ffd75e'); flower(g, 128 * u, 24 * u, 28 * u, c.accent, '#c2453a'); flower(g, 24 * u, 128 * u, 26 * u, '#ffffff', c.accent); g.restore();
  }
}
function others(g, W, H, u, c, bottom) {
  const d = c.decor;
  if (d === 'nuvole') skies(g, W, H, u, c, bottom);
  if (d === 'uova') { if (bottom) meadow(g, W, H, u, c); posy(g, 0, 0, 1, 1, u * 0.8, c); posy(g, W, 0, -1, 1, u * 0.8, c); }
  if (d === 'calze') stockings(g, W, u, c);
  if (d === 'tropici') jungle(g, W, H, u * 0.95, c, bottom);
  if (d === 'palloncini') { bunting(g, W, u, c); if (bottom) { balloons(g, 8 * u, H, 1, u, c, true); balloons(g, W - 8 * u, H, -1, u, c, true); } }
  if (d === 'cuori') hearts(g, W, H, u, c, 0.13);
  if (d === 'fiori') { posy(g, 0, 0, 1, 1, u, c); posy(g, W, 0, -1, 1, u, c); if (bottom) { posy(g, 0, H, 1, -1, u, c); posy(g, W, H, -1, -1, u, c); } }
  if (d === 'stelle') stars(g, W, H, u, c, bottom);
  if (d === 'halloween') {
    web(g, 0, 0, 1, 1, 250 * u, c.ink); web(g, W, 0, -1, 1, 210 * u, c.ink);
    const k = mix(c.bg, '#000000', 0.55); for (const [x, y, s] of [[0.2, 0.07, 62], [0.31, 0.045, 36], [0.74, 0.06, 54], [0.83, 0.12, 34], [0.045, 0.36, 32], [0.965, 0.33, 38]]) bat(g, x * W, y * H + 20 * u, s * u, k);
    if (bottom) { pumpkin(g, 70 * u, H - 58 * u, 72 * u, c.accent); pumpkin(g, 172 * u, H - 38 * u, 46 * u, c.accent); pumpkin(g, W - 74 * u, H - 58 * u, 74 * u, c.accent); }
  }
}

// ---------- maglia ----------
const DEER = ['.#..#........', '#.#.#.#......', '.####.#......', '...###.......', '..####.......', '######.......', '####.######.#', '..##########.', '..##########.', '...#########.', '...##....##..', '...#.#...#.#.', '...#.#...#.#.'];
const TREE = ['....#....', '...###...', '....#....', '...###...', '..#####..', '...###...', '..#####..', '.#######.', '....#....', '....#....'];
const SNOW = ['....#....', '.#..#..#.', '..#.#.#..', '...###...', '#########', '...###...', '..#.#.#..', '.#..#..#.', '....#....'];
const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const ZIG = ['#...', '.#.#', '..#.'];
const PIPS = ['#...'];
const tile = (rows, pad) => rows.map((r) => r + '.'.repeat(pad));
const BANDS = [[ZIG, 0, 'accent'], [DEER, 2, 'ink'], [PIPS, 0, 'accent'], [SNOW, 3, 'ink'], [ZIG, 0, 'accent'], [TREE, 3, 'ink'], [PIPS, 0, 'accent'], [HEART, 3, 'ink']];
function pattern(list) { const out = [null]; for (const [m, pad, k] of list) { for (const r of tile(m, pad)) out.push([r, k]); out.push(null); if (m.length > 4) out.push(null); } return out; }
const FULL = pattern(BANDS);
// rowAt(riga, righe totali) dice quale motivo va su quella riga
function knit(g, W, y0, H, s, c, rowAt) {
  const colsN = Math.ceil(W / s / 2) + 1, rows = Math.ceil((H - y0) / (s * 0.9)) + 1, paths = { bg: new Path2D(), ink: new Path2D(), accent: new Path2D() };
  const mid = W / 2, st = (p, x, y) => {
    const m = x + s / 2, a = s * 0.42, b = s * 0.86, e = s * 0.05;
    p.moveTo(x + e, y); p.lineTo(m - e, y + a); p.lineTo(m - e, y + a + b); p.lineTo(x + e, y + b);
    p.moveTo(x + s - e, y); p.lineTo(m + e, y + a); p.lineTo(m + e, y + a + b); p.lineTo(x + s - e, y + b);
  };
  for (let r = 0; r < rows; r++) {
    const m = rowAt(r, rows), y = y0 + r * s * 0.9;
    for (let k = 0; k < colsN; k++) { // k = distanza dal bordo: i due lati sono speculari
      const p = paths[m && m[0][k % m[0].length] === '#' ? m[1] : 'bg'];
      if ((k + 0.5) * s <= mid) { st(p, k * s, y); st(p, W - (k + 1) * s, y); } else if (k * s < mid) st(p, k * s, y);
    }
  }
  g.save(); g.beginPath(); g.rect(0, y0, W, H - y0); g.clip();
  g.fillStyle = mix(c.bg, '#000000', 0.32); g.fillRect(0, y0, W, H - y0);
  for (const k of ['bg', 'ink', 'accent']) { g.fillStyle = c[k]; g.fill(paths[k]); }
  g.restore();
}
const EDGE = tile(ZIG, 0).map((r) => [r, 'accent']);
const edges = (r, n) => EDGE[r] || EDGE[n - 3 - r] || null;

// ---------- foglio ----------
const low = (box, H) => box && box.y > H * 0.55;
// Colore della scritta: sul bosco si scrive in scuro sulla neve
export const onSnow = (c, box, H) => c.decor === 'bosco' && low(box, H);

export function back(g, W, H, c, box) {
  const u = unit(W, H), d = c.decor, area = (W * H) / (u * u);
  g.save();
  if (d === 'ghirlanda' || d === 'bosco' || d === 'luci' || d === 'fuochi' || d === 'halloween' || d === 'stelle' || d === 'palloncini' || d === 'calze' || d === 'tropici' || d === 'uova' || d === 'nuvole') {
    const s = g.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.hypot(W, H) * 0.6);
    s.addColorStop(0, mix(c.bg, '#ffffff', 0.1)); s.addColorStop(1, mix(c.bg, '#000000', 0.22)); g.fillStyle = s; g.fillRect(0, 0, W, H);
  }
  if (d === 'ghirlanda') { g.fillStyle = g.strokeStyle = c.accent; scatter(g, W, H, u, area / 15000, box, (x, y, s, q) => { g.globalAlpha = 0.25 + q() * 0.35; s > 17 * u ? flake(g, x, y, s) : dot(g, x, y, s / 4); }); }
  if (d === 'fiocchi') { g.fillStyle = g.strokeStyle = c.accent; scatter(g, W, H, u, area / 9000, box, (x, y, s, q) => { g.globalAlpha = 0.3 + q() * 0.5; s < 13 * u ? dot(g, x, y, s / 3) : flake(g, x, y, s * 1.15); }); }
  if (d === 'bosco' || d === 'luci') { g.fillStyle = c.ink; scatter(g, W, H, u, area / 7000, box, (x, y, s, q) => { g.globalAlpha = 0.3 + q() * 0.6; dot(g, x, y, s / 6); }); }
  if (d === 'coriandoli' || d === 'fuochi') {
    const cols = [c.accent, c.ink, c.deco];
    scatter(g, W, H, u, area / (d === 'fuochi' ? 14000 : 6500), box, (x, y, s, q) => { g.save(); g.globalAlpha = d === 'fuochi' ? 0.55 : 0.95; g.translate(x, y); g.rotate(q() * 6); g.fillStyle = cols[(q() * 3) | 0]; if (q() > 0.7) dot(g, 0, 0, s / 3.4); else g.fillRect(-s / 2, -s / 5, s, s / 2.5); g.restore(); });
  }
  if (d === 'palloncini') { const k = [c.accent, c.ink, c.deco]; scatter(g, W, H, u, area / 11000, box, (x, y, s, q) => { g.globalAlpha = 0.55; g.fillStyle = k[(q() * 3) | 0]; dot(g, x, y, s / 4); }); }
  if (d === 'calze') { g.fillStyle = c.accent; scatter(g, W, H, u, area / 9000, box, (x, y, s, q) => { g.globalAlpha = 0.25 + q() * 0.5; s > 18 * u ? star(g, x, y, s * 0.4, q()) : dot(g, x, y, s / 7); }); }
  if (d === 'uova') { const k = [c.accent, c.deco, '#ffffff']; scatter(g, W, H, u, area / 15000, box, (x, y, s, q) => { g.globalAlpha = 0.35; g.fillStyle = k[(q() * 3) | 0]; dot(g, x, y, s / 4); }); }
  if (d === 'nuvole') { g.fillStyle = '#ffffff'; scatter(g, W, H, u, area / 60000, box, (x, y, s, q) => { g.globalAlpha = 0.28 + q() * 0.2; cloud(g, x, y, s * 2.6); }); }
  if (d === 'cuori') scatter(g, W, H, u, area / 16000, box, (x, y, s, q) => { g.globalAlpha = 0.18 + q() * 0.25; g.fillStyle = c.accent; heart(g, x, y, s * 0.7, q() - 0.5); });
  if (d === 'stelle' || d === 'halloween') { g.fillStyle = d === 'stelle' ? c.accent : c.ink; scatter(g, W, H, u, area / 13000, box, (x, y, s, q) => { g.globalAlpha = 0.2 + q() * 0.4; if (d === 'stelle' && s > 17 * u) star(g, x, y, s * 0.5, q()); else dot(g, x, y, s / 7); }); }
  if (d === 'maglione') {
    const s = 13 * u, plain = (r) => { const y = r * s * 0.9; return box && y > box.y - s * 1.5 && y < box.y + box.h; };
    knit(g, W, 0, H, s, c, (r, n) => (r > n - 6 ? EDGE[n - 2 - r] || null : plain(r) ? null : FULL[r % FULL.length]));
  }
  g.restore();
}

// Sopra le foto. full = la foto occupa tutto il foglio
export function front(g, W, H, c, box, full) {
  const u = unit(W, H), d = c.decor, q = rng(5);
  g.save();
  if (d === 'ghirlanda') { garland(g, W, u, c); if (low(box, H) || !box) { sprig(g, -4 * u, H + 6 * u, 1, u, c, q); sprig(g, W + 4 * u, H + 6 * u, -1, u, c, q); } }
  if (d === 'luci') lights(g, W, u, c);
  if (d === 'bosco') {
    const y = low(box, H) ? box.y + 2 * u : H - 46 * u;
    woods(g, W, H, y, u, c, 235); mound(g, W, H, y, u, c.ink);
    g.fillStyle = '#fff'; const n = rng(9); for (let i = 0; i < 70; i++) { const x = n() * W, z = n() * y; if (z > 90 * u && Math.min(x, W - x) > W * 0.13) continue; g.globalAlpha = 0.5 + n() * 0.5; dot(g, x, z, (2 + n() * 4) * u); } // non sui volti
  }
  if (d === 'fuochi') {
    burst(g, W * 0.07, 110 * u, 170 * u, c.accent, c.ink); burst(g, W * 0.94, 90 * u, 210 * u, c.deco, c.ink);
    burst(g, W * 0.035, H - 70 * u, 110 * u, c.deco, c.ink); burst(g, W * 0.965, H - 80 * u, 130 * u, c.accent, c.ink);
  }
  others(g, W, H, u * 0.85, c, low(box, H) || !box);
  if (d === 'fiocchi' && full) { g.fillStyle = g.strokeStyle = '#fff'; const n = rng(31); for (let i = 0; i < 40; i++) { const x = n() * W, y = n() * H, e = Math.min(x, W - x) / W; if (e < 0.16 || y < H * 0.1) { g.globalAlpha = 0.85; flake(g, x, y, (12 + n() * 22) * u); } } }
  if (d === 'coriandoli' && full) { const n = rng(31), k = [c.accent, c.ink, c.deco, c.bg]; for (let i = 0; i < 90; i++) { const x = n() * W, y = n() * n() * H * 0.4; g.save(); g.translate(x, y); g.rotate(n() * 6); g.fillStyle = k[i % 4]; g.fillRect(-9 * u, -4 * u, 18 * u, 8 * u); g.restore(); } }
  if (d === 'maglione' && full && box) knit(g, W, box.y - 16 * u, H, 13 * u, c, (r) => EDGE[r - 1] || null);
  g.restore();
}

// ---------- schermate degli ospiti ----------
export function scene(g, W, H, c, home) {
  const u = (H / 1000) * 0.95, d = c.decor;
  g.clearRect(0, 0, W, H);
  if (!home && d !== 'maglione') back(g, W, H, c, { x: W * 0.1, y: H * 0.14, w: W * 0.8, h: H * 0.72 });
  g.save();
  if (d === 'maglione') { const s = 15 * u; if (home) knit(g, W, H * 0.49, H, s, c, (r) => EDGE[r] || null); else knit(g, W, 0, H, s, c, edges); }
  if (d === 'ghirlanda') { garland(g, W, u, c); const q = rng(5); sprig(g, -4 * u, H + 6 * u, 1, u * 1.4, c, q); sprig(g, W + 4 * u, H + 6 * u, -1, u * 1.4, c, q); }
  if (d === 'luci') lights(g, W, u, c);
  if (d === 'bosco') { woods(g, W, H, H - 40 * u, u, c, 330); mound(g, W, H, H - 40 * u, u, c.ink); }
  others(g, W, H, u, c, true);
  if (d === 'fuochi') {
    const e = home ? 0.09 : 0.03; // sulle altre schermate resta spazio per foto e QR
    burst(g, W * e, H * 0.17, 170 * u, c.accent, c.ink); burst(g, W * (1 - e), H * 0.12, 200 * u, c.deco, c.ink); burst(g, W * 0.03, H * 0.9, 120 * u, c.deco, c.ink); burst(g, W * 0.98, H * 0.92, 140 * u, c.accent, c.ink);
  }
  g.restore();
}
