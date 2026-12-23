// Effetti che seguono il viso. Il viso si trova sul PC con MediaPipe (ui/viso, licenza Apache 2.0): nessuna immagine esce dal photobooth.
// I disegni usano come misura la larghezza del viso = 100. Punti di partenza: testa = attaccatura dei capelli, occhi = fra gli occhi, naso = punta, baffi = sotto il naso, bocca = centro, mento = punta.
const TAU = Math.PI * 2;
const P = (d) => new Path2D(d);
const lin = (g, x0, y0, x1, y1, ...s) => { const l = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c)); return l; };
const rad = (g, x, y, r, ...s) => { const l = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r); s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c)); return l; };
const fill = (g, c, d) => { g.fillStyle = c; g.fill(typeof d === 'string' ? P(d) : d); };
const line = (g, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(P(d)); };
const ball = (g, x, y, r, ...s) => { g.fillStyle = rad(g, x, y, r, ...s); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const oval = (g, x, y, a, b, c, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); };
const both = (g, fn) => { for (const s of [1, -1]) { g.save(); g.scale(s, 1); fn(s); g.restore(); } };
const HEART = 'M0 9C-15 -1 -9 -12 0 -5C9 -12 15 -1 0 9Z';
const star = (n, R, r) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = (i / n) * Math.PI - Math.PI / 2, k = i % 2 ? r : R; d += `${i ? 'L' : 'M'}${(Math.cos(a) * k).toFixed(2)} ${(Math.sin(a) * k).toFixed(2)}`; } return d + 'Z'; };
const at = (g, x, y, k, a, fn) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); fn(); g.restore(); };
// pelliccia bianca: tanti ciuffi tondi lungo una riga
const fur = (g, x0, y0, x1, y1, bow, r) => { for (let p = 0; p < 2; p++) for (let i = 0; i <= 15; i++) { const t = i / 15, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + bow * 4 * t * (1 - t) + (i % 2 ? 1.6 : -1.6); if (p) ball(g, x, y - 1, r * 0.86, '#ffffff', '#fbfbfd', '#e3e7ef'); else oval(g, x, y + 1.5, r, r, 'rgba(90,100,125,.35)'); } };
const lens = (g, d, c1, c2) => { fill(g, lin(g, 0, -18, 0, 18, c1, c2), d); g.save(); g.clip(P(d)); g.globalAlpha = 0.3; fill(g, '#fff', 'M8 -20L20 -20L4 20L-8 20Z'); fill(g, '#fff', 'M26 -20L30 -20L14 20L10 20Z'); g.restore(); };
const arms = (g, c, x = 44, y = -4) => both(g, () => line(g, c, 3, `M${x} ${y}L54 ${y - 1}`));

const flower = (g, x, y, r, col) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; oval(g, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.42, i % 2 ? col : col + 'dd', a); } ball(g, x, y, r * 0.32, '#fff3b0', '#f0b429'); };
const cone = (g, base, dots) => { fill(g, lin(g, -30, 0, 30, 0, ...base), 'M0 -98L34 -8Q0 6 -34 -8Z'); g.save(); g.clip(P('M0 -98L34 -8Q0 6 -34 -8Z')); dots.forEach((c, i) => { for (let k = 0; k < 6; k++) oval(g, -28 + ((k * 17 + i * 9) % 60), -84 + ((k * 23 + i * 31) % 84), 4, 4, c); }); g.restore(); };
const ears = (g, out, inn, d, e) => both(g, () => { fill(g, out, d); fill(g, inn, e); });

