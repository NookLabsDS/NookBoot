// Decorazioni disegnate dal programma: seguono i colori scelti e si adattano a ogni formato.
export const DECOR = {
  ghirlanda: 'Ghirlanda con palline', maglione: 'Maglione di Natale', bosco: 'Bosco innevato', luci: 'Fili di luci',
  fuochi: 'Fuochi d\'artificio', fiocchi: 'Fiocchi di neve', coriandoli: 'Coriandoli', nessuna: 'Nessuna',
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
  if (d === 'ghirlanda' || d === 'bosco' || d === 'luci' || d === 'fuochi') {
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
  if (d === 'fuochi') {
    const e = home ? 0.09 : 0.03; // sulle altre schermate resta spazio per foto e QR
    burst(g, W * e, H * 0.17, 170 * u, c.accent, c.ink); burst(g, W * (1 - e), H * 0.12, 200 * u, c.deco, c.ink); burst(g, W * 0.03, H * 0.9, 120 * u, c.deco, c.ink); burst(g, W * 0.98, H * 0.92, 140 * u, c.accent, c.ink);
  }
  g.restore();
}