export const EFFECTS = {
  // ---------- testa ----------
  babbo: { n: 'Cappello di Babbo Natale', s: 'testa', t: ['natale'], d: (g) => {
    fill(g, lin(g, -50, -90, 60, 0, '#f04a4a', '#cf1f2b', '#8f101c'), 'M-58 -6C-54 -62 -22 -100 18 -96C52 -92 76 -62 82 -26C70 -44 58 -50 48 -48C56 -34 58 -18 58 -6Z');
    line(g, 'rgba(90,0,10,.35)', 2.5, 'M48 -48C36 -60 20 -66 4 -64M50 -30C40 -40 30 -44 20 -44'); ball(g, 83, -18, 13, '#ffffff', '#f6f7fb', '#d5dae6'); fur(g, -62, -6, 62, -6, -7, 11); } },
  elfo: { n: 'Cappello da elfo', s: 'testa', t: ['natale'], d: (g) => {
    fill(g, lin(g, -40, -90, 50, 0, '#4fc27a', '#1f8a4c', '#0e5a30'), 'M-56 -6C-46 -52 -20 -92 14 -108C10 -86 38 -60 56 -6Z'); for (const [a, b] of [[-34, -40], [-12, -74], [16, -50], [30, -26], [-8, -34]]) at(g, a, b, 0.5, 0.2, () => fill(g, '#ffe08a', star(5, 11, 5)));
    fill(g, lin(g, 0, -20, 0, 8, '#f24b4b', '#a81623'), 'M-60 -14L-48 -2L-36 -14L-24 2L-12 -14L0 4L12 -14L24 2L36 -14L48 -2L60 -14L60 -20Q0 -34 -60 -20Z'); ball(g, 14, -108, 9, '#fff6c9', '#f3c13a', '#a87508');
    both(g, () => { fill(g, lin(g, 50, 30, 84, 20, '#f2b692', '#d98f6c'), 'M50 28C62 14 80 12 92 2C90 26 76 50 54 54Z'); fill(g, 'rgba(160,80,60,.45)', 'M58 32C66 22 76 20 83 14C80 30 70 42 58 46Z'); }); } },
  renna: { n: 'Corna da renna', s: 'testa', t: ['natale'], d: (g) => {
    both(g, () => { line(g, '#6b4023', 8, 'M26 -14C30 -40 46 -58 44 -92'); line(g, '#6b4023', 6.5, 'M36 -44C52 -50 62 -58 64 -76M44 -68C34 -76 30 -84 30 -98'); line(g, '#9a6237', 3, 'M27 -18C31 -42 45 -58 43 -90'); fill(g, lin(g, 40, -20, 70, 0, '#a86f42', '#7a4a28'), 'M44 -10C56 -30 76 -32 88 -24C82 -8 64 2 48 2Z'); fill(g, '#efb9a6', 'M54 -10C62 -20 74 -22 80 -19C75 -11 64 -5 55 -4Z'); });
    line(g, '#c8232f', 6, 'M-46 -8Q0 -28 46 -8'); for (const x of [-24, 0, 24]) ball(g, x, -14 - (x ? 0 : 3), 5.5, '#fff3b8', '#f0b92e', '#a87508'); } },
  albero: { n: 'Albero in testa', s: 'testa', t: ['natale'], d: (g) => {
    for (const [y, w, h] of [[-4, 50, 46], [-34, 38, 42], [-62, 26, 38]]) fill(g, lin(g, -w, y - h, w, y, '#46b46d', '#1d7a43', '#0d4c29'), `M0 ${y - h}L${w} ${y}Q${w * 0.5} ${y + 8} 0 ${y + 2}Q${-w * 0.5} ${y + 8} ${-w} ${y}Z`);
    line(g, '#ffe08a', 2.5, 'M-34 -18Q0 0 32 -24M-24 -46Q0 -32 22 -52M-14 -74Q0 -64 13 -78'); for (const [x, y, c] of [[-30, -8, '#e63946'], [6, -6, '#ffd166'], [32, -10, '#5aa9e6'], [-16, -38, '#ffd166'], [18, -40, '#e63946'], [-6, -64, '#5aa9e6'], [10, -72, '#ffd166']]) ball(g, x, y, 5, '#fff', c, c);
    at(g, 0, -103, 1, 0, () => fill(g, lin(g, 0, -14, 0, 14, '#fff3b0', '#f0b429'), star(5, 15, 6.5))); } },
  festa: { n: 'Cappellino da festa', s: 'testa', t: ['compleanno', 'festa'], d: (g) => { cone(g, ['#ff8fb1', '#ff5d8f', '#c9326a'], ['#ffe066', '#4fd1c5', '#ffffff']); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, ['#ffe066', '#4fd1c5', '#ffffff'][i % 3], 4, `M0 -98L${Math.cos(a) * 15} ${-98 + Math.sin(a) * 15}`); } for (let i = 0; i <= 8; i++) ball(g, -34 + i * 8.5, -6 + 6 * Math.sin((i / 8) * Math.PI), 5.5, '#fff', '#ffe066', '#e5b80b'); } },
  corona: { n: 'Corona', s: 'testa', t: ['compleanno', 'festa', 'capodanno'], d: (g) => {
    fill(g, lin(g, -50, -60, 50, 0, '#fff0a6', '#f2bd36', '#b97a0c'), 'M-52 -4L-60 -58L-32 -34L-20 -70L0 -38L20 -70L32 -34L60 -58L52 -4Q0 10 -52 -4Z'); fill(g, 'rgba(120,70,0,.35)', 'M-52 -4L-54 -16Q0 -2 54 -16L52 -4Q0 10 -52 -4Z');
    for (const [x, y, c] of [[-60, -60, '#e63946'], [-20, -72, '#4ea8de'], [20, -72, '#4ea8de'], [60, -60, '#e63946']]) ball(g, x, y, 6, '#fff', c, c); for (const [x, y, c] of [[0, -12, '#e63946'], [-28, -16, '#2ec4b6'], [28, -16, '#2ec4b6']]) ball(g, x, y, 6.5, '#fff', c, c); } },
  torta: { n: 'Torta con candeline', s: 'testa', t: ['compleanno'], d: (g) => {
    fill(g, lin(g, -44, 0, 44, 0, '#ffd3e0', '#ff9dbb', '#e0688f'), 'M-46 -48L46 -48L46 -8Q0 8 -46 -8Z'); fill(g, '#fffaf2', 'M-50 -50Q0 -64 50 -50L50 -36Q44 -22 38 -36Q31 -18 24 -36Q16 -26 8 -36Q0 -14 -8 -36Q-16 -24 -24 -36Q-31 -20 -38 -36Q-44 -26 -50 -36Z');
    for (const [x, c] of [[-26, '#4fd1c5'], [0, '#ffe066'], [26, '#8f7cf0']]) { fill(g, c, `M${x - 3.5} -82h7v28h-7Z`); fill(g, lin(g, 0, -100, 0, -82, '#fff7c2', '#ffb02e', '#ff7a1a'), `M${x} -102C${x + 8} -92 ${x + 5} -83 ${x} -83C${x - 5} -83 ${x - 8} -92 ${x} -102Z`); } for (let i = 0; i < 7; i++) ball(g, -36 + i * 12, -12 + 5 * Math.sin((i / 6) * Math.PI), 4, '#fff', '#fffaf2', '#f1dfd0'); } },
  cilindro: { n: 'Cilindro', s: 'testa', t: ['matrimonio', 'capodanno', 'festa'], d: (g) => { fill(g, lin(g, -44, 0, 44, 0, '#15161b', '#4a4d59', '#1a1b21', '#0b0b0e'), 'M-42 -92Q0 -102 42 -92L38 -12Q0 0 -38 -12Z'); fill(g, lin(g, -40, 0, 40, 0, '#8f1420', '#e23a4a', '#8f1420'), 'M-39.500 -30Q0 -18 39.500 -30L38 -12Q0 0 -38 -12Z'); fill(g, lin(g, -70, 0, 70, 0, '#0d0e12', '#454854', '#0d0e12'), 'M-72 -14C-50 -8 -40 -14 -38 -14Q0 -2 38 -14C40 -14 50 -8 72 -14C64 8 -64 8 -72 -14Z'); } },
  velo: { n: 'Velo da sposa', s: 'testa', t: ['matrimonio'], d: (g) => {
    both(g, () => { fill(g, lin(g, 30, -40, 90, 120, 'rgba(255,255,255,.85)', 'rgba(255,255,255,.35)'), 'M0 -44C44 -48 66 -20 70 30C74 80 84 120 98 150C70 150 58 110 56 60C54 20 40 -10 0 -18Z'); line(g, 'rgba(255,255,255,.7)', 1.5, 'M10 -36C48 -34 62 0 64 50C66 100 74 130 86 150'); });
    line(g, '#dfe3ea', 3, 'M-46 -8Q0 -40 46 -8'); for (let i = 0; i < 9; i++) { const t = i / 8, x = -44 + 88 * t, y = -8 - 64 * t * (1 - t); ball(g, x, y - 3, i % 2 ? 4 : 6.5, '#fff', '#f3f4f8', '#c8cedb'); } } },
  fiori: { n: 'Coroncina di fiori', s: 'testa', t: ['matrimonio', 'battesimo', 'amore'], d: (g) => {
    const c = ['#f7a8b8', '#ffffff', '#f4c06a', '#e88fa8', '#d9b8f0']; line(g, '#5f8f5a', 4, 'M-58 0Q0 -44 58 0'); for (let i = 0; i <= 14; i++) { const t = i / 14, x = -58 + 116 * t, y = -88 * t * (1 - t); oval(g, x, y - 6, 8, 3.4, i % 2 ? '#6fa368' : '#4f8250', i); } for (let i = 0; i <= 8; i++) { const t = i / 8; flower(g, -56 + 112 * t, -86 * t * (1 - t), i % 2 ? 9 : 13, c[i % 5]); } } },
  tocco: { n: 'Tocco da laurea', s: 'testa', t: ['laurea'], d: (g) => {
    fill(g, lin(g, -40, 0, 40, 0, '#14151a', '#3b3e49', '#14151a'), 'M-46 -34L46 -34L46 -6Q0 10 -46 -6Z'); fill(g, lin(g, -80, -70, 80, -30, '#4a4d5a', '#1c1d24', '#0d0e12'), 'M0 -70L82 -44L0 -18L-82 -44Z'); line(g, '#e6b84c', 2.6, 'M0 -44Q40 -42 62 -34L64 6'); fill(g, lin(g, 58, 4, 70, 30, '#ffe08a', '#c98f1a'), 'M59 4h10l3 28h-16Z'); ball(g, 0, -45, 4.5, '#fff0b8', '#e6b84c', '#9b6c0c'); } },
  alloro: { n: 'Corona d\'alloro', s: 'testa', t: ['laurea'], d: (g) => {
    both(g, () => { for (let i = 0; i < 9; i++) { const t = i / 8, x = 60 - 56 * t, y = 6 - 42 * Math.sin((t * Math.PI) / 2); oval(g, x + 3, y - 7, 11, 4.6, i % 2 ? '#4c8a4a' : '#2f6b36', -1 - t * 0.6); oval(g, x - 4, y + 4, 10, 4.2, i % 2 ? '#79b06c' : '#5a9a55', -0.4 - t * 0.5); if (i % 3 === 1) ball(g, x, y - 2, 3.6, '#ff9a8f', '#d62839', '#8c1220'); } });
    fill(g, lin(g, 0, -46, 0, -26, '#f04a4a', '#a81623'), 'M0 -36C-16 -50 -26 -44 -24 -34C-24 -24 -14 -24 0 -36C16 -50 26 -44 24 -34C24 -24 14 -24 0 -36Z'); } },
  strega: { n: 'Cappello da strega', s: 'testa', t: ['halloween'], d: (g) => {
    fill(g, lin(g, -40, 0, 50, 0, '#2c1a45', '#5b3a8c', '#1c0f30'), 'M-42 -14C-30 -50 -14 -86 14 -116C22 -112 34 -108 42 -96C30 -98 24 -92 26 -80C30 -54 38 -32 42 -14Q0 2 -42 -14Z'); fill(g, lin(g, -40, 0, 40, 0, '#d96a0b', '#ff9a2e', '#b85206'), 'M-42 -14L-36 -30Q0 -16 38 -30L42 -14Q0 2 -42 -14Z');
    line(g, '#ffe08a', 4, 'M-9 -23h18v14h-18Z'); fill(g, lin(g, -80, 0, 80, 0, '#190d2b', '#4b2f75', '#190d2b'), 'M-86 -10C-60 -14 -46 -18 -42 -15Q0 1 42 -15C46 -18 60 -14 86 -10C66 14 -66 14 -86 -10Z'); } },
  diavolo: { n: 'Corna da diavolo', s: 'testa', t: ['halloween', 'festa'], d: (g) => { both(g, () => { fill(g, lin(g, 26, -60, 60, 0, '#ff7a5c', '#d3202b', '#6f0a14'), 'M24 -6C22 -30 34 -44 54 -66C62 -40 58 -18 44 -2Q34 4 24 -6Z'); line(g, 'rgba(80,0,10,.4)', 2, 'M27 -16Q38 -10 49 -13M31 -29Q42 -24 54 -30'); }); } },
  zucca: { n: 'Zucca in testa', s: 'testa', t: ['halloween'], d: (g) => {
    fill(g, '#4b7a35', 'M-5 -72C-8 -90 4 -96 14 -98L18 -90C8 -88 7 -80 8 -70Z'); for (const [x, w] of [[-34, 22], [34, 22], [-17, 24], [17, 24], [0, 23]]) oval(g, x, -40, w, 34, rad(g, x, -40, 44, '#ffc06a', '#ff8a1f', '#b8500a'));
    both(g, () => fill(g, '#3a1606', 'M8 -44L26 -48L20 -62Z')); fill(g, '#3a1606', 'M-28 -32L-18 -28L-12 -33L0 -26L12 -33L18 -28L28 -32Q0 -4 -28 -32Z'); } },
  gatto: { n: 'Orecchie da gatto', s: 'testa', t: ['festa', 'halloween', 'compleanno'], d: (g) => { line(g, '#1c1d24', 5, 'M-52 6Q0 -44 52 6'); ears(g, lin(g, 0, -60, 0, 0, '#3b3e49', '#14151a'), '#f3a6b8', 'M16 -18L48 -64L58 -4Q36 -18 16 -18Z', 'M28 -21L46 -48L51 -13Q40 -20 28 -21Z'); } },
  coniglio: { n: 'Orecchie da coniglio', s: 'testa', t: ['festa', 'compleanno', 'battesimo'], d: (g) => { ears(g, lin(g, 0, -120, 0, 0, '#ffffff', '#f3eef2', '#cfc6d0'), '#f7b3c4', 'M10 -10C0 -60 14 -116 32 -118C50 -114 48 -56 34 -8Z', 'M18 -18C12 -60 20 -102 31 -104C41 -100 40 -58 29 -16Z'); line(g, '#ffffff', 6, 'M-50 4Q0 -34 50 4'); } },
  aureola: { n: 'Aureola', s: 'testa', t: ['battesimo', 'natale', 'amore'], d: (g) => { g.save(); g.shadowColor = '#ffe27a'; g.shadowBlur = 30; g.strokeStyle = '#ffd84d'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, -62, 42, 12, 0, 0, TAU); g.stroke(); g.restore(); g.strokeStyle = '#fff8d6'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -63, 42, 12, 0, 0, TAU); g.stroke(); } },
  cowboy: { n: 'Cappello da cowboy', s: 'testa', t: ['festa'], d: (g) => { fill(g, lin(g, -44, -60, 44, 0, '#c98f55', '#96602f', '#5f3916'), 'M-42 -12C-44 -50 -36 -78 -18 -76Q0 -62 18 -76C36 -78 44 -50 42 -12Q0 2 -42 -12Z'); fill(g, '#3f2410', 'M-43 -26Q0 -10 43 -26L42 -12Q0 2 -42 -12Z'); fill(g, lin(g, 0, -30, 0, 14, '#d6a067', '#7d4d22'), 'M-94 -34C-82 -16 -60 -14 -42 -14Q0 0 42 -14C60 -14 82 -16 94 -34C92 -4 52 14 0 12C-52 14 -92 -4 -94 -34Z'); } },
  pirata: { n: 'Cappello da pirata', s: 'testa', t: ['festa', 'compleanno', 'halloween'], d: (g) => {
    const d = 'M-78 -6C-60 -26 -52 -50 -30 -66Q0 -92 30 -66C52 -50 60 -26 78 -6Q0 -30 -78 -6Z'; fill(g, lin(g, 0, -80, 0, 0, '#3a3c47', '#121317'), d); line(g, '#e6b84c', 3.5, 'M-78 -6C-60 -26 -52 -50 -30 -66Q0 -92 30 -66C52 -50 60 -26 78 -6'); line(g, '#fff', 4.5, 'M-17 -30L17 -46M17 -30L-17 -46'); oval(g, 0, -48, 12, 11, '#fff'); fill(g, '#fff', 'M-7 -42h14v9h-14Z'); oval(g, -4.500, -48, 3.2, 3.8, '#121317'); oval(g, 4.5, -48, 3.2, 3.8, '#121317'); } },
  chef: { n: 'Cappello da cuoco', s: 'testa', t: ['festa'], d: (g) => { for (const [x, y, r] of [[-34, -62, 24], [34, -62, 24], [-12, -78, 27], [16, -78, 26], [0, -56, 30]]) ball(g, x, y, r, '#ffffff', '#fbfbfd', '#dde1ea'); fill(g, lin(g, -42, 0, 42, 0, '#e2e6ee', '#ffffff', '#d5dae4'), 'M-42 -52L42 -52L40 -6Q0 8 -40 -6Z'); line(g, 'rgba(120,130,150,.35)', 1.6, 'M-22 -46L-21 -4M0 -46L0 0M22 -46L21 -4'); } },
  cuori: { n: 'Cerchietto con cuori', s: 'testa', t: ['amore', 'matrimonio'], d: (g) => { line(g, '#c81d4a', 5, 'M-52 6Q0 -44 52 6'); both(g, () => { line(g, '#c9ccd6', 2.4, 'M24 -16L36 -52'); at(g, 39, -64, 1.8, 0.25, () => fill(g, rad(g, 0, 0, 14, '#ffb3c6', '#ff3b6b', '#b50f3c'), HEART)); }); } },
  // ---------- occhi ----------
  sole: { n: 'Occhiali da sole', s: 'occhi', t: ['festa', 'compleanno'], d: (g) => { arms(g, '#111', 44, -8); both(g, () => { const d = 'M5 -12C18 -16 38 -16 46 -12C48 6 40 17 26 17C12 17 6 6 5 -12Z'; lens(g, d, '#1b1d26', '#4b5168'); line(g, '#0c0d11', 3.4, d); }); line(g, '#0c0d11', 4, 'M-6 -10Q0 -14 6 -10'); } },
  cuoriocchi: { n: 'Occhiali a cuore', s: 'occhi', t: ['amore', 'matrimonio', 'compleanno'], d: (g) => { arms(g, '#e11d48'); both(g, () => { const d = 'M25 21C-2 4 4 -19 25 -9C46 -19 52 4 25 21Z'; lens(g, d, '#ff7aa0', '#ff2f63'); line(g, '#d4123f', 3.8, d); }); line(g, '#d4123f', 4, 'M-6 -5Q0 -9 6 -5'); } },
  stelleocchi: { n: 'Occhiali a stella', s: 'occhi', t: ['compleanno', 'capodanno', 'festa'], d: (g) => { arms(g, '#e0a010', 46); both(g, () => at(g, 26, 0, 1, 0, () => { const d = star(5, 25, 12.5); lens(g, d, '#ffd84d', '#ff9f1c'); line(g, '#f7b801', 3.8, d); })); line(g, '#f7b801', 4, 'M-6 -4Q0 -8 6 -4'); } },
  tondi: { n: 'Occhialini tondi', s: 'occhi', t: ['laurea', 'festa', 'natale'], d: (g) => { arms(g, '#c79a3a', 43, -2); both(g, () => { const d = 'M42 0A18 18 0 1 1 6 0A18 18 0 1 1 42 0Z'; g.save(); g.globalAlpha = 0.22; lens(g, d, '#dff1ff', '#9cc9ee'); g.restore(); line(g, '#d9ab45', 3, d); }); line(g, '#d9ab45', 3, 'M-7 -3Q0 -10 7 -3'); } },
  pixel: { n: 'Occhiali pixel', s: 'occhi', t: ['festa', 'laurea'], d: (g) => { g.fillStyle = '#0b0b0e'; g.fillRect(-54, -12, 108, 7); for (const x of [-46, 6]) { g.fillRect(x, -12, 40, 14); g.fillRect(x + 5, 2, 30, 5); g.fillRect(x + 10, 7, 20, 5); } g.fillStyle = '#fff'; for (const x of [-41, 11]) for (const [a, b] of [[0, -5], [5, 0], [10, 5], [10, -5], [15, 0]]) g.fillRect(x + a, b - 2, 5, 5); } },
  neve: { n: 'Occhiali con fiocchi di neve', s: 'occhi', t: ['natale'], d: (g) => { arms(g, '#5aa9e6'); both(g, () => { g.save(); g.globalAlpha = 0.35; ball(g, 25, 0, 17, '#ffffff', '#bfe3fb', '#7cc0ee'); g.restore(); for (let i = 0; i < 6; i++) at(g, 25, 0, 1, (i * Math.PI) / 3, () => line(g, i % 2 ? '#eaf6ff' : '#fff', 3.4, 'M0 -14L0 -25M-5 -24L0 -19L5 -24')); g.strokeStyle = '#5aa9e6'; g.lineWidth = 3.4; g.beginPath(); g.arc(25, 0, 16, 0, TAU); g.stroke(); }); line(g, '#5aa9e6', 3.6, 'M-9 -3Q0 -9 9 -3'); } },
  alberiocchi: { n: 'Occhiali con alberelli', s: 'occhi', t: ['natale'], d: (g) => { arms(g, '#c8232f'); both(g, () => { const d = 'M42 1A17 17 0 1 1 8 1A17 17 0 1 1 42 1Z'; g.save(); g.globalAlpha = 0.3; lens(g, d, '#fff', '#cfe9d6'); g.restore(); line(g, '#c8232f', 4.5, d); at(g, 32, -26, 0.36, 0.15, () => { for (const [y, w, h] of [[26, 44, 40], [4, 32, 36], [-16, 22, 32]]) fill(g, lin(g, -w, 0, w, 0, '#46b46d', '#14693a'), `M0 ${y - h}L${w} ${y}L${-w} ${y}Z`); at(g, 0, -50, 1, 0, () => fill(g, '#ffd84d', star(5, 13, 6))); }); }); line(g, '#c8232f', 4, 'M-8 -2Q0 -8 8 -2'); } },
  veneziana: { n: 'Maschera veneziana', s: 'occhi', t: ['capodanno', 'festa', 'matrimonio'], d: (g) => {
    const d = new Path2D('M0 -12C14 -26 44 -30 62 -24C60 0 50 22 28 22C14 22 6 14 0 8C-6 14 -14 22 -28 22C-50 22 -60 0 -62 -24C-44 -30 -14 -26 0 -12Z'); both(g, () => 0); for (const s of [1, -1]) d.addPath(P('M42 0C38 10 16 10 9 2C15 -8 34 -10 42 0Z'), new DOMMatrix([s, 0, 0, 1, 0, 0])); g.fillStyle = lin(g, -60, -20, 60, 20, '#5b1a7a', '#a23bbd', '#4a1266'); g.fill(d, 'evenodd'); g.strokeStyle = '#f2c14e'; g.lineWidth = 2.6; g.stroke(d);
    ball(g, 0, -13, 5, '#fff', '#ff5d8f', '#a81648'); at(g, 56, -26, 1, 0.5, () => { for (const [a, c] of [[-0.5, '#f2c14e'], [0, '#e35ac0'], [0.5, '#7a3bd1']]) at(g, 0, 0, 1, a, () => { fill(g, c, 'M0 0C-12 -16 -10 -42 2 -56C12 -40 10 -16 0 0Z'); line(g, 'rgba(255,255,255,.6)', 1.2, 'M0 -2L1 -50'); }); }); } },
  tigre: { n: 'Maschera da supereroe', s: 'occhi', t: ['compleanno', 'halloween'], d: (g) => { const d = new Path2D('M0 -14C20 -22 42 -24 60 -14C58 6 44 18 26 17C14 16 6 10 0 8C-6 10 -14 16 -26 17C-44 18 -58 6 -60 -14C-42 -24 -20 -22 0 -14Z'); for (const s of [1, -1]) d.addPath(P('M41 -4C38 8 18 10 9 1C16 -7 32 -11 41 -4Z'), new DOMMatrix([s, 0, 0, 1, 0, 0])); g.fillStyle = lin(g, 0, -20, 0, 18, '#ff5a4d', '#c4121f', '#7d0812'); g.fill(d, 'evenodd'); g.strokeStyle = '#4d050c'; g.lineWidth = 2; g.stroke(d); } },
  // ---------- naso ----------
  nasorosso: { n: 'Naso rosso', s: 'naso', t: ['natale', 'compleanno', 'festa'], d: (g) => { ball(g, 0, -1, 13, '#ff9a8f', '#e81e2b', '#8f0a14'); oval(g, -4, -6, 3.4, 2.2, 'rgba(255,255,255,.85)', -0.5); } },
  cane: { n: 'Musetto da cane', s: 'naso', t: ['compleanno', 'festa'], d: (g) => { oval(g, 0, -1, 15, 10.5, rad(g, 0, -2, 17, '#6a5a55', '#2a211f', '#100b0a')); oval(g, -5, -5, 4, 2, 'rgba(255,255,255,.55)', -0.3); at(g, 0, 28, 1, 0, () => { fill(g, lin(g, 0, 0, 0, 34, '#ff8fa3', '#f0506e'), 'M-10 0L10 0C13 18 10 32 0 33C-10 32 -13 18 -10 0Z'); line(g, 'rgba(160,20,50,.5)', 1.8, 'M0 3L0 22'); }); } },
  micio: { n: 'Nasino e baffi da gatto', s: 'naso', t: ['festa', 'halloween', 'compleanno'], d: (g) => { fill(g, lin(g, 0, -6, 0, 7, '#ffb1c2', '#ef6a8b'), 'M-9 -5Q0 -9 9 -5Q7 5 0 8Q-7 5 -9 -5Z'); both(g, () => { for (const [y, e] of [[4, -4], [9, 9], [14, 22]]) line(g, '#24252d', 1.9, `M18 ${y}Q36 ${y - 2} 54 ${e}`); }); } },
  carota: { n: 'Naso da pupazzo di neve', s: 'naso', t: ['natale'], d: (g) => { fill(g, lin(g, 0, -9, 0, 12, '#ffb35c', '#f57c14', '#b54d04'), 'M-9 -7C-2 -13 8 -10 12 -6L54 12L6 10C-6 10 -14 2 -9 -7Z'); line(g, 'rgba(140,55,0,.5)', 1.5, 'M12 -5Q10 -1 11 3M24 0Q22 4 23 7M35 5Q34 8 34 9'); } },
  // ---------- baffi e barbe ----------
  manubrio: { n: 'Baffi a manubrio', s: 'baffi', t: ['festa', 'matrimonio', 'compleanno'], d: (g) => { both(g, () => { fill(g, lin(g, 0, -6, 0, 12, '#5b3a22', '#2a180c'), 'M0 0C8 -8 20 -4 28 2C36 8 46 6 50 -4C49 -8 45 -8 44 -5C48 -16 58 -8 54 2C48 16 32 16 20 12C10 10 3 8 0 5Z'); line(g, 'rgba(255,220,180,.25)', 1.2, 'M4 1C14 -3 24 6 38 8'); }); } },
  folti: { n: 'Baffoni', s: 'baffi', t: ['festa', 'natale'], d: (g) => { both(g, () => { fill(g, lin(g, 0, -8, 0, 20, '#4a4d59', '#121317'), 'M0 -3C10 -10 26 -6 34 6C38 12 38 18 36 22C28 16 12 14 0 11Z'); line(g, 'rgba(255,255,255,.16)', 1.1, 'M6 -2C18 -3 27 6 32 15M4 4C14 4 22 9 28 14'); }); } },
  sottili: { n: 'Baffetti', s: 'baffi', t: ['festa', 'matrimonio'], d: (g) => both(g, () => fill(g, '#17181d', 'M1 1C10 -4 22 0 34 -8C28 6 12 7 1 5Z')) },
  barbababbo: { n: 'Barba di Babbo Natale', s: 'baffi', t: ['natale'], d: (g) => {
    g.fillStyle = lin(g, 0, -30, 0, 110, '#f1f3f8', '#ffffff', '#d3d9e5'); g.fill(P('M-54 -42C-60 -8 -60 30 -44 62C-34 84 -14 104 0 112C14 104 34 84 44 62C60 30 60 -8 54 -42C48 -20 40 -4 26 0C16 -4 -16 -4 -26 0C-40 -4 -48 -20 -54 -42ZM-17 11Q0 6 17 11Q11 26 0 26Q-11 26 -17 11Z'), 'evenodd');
    for (const [x, y, r] of [[-46, 6, 11], [46, 6, 11], [-40, 38, 14], [40, 38, 14], [-24, 66, 15], [24, 66, 15], [0, 84, 16]]) ball(g, x, y, r, '#ffffff', '#f8f9fc', '#dbe0ea'); line(g, 'rgba(150,160,185,.45)', 1.8, 'M-28 34Q-22 56 -8 70M28 34Q22 56 8 70M0 36L0 76M-42 14Q-42 34 -32 48M42 14Q42 34 32 48');
    both(g, () => fill(g, lin(g, 0, -8, 0, 16, '#ffffff', '#dfe4ee'), 'M0 -1C10 -11 28 -8 36 4C40 10 47 10 52 7C46 20 26 18 14 12C8 9 3 7 0 6Z')); } },
  barbanera: { n: 'Barba da pirata', s: 'baffi', t: ['festa', 'halloween'], d: (g) => { const d = new Path2D('M-52 -36C-56 0 -54 28 -40 50C-28 68 -12 80 0 84C12 80 28 68 40 50C54 28 56 0 52 -36C46 -12 38 -2 26 0C16 -6 -16 -6 -26 0C-38 -2 -46 -12 -52 -36ZM-16 11Q0 7 16 11Q10 24 0 24Q-10 24 -16 11Z'); g.fillStyle = lin(g, 0, -30, 0, 84, '#4a3222', '#2a1a10', '#140b06'); g.fill(d, 'evenodd'); line(g, 'rgba(255,220,180,.14)', 1.6, 'M-40 8Q-38 32 -24 50M40 8Q38 32 24 50M-14 34Q-12 54 -4 70M14 34Q12 54 4 70M0 34L0 74'); } },
  // ---------- bocca ----------
  vampiro: { n: 'Denti da vampiro', s: 'bocca', t: ['halloween'], d: (g) => { both(g, () => { fill(g, lin(g, 0, 0, 0, 16, '#ffffff', '#e4e6ee'), 'M8 -1L17 -2Q15 11 12 16Q9 10 8 -1Z'); }); fill(g, '#c40d22', 'M12 16C15 22 14 27 12 27C10 27 9 22 12 16Z'); } },
  bacio: { n: 'Labbra rosse', s: 'bocca', t: ['amore', 'matrimonio', 'compleanno'], d: (g) => { fill(g, lin(g, 0, -11, 0, 15, '#ff5470', '#d10f34', '#92061f'), 'M-28 0C-18 -6 -10 -13 0 -8C10 -13 18 -6 28 0C18 14 8 16 0 16C-8 16 -18 14 -28 0Z'); line(g, 'rgba(90,0,20,.7)', 1.8, 'M-26 0Q-10 3 0 1Q10 3 26 0'); oval(g, -7, 9, 7, 2, 'rgba(255,255,255,.5)', 0.1); } },
  rosa: { n: 'Rosa in bocca', s: 'bocca', t: ['amore', 'matrimonio'], d: (g) => { line(g, '#2f7a3f', 3.6, 'M-46 6Q0 0 40 -4'); oval(g, -18, 0, 11, 4.6, '#3f9950', -0.6); oval(g, 14, 5, 11, 4.6, '#2f7a3f', 0.5); ball(g, 50, -6, 15, '#ff8098', '#d10f34', '#7d0520'); line(g, 'rgba(110,0,25,.6)', 2, 'M42 -8Q48 -18 57 -10Q60 0 50 2Q43 0 47 -6Q51 -9 53 -5'); } },
  // ---------- mento ----------
  papillon: { n: 'Papillon', s: 'mento', t: ['matrimonio', 'laurea', 'capodanno'], d: (g) => at(g, 0, 36, 1, 0, () => { both(g, () => { fill(g, lin(g, 0, -18, 0, 18, '#e23a4a', '#8f1420'), 'M4 0C14 -14 28 -20 38 -18Q32 0 38 18C28 20 14 14 4 0Z'); line(g, 'rgba(70,0,10,.4)', 2, 'M9 0Q18 -5 27 -8M9 0Q18 5 27 8'); }); fill(g, lin(g, 0, -9, 0, 9, '#ff6b78', '#a81623'), 'M-7 -8Q0 -11 7 -8Q9 0 7 8Q0 11 -7 8Q-9 0 -7 -8Z'); }) },
  sciarpa: { n: 'Sciarpa di Natale', s: 'mento', t: ['natale'], d: (g) => at(g, 0, 22, 1, 0, () => {
    const tail = 'M10 12L40 10L48 84L18 88Z', wrap = 'M-60 -14Q0 26 60 -14L62 14Q0 52 -62 14Z'; for (const [d, x0, x1, y0, y1, v] of [[tail, 10, 50, 10, 90, 1], [wrap, -64, 64, -20, 54, 0]]) { fill(g, '#c8232f', d); g.save(); g.clip(P(d)); g.fillStyle = '#f7f2e8'; if (v) for (let y = y0 + 14; y < y1; y += 22) g.fillRect(x0 - 10, y, 70, 8); else for (let x = x0; x < x1; x += 24) { g.save(); g.translate(x, 0); g.rotate(0.12); g.fillRect(0, -30, 9, 100); g.restore(); } g.restore(); } for (let i = 0; i < 6; i++) line(g, '#c8232f', 3, `M${20 + i * 5} 87l1 10`); }) },
  // ---------- guance ----------
  guance: { n: 'Cuoricini sulle guance', s: 'guance', t: ['amore', 'compleanno', 'battesimo'], d: (g) => both(g, () => { for (const [x, y, k, a] of [[33, 24, 0.95, 0.2], [44, 12, 0.5, -0.2], [23, 35, 0.45, 0.1]]) at(g, x, y, k, a, () => fill(g, 'rgba(255,59,107,.92)', HEART)); }) },
  stelline: { n: 'Stelline sulle guance', s: 'guance', t: ['capodanno', 'compleanno', 'festa', 'natale'], d: (g) => both(g, () => { for (const [x, y, k] of [[34, 22, 0.75], [44, 10, 0.45], [25, 31, 0.4], [42, 32, 0.35]]) at(g, x, y, k, x, () => fill(g, lin(g, 0, -11, 0, 11, '#fff3b0', '#ffb703'), star(5, 12, 5.4))); }) },
};
export const SLOTS = { testa: 'Testa', occhi: 'Occhi', naso: 'Naso', baffi: 'Baffi e barbe', bocca: 'Bocca', mento: 'Collo', guance: 'Guance' };
export const TOPICS = { natale: 'Natale', compleanno: 'Compleanno', matrimonio: 'Matrimonio', capodanno: 'Capodanno', halloween: 'Halloween', laurea: 'Laurea', battesimo: 'Battesimo', amore: 'Amore', festa: 'Festa' };
export const byTopic = (...t) => Object.keys(EFFECTS).filter((k) => EFFECTS[k].t.some((x) => t.includes(x)));
const ORDER = ['guance', 'mento', 'bocca', 'baffi', 'naso', 'occhi', 'testa'];
// Al posto del nome si può avere una scelta a caso, diversa per ogni persona
export function surprise(list, seed) {
  const pick = (s) => { const l = list.filter((k) => EFFECTS[k]?.s === s); return l.length ? l[Math.floor(Math.abs(Math.sin(seed * 99.7 + s.length * 7.3 + s.charCodeAt(0))) * 1e4) % l.length] : null; };
  return seed % 3 === 0 ? [pick('testa'), pick('occhi')] : seed % 3 === 1 ? [pick('testa'), pick('baffi') || pick('naso')] : [pick('occhi'), pick('naso') || pick('bocca')];
}

// ---------- viso ----------
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
// Dai 478 punti (0..1) alle misure che servono, in pixel dell'immagine
function measure(l, W, H) {
  const p = (i) => [l[i].x * W, l[i].y * H, l[i].z * W], L = p(234), R = p(454), dx = R[0] - L[0], dy = R[1] - L[1], flat = Math.hypot(dx, dy), w = Math.hypot(flat, R[2] - L[2]);
  const top = p(10), chin = p(152), tall = Math.hypot(top[0] - chin[0], top[1] - chin[1], top[2] - chin[2]);
  return { x: (L[0] + R[0]) / 2, y: (L[1] + R[1]) / 2, w, cos: Math.max(0.55, flat / w), a: Math.atan2(p(263)[1] - p(33)[1], p(263)[0] - p(33)[0]), h: Math.min(1.15, Math.max(0.85, tall / w / 1.22)),
    at: { testa: top, occhi: mid(p(33), p(263)), naso: p(4), baffi: mid(p(2), p(0)), bocca: mid(p(13), p(14)), mento: chin, guance: mid(p(33), p(263)) } };
}
export function drawEffects(g, faces, W, H, choice, list) {
  faces.forEach((l, i) => {
    const m = measure(l.points, W, H), ids = choice.includes('*') ? surprise(list, l.id ?? i) : choice;
    for (const s of ORDER) for (const id of ids) {
      const e = EFFECTS[id]; if (!e || e.s !== s) continue;
      const k = m.w / 100; g.save(); g.translate(m.at[s][0], m.at[s][1]); g.rotate(m.a); g.scale(k * m.cos, k * m.h); e.d(g); g.restore();
    }
  });
}
// Disegno per il pulsante: solo l'effetto, al centro
const BOX = { testa: [0, -48, 1.02], occhi: [6, -4, 1.3], naso: [0, 8, 1.35], baffi: [0, 22, 1.05], bocca: [0, 4, 2], mento: [0, 48, 1.25], guance: [0, 22, 1.5] };
export function effectIcon(id, size = 160) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), [x, y, z] = BOX[EFFECTS[id].s], k = (size / 175) * (EFFECTS[id].s === 'naso' && id !== 'nasorosso' ? 1.25 : z);
  g.translate(size / 2, size / 2); g.scale(k, k); g.translate(-x, -y); if (id === 'velo') { g.scale(0.62, 0.62); g.translate(0, 0); } if (id.startsWith('barba')) { g.scale(0.85, 0.85); g.translate(0, -8); } EFFECTS[id].d(g); return c;
}

const NEAR = 0.35;
export class Faces {
  constructor() { this.faces = []; this.next = 0; this.small = document.createElement('canvas'); }
  load() {
    return (this.ready ||= (async () => {
      const v = await import('./viso/vision.mjs'), here = (f) => new URL('viso/' + f, import.meta.url).href;
      const net = await v.FaceLandmarker.createFromOptions({ wasmLoaderPath: here('motore.js'), wasmBinaryPath: here('motore.wasm') },
        { baseOptions: { modelAssetPath: here('viso.task'), delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 6, minFaceDetectionConfidence: 0.45, minFacePresenceConfidence: 0.45 });
      const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').fillRect(0, 0, 64, 64);
      net.detect(c); // prova vera: se il PC non ce la fa si scopre qui e non durante lo scatto
      this.net = net;
    })().catch((e) => { this.ready = null; throw e; }));
  }
  // Dopo troppi errori di fila si ferma e ricomincia da capo alla prossima richiesta
  stumble() { if ((this.bad = (this.bad || 0) + 1) < 5) return; try { this.net?.close(); } catch { /* già fermo */ } this.net = this.ready = null; this.faces = []; this.bad = 0; }
  // box: pezzo dell'immagine da guardare, in frazioni
  look(src, W, H, box = [0, 0, 1, 1], width = 640) {
    const [x, y, w, h] = box, c = this.small, k = Math.min(1, width / (w * W)); c.width = Math.round(w * W * k); c.height = Math.round(h * H * k);
    c.getContext('2d', { willReadFrequently: true }).drawImage(src, x * W, y * H, w * W, h * H, 0, 0, c.width, c.height);
    const found = this.net.detect(c).faceLandmarks; this.bad = 0;
    return found.map((l) => l.map((p) => ({ x: x + p.x * w, y: y + p.y * h, z: p.z * w })));
  }
  // Foto finita: si guarda intera e poi a pezzi, così si trovano anche i visi lontani
  still(src, W, H) {
    if (!this.net) return [];
    const out = [];
    for (const b of [[0, 0, 1, 1], [0, 0, 0.55, 0.8], [0.225, 0, 0.55, 0.8], [0.45, 0, 0.55, 0.8]]) for (const l of this.look(src, W, H, b, 900)) {
      const m = measure(l, W, H); if (!out.some((o) => Math.hypot(o.m.x - m.x, o.m.y - m.y) < 0.6 * Math.max(m.w, o.m.w))) out.push({ points: l, m });
    }
    return out.map((o) => ({ points: o.points, id: this.who(o.m, W) }));
  }
  who(m, W) { const f = this.faces.find((q) => Math.hypot(q.cx - m.x / W, q.cy - m.y / W) < NEAR * 0.5); return f ? f.id : Math.round((m.x / W) * 7); }
  // Dal vivo: segue ogni viso e smorza il tremolio, ma non i movimenti veri
  live(src, W, H) {
    const now = this.look(src, W, H), used = new Set(), t = performance.now();
    const list = now.map((l) => {
      const m = measure(l, W, H), cx = m.x / W, cy = m.y / W, size = m.w / W; let best = null, d = size * 0.9;
      for (const f of this.faces) { const e = Math.hypot(f.cx - cx, f.cy - cy); if (!used.has(f) && e < d) { d = e; best = f; } }
      if (!best) return { points: l, id: this.next++, cx, cy, t };
      used.add(best); const k = Math.min(1, 0.35 + (d / size) * 9);
      return { points: l.map((p, i) => { const o = best.points[i]; return { x: o.x + (p.x - o.x) * k, y: o.y + (p.y - o.y) * k, z: o.z + (p.z - o.z) * k }; }), id: best.id, cx, cy, t };
    });
    // un viso perso per un attimo resta dov'era, così l'effetto non lampeggia
    this.faces = [...list, ...this.faces.filter((f) => !used.has(f) && t - f.t < 350 && !list.some((n) => Math.hypot(n.cx - f.cx, n.cy - f.cy) < 0.08))];
    return this.faces;
  }
}
