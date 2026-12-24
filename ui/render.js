// Grafica: modelli di stampa, temi, sfondi, filtri e sfondo verde.
import { back, front, onSnow, rng } from './decor.js';
export { DECOR, scene } from './decor.js';
import { STOCK, stockUrl, stockItem } from './stock.js';

const T = (label, bg, ink, accent, deco, font, decor, border = 6, round = false) => ({ label, bg, ink, accent, deco, font, decor, border, round });
export const THEMES = {
  natale: T('Ghirlanda', '#7d1522', '#fff6e6', '#e9b44c', '#2f7a4f', 'Pacifico', 'ghirlanda'),
  maglione: T('Maglione', '#a3202b', '#fff4e2', '#f0b941', '#1c5c45', 'Mountains', 'maglione', 10),
  bosco: T('Bosco', '#11394a', '#f5faf9', '#c0392b', '#1f6650', 'Berkshire', 'bosco', 6, true),
  luci: T('Luci', '#0f3d31', '#fff8e7', '#ffb84d', '#1f7a5c', 'Pacifico', 'luci'),
  capodanno: T('Capodanno', '#17132f', '#fff1cf', '#f0bf4a', '#ef6f8f', 'Berkshire', 'fuochi', 4),
  inverno: T('Inverno', '#dfeaf1', '#17364d', '#3f7fa6', '#7fb0cc', 'Playfair', 'fiocchi', 0),
  festa: T('Festa', '#f8bd2f', '#2b1a52', '#d93a62', '#2f9e8f', 'Bricolage', 'coriandoli', 8, true),
  compleanno: T('Compleanno', '#46287a', '#ffffff', '#ff7f8f', '#2ec4b6', 'Fredoka', 'palloncini', 8, true),
  matrimonio: T('Matrimonio', '#f6f1ea', '#4d4338', '#c98f86', '#7d9a7c', 'GreatVibes', 'fiori', 0),
  halloween: T('Halloween', '#2a1650', '#fff0dc', '#ff8a1f', '#7b4bb0', 'Marker', 'halloween', 6),
  laurea: T('Laurea', '#6a1f2b', '#fff6e0', '#e6b84c', '#2c2c2c', 'Cinzel', 'stelle', 4),
  battesimo: T('Battesimo', '#dcebf5', '#2f4d66', '#7fb0d6', '#9dbb9a', 'Dancing', 'fiori', 0, true),
  diciotto: T('Oro e nero', '#15120d', '#fff3d6', '#e3b04b', '#8f7a52', 'Bricolage', 'palloncini', 4),
  anniversario: T('Anniversario', '#efe0c8', '#573a20', '#b5843c', '#8a9a78', 'GreatVibes', 'luci', 3),
  comunione: T('Comunione', '#fbf6ea', '#5a4728', '#d3a94c', '#93a873', 'Dancing', 'fiori', 0),
  nascita: T('Nascita', '#f7ecdd', '#4a4f6b', '#e98fa6', '#8fbfe0', 'Fredoka', 'nuvole', 8, true),
  carnevale: T('Carnevale', '#6fcbd2', '#3b1452', '#d8357f', '#f0b429', 'Fredoka', 'coriandoli', 8, true),
  pasqua: T('Pasqua', '#e2f1e0', '#35533d', '#e78aa9', '#6fa85c', 'Berkshire', 'uova', 6, true),
  epifania: T('Epifania', '#20344e', '#fff2d8', '#f0a83a', '#8a5a34', 'Mountains', 'calze', 8, true),
  estate: T('Estate', '#c4e9ee', '#0f4f5c', '#ef6a3c', '#1f7a4a', 'Pacifico', 'tropici', 6, true),
  amore: T('Amore', '#9d0f24', '#fff3f0', '#ffb3c0', '#6d0f26', 'Sacramento', 'cuori', 6, true),
  notte: T('Notte', '#0b1730', '#ffffff', '#3cc199', '#3cc199', 'Bricolage', 'nessuna', 0),
  chiaro: T('Bianco', '#ffffff', '#1c1c1c', '#8a8a8a', '#8a8a8a', 'Playfair', 'nessuna', 0),
};
export const FONTS = { Pacifico: ['Pacifico', 'Pacifico'], Berkshire: ['Berkshire', '"Berkshire Swash"'], Mountains: ['Natalizio', '"Mountains of Christmas"'], Playfair: ['Elegante', '"Playfair Display"'], Bricolage: ['Semplice', 'Bricolage'],
  GreatVibes: ['Corsivo elegante', '"Great Vibes"'],
  Dancing: ['Corsivo allegro', '"Dancing Script"'],
  Sacramento: ['Firma', '"Sacramento"'],
  Kaushan: ['Pennello', '"Kaushan Script"'],
  Lobster: ['Insegna', '"Lobster"'],
  Cinzel: ['Reale', '"Cinzel Decorative"'],
  Abril: ['Rivista', '"Abril Fatface"'],
  Bebas: ['Alto e stretto', '"Bebas Neue"'],
  Fredoka: ['Tondo', '"Fredoka"'],
  Marker: ['Pennarello', '"Permanent Marker"'],
  Amatic: ['Disegnato a mano', '"Amatic SC"'],
  Monoton: ['Neon', '"Monoton"'],
};

const r = (x, y, w, h) => ({ x, y, w, h });
// Misure in pixel a 300 dpi su carta 10x15 (1800x1200)
export const LAYOUTS = {
  strisce: { label: 'Strisce', w: 1200, h: 1800, strip: true, photos: [r(40, 40, 520, 440), r(40, 500, 520, 440), r(40, 960, 520, 440)], text: r(40, 1420, 520, 340) },
  singola: { label: 'Foto singola', w: 1800, h: 1200, photos: [r(180, 40, 1440, 960)], text: r(60, 1010, 1680, 170) },
  griglia: { label: 'Quattro foto', w: 1800, h: 1200, photos: [r(185, 40, 705, 470), r(910, 40, 705, 470), r(185, 530, 705, 470), r(910, 530, 705, 470)], text: r(50, 1010, 1700, 170) },
  collage: { label: 'Una grande, due piccole', w: 1800, h: 1200, photos: [r(50, 50, 1130, 850), r(1200, 50, 550, 415), r(1200, 485, 550, 415)], text: r(50, 920, 1700, 240) },
  verticale: { label: 'Verticale', w: 1200, h: 1800, photos: [r(60, 60, 1080, 1360)], text: r(60, 1440, 1080, 310) },
  piena: { label: 'A tutta pagina', w: 1800, h: 1200, photos: [r(0, 0, 1800, 1200)], text: r(80, 960, 1640, 200), over: true },
};

// Con una cornice le foto stanno nella sua apertura: una sola la riempie, di più si dividono lo spazio
function inHole(L, n) {
  const b = L.hole;
  L.over = false; L.shade = n === 1;
  if (n === 1) { L.photos = [{ ...b }]; return; }
  const p = Math.round(Math.min(b.w, b.h) * 0.07), box = { strip: false, w: Math.round(b.w - 2 * p + 120), h: Math.round(b.h - 2 * p + 120 - (L.text ? b.h * 0.17 : 0)), text: null };
  arrange(box, n);
  L.photos = box.photos.map((f) => ({ ...f, x: f.x + b.x + p - 60, y: f.y + b.y + p - 60 }));
}
// Dispone n foto nello spazio sopra la scritta
export function arrange(L, n) {
  if (L.hole) return inHole(L, n);
  const W = L.strip ? L.w / 2 : L.w, m = L.strip ? 40 : 60, gap = L.strip ? 20 : 24;
  const H = (L.text && L.text.y > L.h * 0.5 ? L.text.y - 20 : L.h - m) - m, w0 = W - 2 * m;
  let best = null;
  for (let cols = 1; cols <= (L.strip ? 1 : n); cols++) {
    const rows = Math.ceil(n / cols), cw = (w0 - gap * (cols - 1)) / cols, ch = (H - gap * (rows - 1)) / rows;
    if (cw < 100 || ch < 80) continue;
    const w = Math.min(cw, ch * 1.6), h = Math.min(ch, w / 0.75), score = w * h * n - (cols * rows - n) * w * h * 0.1;
    if (!best || score > best.score) best = { score, cols, rows, w, h };
  }
  const { cols, rows, w, h } = best, y0 = m + (H - rows * h - (rows - 1) * gap) / 2;
  L.over = false;
  L.photos = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), x0 = (W - inRow * w - (inRow - 1) * gap) / 2;
    return r(Math.round(x0 + (i % cols) * (w + gap)), Math.round(y0 + row * (h + gap)), Math.round(w), Math.round(h));
  });
}
// Cerca le finestre trasparenti di una cornice PNG, in ordine di lettura e in frazioni del foglio
export async function holes(src) {
  const im = await image(src);
  if (!im) return null;
  const w = 240, h = Math.round((w * im.naturalHeight) / im.naturalWidth), c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, seen = new Uint8Array(w * h), out = [];
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || d[s * 4 + 3] > 40) continue;
    let x0 = w, x1 = 0, y0 = h, y1 = 0, n = 0; const st = [s]; seen[s] = 1;
    while (st.length) {
      const p = st.pop(), x = p % w, y = (p / w) | 0; n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < w * h && !seen[q] && d[q * 4 + 3] <= 40) { seen[q] = 1; st.push(q); }
    }
    if (n > w * h * 0.015) out.push({ x: Math.max(0, x0 - 1) / w, y: Math.max(0, y0 - 1) / h, w: (Math.min(w, x1 + 2) - Math.max(0, x0 - 1)) / w, h: (Math.min(h, y1 + 2) - Math.max(0, y0 - 1)) / h });
  }
  out.sort((a, b) => (Math.abs(a.y - b.y) > Math.min(a.h, b.h) * 0.4 ? a.y - b.y : a.x - b.x));
  return { list: out.slice(0, 8), ratio: im.naturalWidth / im.naturalHeight };
}

export const layoutsOf = (c) => ({ ...LAYOUTS, ...Object.fromEntries((c.custom || []).map((l) => [l.id, l])) });

export const FILTERS = {
  nessuno: { label: 'Naturale', css: 'none' },
  bn: { label: 'Bianco e nero', css: 'grayscale(1) contrast(1.12)' },
  seppia: { label: 'Seppia', css: 'sepia(.75) contrast(1.05)' },
  caldo: { label: 'Caldo', css: 'sepia(.22) saturate(1.3) brightness(1.04)' },
  vivace: { label: 'Vivace', css: 'saturate(1.55) contrast(1.06)' },
};

export const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });
const cache = new Map();
export async function image(src) {
  if (!cache.has(src)) cache.set(src, new Promise((res) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }));
  return cache.get(src);
}
// w e h servono alle immagini della raccolta, che hanno una versione per ogni formato
export const assetUrl = (n, w, h) => (n.startsWith('stock:') ? stockUrl(n, w, h) : 'booth://asset/' + encodeURIComponent(n));

const size = (s) => [s.videoWidth || s.naturalWidth || s.width, s.videoHeight || s.naturalHeight || s.height];
export function cover(g, src, b) {
  const [sw, sh] = size(src);
  if (!sw || !sh) return;
  const k = Math.max(b.w / sw, b.h / sh);
  const w = b.w / k, h = b.h / k;
  g.drawImage(src, (sw - w) / 2, (sh - h) / 2, w, h, b.x, b.y, b.w, b.h);
}
function contain(g, src, b) {
  const [sw, sh] = size(src);
  const k = Math.min(b.w / sw, b.h / sh);
  g.drawImage(src, b.x + (b.w - sw * k) / 2, b.y + (b.h - sh * k) / 2, sw * k, sh * k);
}

export const family = (c) => (FONTS[c.font] || FONTS.Bricolage)[1];
function fit(g, text, weight, fam, max, w) {
  let s = max;
  do { g.font = `${weight} ${s}px ${fam}, sans-serif`; s -= 2; } while (g.measureText(text).width > w && s > 14);
  return s + 2;
}

const written = (c) => (c.titleOn !== false && c.eventName) || (c.subOn !== false && c.eventSub) || c.date; // c'è almeno una scritta
async function caption(g, b, c, over, H) {
  if (!written(c) && !c.logo) return;
  const fam = family(c), snow = onSnow(c, b, H);
  const date = c.date ? new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const sub = [c.subOn === false ? '' : c.eventSub, date].filter(Boolean);
  const logo = c.logo && (await image(assetUrl(c.logo)));
  const tall = b.w / b.h < 2.2;
  let box = { ...b };
  const big = (c.titleSize || 100) / 100;
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const plain = !over || snow || c.decor === 'maglione';
  const bright = (x) => { const n = parseInt(x.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > (c.titleColor || c.subColor ? 110 : 140); };
  const title = c.titleColor || (snow ? c.bg : plain ? c.ink : '#ffffff');
  const second = c.subColor || (snow ? c.accent : plain && (c.photoBg || ['natale', 'luci', 'capodanno'].includes(c.theme)) ? c.accent : title);
  // sopra le foto l'ombra ha il tono opposto alla scritta
  const shadow = (x) => { if (!plain) { g.shadowColor = bright(x) ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.9)'; g.shadowBlur = 24; } g.fillStyle = x; };
  shadow(title);
  if (!plain) { /* basta l'ombra */ }
  else if (c.photoBg && written(c)) { // su un'immagine un alone del tono opposto stacca le lettere
    const light = bright(title);
    g.save(); g.filter = `blur(${Math.round(b.h * 0.13)}px)`; g.globalAlpha = 0.62; g.fillStyle = light ? '#000' : '#fff';
    const m = Math.min(b.w * 0.94, b.h * 5); g.fillRect(b.x + (b.w - m) / 2, b.y + b.h * 0.12, m, b.h * 0.76); g.restore();
    g.shadowColor = light ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,.95)'; g.shadowBlur = 14;
  }
  if (logo) {
    if (tall) { const h = b.h * 0.4; contain(g, logo, { x: b.x, y: b.y, w: b.w, h }); box = { x: b.x, y: b.y + h, w: b.w, h: b.h - h }; } else {
      const w = Math.min(b.w * 0.2, b.h * 1.8); contain(g, logo, { x: b.x, y: b.y + 8, w, h: b.h - 16 });
      box = { x: b.x + w + 20, y: b.y, w: b.w - 2 * (w + 20), h: b.h };
    }
  }
  const lines = tall ? sub : [sub.join('  ·  ')].filter(Boolean);
  const cx = box.x + box.w / 2;
  const named = c.titleOn !== false; // senza titolo le altre righe crescono e stanno al centro
  const subS = named ? Math.min(box.h * 0.2, 46) : Math.min(box.h * 0.3, 62);
  const block = lines.length * subS * 1.35;
  const ts = fit(g, c.eventName || ' ', 700, fam, Math.min((box.h - block) * 0.66, tall ? 120 : 130) * big, box.w);
  let y = box.y + (box.h - block) / 2 + subS * 0.66;
  if (named) {
    y = box.y + (box.h - ts * 1.45 - block) / 2 + ts * 0.72;
    g.fillText(c.eventName, cx, y);
    y += ts * 0.73 + subS * 0.66;
  }
  shadow(second);
  for (const l of lines) { fit(g, l, 600, 'Bricolage', subS, box.w); g.fillText(l, cx, y); y += subS * 1.35; }
  g.restore();
}

export const fonts = () => Promise.all(['600 40px Bricolage', ...Object.values(FONTS).map((f) => `700 40px ${f[1]}`)].map((f) => document.fonts.load(f)));

// Compone il foglio da stampare. shots: canvas o bitmap già pronti.
export async function compose(layoutId, shots, base, filter = 'nessuno') {
  await fonts();
  const L = typeof layoutId === 'object' ? layoutId : layoutsOf(base)[layoutId] || LAYOUTS.singola;
  const own = L.style || {}, c = { ...base, ...own }; // ogni modello può avere il suo aspetto
  const logo = L.logoBox && c.logo && (await image(assetUrl(c.logo)));
  if (logo) c.logo = '';
  const W = L.strip ? L.w / 2 : L.w, H = L.h, k = L.strip ? 2 : 1; // la striscia va sul telefono a misura doppia
  const one = canvas(W * k, H * k);
  const g = one.getContext('2d');
  g.scale(k, k);
  g.fillStyle = c.bg;
  g.fillRect(0, 0, W, H);
  const bg = c.background && (await image(assetUrl(c.background, W, H)));
  if (bg) cover(g, bg, { x: 0, y: 0, w: W, h: H });
  else if (!L.over) back(g, W, H, c, L.text);
  L.photos.forEach((b, i) => {
    const s = shots[i % Math.max(1, shots.length)];
    const shape = () => { g.beginPath(); if (c.round && !L.over) g.roundRect(b.x, b.y, b.w, b.h, Math.min(b.w, b.h) * 0.06); else g.rect(b.x, b.y, b.w, b.h); };
    g.save(); shape(); g.clip();
    if (s) { g.filter = FILTERS[filter].css; cover(g, s, b); } else { g.fillStyle = '#8c8c8c'; g.fillRect(b.x, b.y, b.w, b.h); }
    g.restore();
    if (c.border && !L.over) { g.lineWidth = c.border * (W < 1000 ? 0.8 : 1.3); g.strokeStyle = c.ink; shape(); g.stroke(); }
  });
  if (L.shade && L.text && written(c) && L.photos[0]) { // ombra in fondo alla foto, per leggere la scritta
    const b = L.photos[0], y = L.text.y - H * 0.06, end = b.y + b.h, gr = g.createLinearGradient(0, y, 0, end);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.68)'); g.fillStyle = gr; g.fillRect(b.x, y, b.w, Math.max(0, end - y));
  }
  // La cornice del modello sta sotto la scritta e il logo, così restano leggibili
  const mine = own.overlay && (await image(assetUrl(own.overlay, W, H)));
  if (mine) g.drawImage(mine, 0, 0, L.strip && mine.naturalWidth / mine.naturalHeight > 0.5 ? L.w : W, H);
  await dress(g, W, H, { ...c, photoBg: !!bg }, L.text, L.over, L.shade);
  if (logo) contain(g, logo, L.logoBox);
  const ov = own.overlay !== undefined ? '' : L.w > L.h ? c.overlayL : c.overlayP;
  const ovi = ov && (await image(assetUrl(ov)));
  if (ovi) g.drawImage(ovi, 0, 0, L.w, L.h);
  if (!L.strip) return { print: one, share: one };
  const out = canvas(L.w, L.h), o = out.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(one, 0, 0, W, H); o.drawImage(one, W, 0, W, H);
  if (ovi) o.drawImage(ovi, 0, 0, L.w, L.h);
  return { print: out, share: one };
}

// Sfondo di una festa usato come cornice: restano i bordi, il centro si apre sulla foto
export function rim(g, im, W, H, open = 0.74) {
  const c = canvas(W, H), o = c.getContext('2d'); cover(o, im, { x: 0, y: 0, w: W, h: H });
  const r = o.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, '#000'); r.addColorStop(open, '#000'); r.addColorStop(1, 'transparent');
  o.globalCompositeOperation = 'destination-out'; o.translate(W / 2, H / 2); o.scale(W * 0.53, H * 0.6); o.fillStyle = r; o.beginPath(); o.arc(0, 0, 1, 0, 7); o.fill(); g.drawImage(c, 0, 0);
}
// Decorazioni e scritte sopra le foto
async function dress(g, W, H, c, box, full, shade) {
  if (full && box && !['bosco', 'maglione'].includes(c.decor)) {
    const y = box.y - H * 0.1, gr = g.createLinearGradient(0, y, 0, H);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.62)');
    g.fillStyle = gr; g.fillRect(0, y, W, H - y);
  }
  const edge = full && c.decor === 'nessuna' && stockItem(c.background || '')?.festa && (await image(assetUrl(c.background, W, H)));
  if (edge) rim(g, edge, W, H);
  front(g, W, H, c, box, full);
  if (box) await caption(g, box, c, full || shade, H);
}

// La stampante riceve sempre il foglio in verticale
export function toPortrait(c) {
  if (c.height >= c.width) return c;
  const o = canvas(c.height, c.width);
  const g = o.getContext('2d');
  g.translate(o.width, 0); g.rotate(Math.PI / 2); g.drawImage(c, 0, 0);
  return o;
}

export const jpg = (c, q = 0.94) => new Promise((res) => c.toBlob((b) => b.arrayBuffer().then(res), 'image/jpeg', q));

// Cornice trasparente con decorazioni e nome evento, da posare su ogni fotogramma di GIF e video
export async function frame(w, h, c) {
  await fonts();
  const o = canvas(w, h);
  await dress(o.getContext('2d'), w, h, { ...c, date: false, logo: '' }, { x: w * 0.06, y: h * 0.8, w: w * 0.88, h: h * 0.18 }, true);
  return o;
}

// ---------- sfondi per il green screen ----------
const vgrad = (g, w, h, stops) => { const x = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => x.addColorStop(p, c)); g.fillStyle = x; g.fillRect(0, 0, w, h); };
function hill(g, w, h, y, amp, col, seed) {
  const rand = rng(seed), a = rand() * 6, b = rand() * 6;
  g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / (w / 5) + a) * amp + Math.sin(x / (w / 13) + b) * amp * 0.35);
  g.lineTo(w, h); g.fill();
}
function tree(g, x, y, s, col, snow) {
  for (let i = 0; i < 4; i++) {
    const ty = y - s + i * s * 0.21, hw = s * (0.13 + i * 0.065), th = s * 0.36;
    g.fillStyle = col; g.beginPath(); g.moveTo(x, ty); g.lineTo(x - hw, ty + th); g.lineTo(x + hw, ty + th); g.fill();
    g.fillStyle = snow; g.beginPath(); g.moveTo(x, ty); g.lineTo(x - hw * 0.55, ty + th * 0.55); g.lineTo(x - hw * 0.1, ty + th * 0.42); g.lineTo(x + hw * 0.4, ty + th * 0.5); g.fill();
  }
}
const SCENES = {
  bosco: ['Bosco disegnato', (g, w, h) => {
    vgrad(g, w, h, [[0, '#7fa9c9'], [0.55, '#e4d9d6'], [1, '#fff']]);
    hill(g, w, h, h * 0.5, 50, '#b9cedd', 5); const q = rng(9);
    for (let i = 0; i < 26; i++) tree(g, q() * w, h * 0.66 + q() * 40, 170 + q() * 130, '#5f8794', '#dbe8ee');
    hill(g, w, h, h * 0.66, 26, '#eaf2f6', 8);
    for (let i = 0; i < 11; i++) tree(g, (i < 6 ? q() * 0.3 : 0.7 + q() * 0.3) * w, h * 0.9 + q() * 60, 420 + q() * 260, '#23505a', '#f3f8fa');
    hill(g, w, h, h * 0.88, 20, '#fff', 13); g.fillStyle = '#fff';
    for (let i = 0; i < 260; i++) { g.globalAlpha = 0.4 + q() * 0.6; g.beginPath(); g.arc(q() * w, q() * h, 2 + q() * 6, 0, 7); g.fill(); }
  }],
  stelle: ['Notte stellata', (g, w, h) => {
    vgrad(g, w, h, [[0, '#050b20'], [0.6, '#1b2f63'], [1, '#54598c']]); const q = rng(21); g.fillStyle = '#fff';
    for (let i = 0; i < 520; i++) { g.globalAlpha = 0.3 + q() * 0.7; g.beginPath(); g.arc(q() * w, q() * h * 0.8, 0.8 + q() * 2.8, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = '#fdf3d0'; g.beginPath(); g.arc(w * 0.84, h * 0.2, 74, 0, 7); g.fill();
    hill(g, w, h, h * 0.8, 60, '#0e1838', 3); hill(g, w, h, h * 0.9, 30, '#070d22', 6);
  }],
  luci: ['Luci di festa', (g, w, h) => {
    vgrad(g, w, h, [[0, '#2a0c14'], [1, '#5d1a20']]); const q = rng(31); const cols = ['#ffd27a', '#ff9d5c', '#ffe9b8', '#e2574c'];
    g.globalCompositeOperation = 'screen';
    for (let i = 0; i < 90; i++) { const x = q() * w, y = q() * h, s = 24 + q() * 90; g.globalAlpha = 0.12 + q() * 0.4; g.fillStyle = cols[(q() * 4) | 0]; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
  }],
  mare: ['Tramonto sul mare', (g, w, h) => {
    vgrad(g, w, h, [[0, '#3d3a78'], [0.35, '#e0705f'], [0.6, '#ffc873'], [0.61, '#d9785f'], [1, '#28325f']]);
    g.fillStyle = '#fff1c4'; g.beginPath(); g.arc(w / 2, h * 0.6, 120, Math.PI, 0); g.fill(); const q = rng(41);
    for (let i = 0; i < 130; i++) { const y = h * (0.62 + q() * 0.36), s = (y / h - 0.58) * 420; g.globalAlpha = 0.25 + q() * 0.4; g.fillRect(w / 2 + (q() - 0.5) * s * 3, y, 30 + q() * s, 4); }
  }],
};
const drawn = new Map();
export function backdrops(c) {
  const stock = (kind) => Object.entries(STOCK[kind]).map(([id, it]) => ({ id: `f:stock:${kind}/${id}`, label: it.label }));
  return [...stock('scene'), ...stock('sfondi'), ...Object.entries(SCENES).map(([id, [label]]) => ({ id, label })),
    ...c.backdrops.filter((f) => !stockItem(f)).map((f, i) => ({ id: 'f:' + f, label: 'Sfondo ' + (i + 1), own: true }))];
}
export async function backdrop(id) {
  if (!id) return null;
  if (id.startsWith('f:')) return image(assetUrl(id.slice(2)));
  if (!drawn.has(id)) { const c = canvas(1800, 1200); SCENES[id][1](c.getContext('2d'), 1800, 1200); drawn.set(id, c); }
  return drawn.get(id);
}

// ---------- sfondo verde (WebGL) ----------
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
// Il colore si confronta tolta la luminosità: così pieghe, ombre e teli scuri restano "lo stesso verde".
const FS = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec3 k;uniform float a,b;
vec2 cc(vec3 c){return vec2(-.169*c.r-.331*c.g+.5*c.b,.5*c.r-.419*c.g-.081*c.b)/(dot(c,vec3(.299,.587,.114))+.06);}
void main(){vec3 c=texture2D(t,v).rgb;vec2 kc=cc(k);float l=max(length(kc),.08);
float m=smoothstep(a,a+b,distance(cc(c),kc)/l);
if(dot(cc(c),kc)/l>l*.12){if(k.g>k.b)c.g=min(c.g,max(c.r,c.b));else c.b=min(c.b,max(c.r,c.g));}
gl_FragColor=vec4(c*m,m);}`;
const limits = (c) => [c.keyTol / 50, Math.max(0.02, c.keySoft / 50)];
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
// Stessi conti senza scheda grafica, per i PC dove WebGL non parte
function keyCpu(out, src, key, c) {
  const [w, h] = size(src);
  if (out.width !== w || out.height !== h) { out.width = w; out.height = h; }
  const g = out.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, w, h); g.drawImage(src, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data, [a, b] = limits(c), green = key[1] > key[2];
  const cc = (r, gr, bl) => { const y = 0.299 * r + 0.587 * gr + 0.114 * bl + 15.3; return [(-0.169 * r - 0.331 * gr + 0.5 * bl) / y, (0.5 * r - 0.419 * gr - 0.081 * bl) / y]; };
  const [kx, ky] = cc(...key), l = Math.max(Math.hypot(kx, ky), 0.08);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gr = d[i + 1], bl = d[i + 2], y = 0.299 * r + 0.587 * gr + 0.114 * bl + 15.3;
    const x1 = (-0.169 * r - 0.331 * gr + 0.5 * bl) / y, y1 = (0.5 * r - 0.419 * gr - 0.081 * bl) / y;
    const q = Math.max(0, Math.min(1, (Math.hypot(x1 - kx, y1 - ky) / l - a) / b));
    if ((x1 * kx + y1 * ky) / l > l * 0.12) { if (green) d[i + 1] = Math.min(gr, Math.max(r, bl)); else d[i + 2] = Math.min(bl, Math.max(r, gr)); }
    d[i + 3] = 255 * q * q * (3 - 2 * q);
  }
  g.putImageData(im, 0, 0);
  return out;
}
// Cerca il telo lungo i bordi dell'immagine (in basso ci sono le persone) e ne misura il colore
const probe = canvas(96, 64), probeG = probe.getContext('2d', { willReadFrequently: true });
export function findKey(src) {
  probeG.drawImage(src, 0, 0, 96, 64);
  const d = probeG.getImageData(0, 0, 96, 64).data, sum = { g: [0, 0, 0, 0], b: [0, 0, 0, 0] };
  let n = 0;
  for (let y = 0; y < 52; y++) for (let x = 0; x < 96; x++) {
    if (y > 9 && x > 13 && x < 82) continue;
    const i = (y * 96 + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2]; n++;
    const s = g > 28 && g - Math.max(r, b) > g * 0.16 ? sum.g : b > 40 && b - Math.max(r, g) > b * 0.25 ? sum.b : null;
    if (s) { s[0] += r; s[1] += g; s[2] += b; s[3]++; }
  }
  const s = sum.g[3] >= sum.b[3] ? sum.g : sum.b;
  return s[3] < n * 0.25 ? null : [0, 1, 2].map((i) => Math.round(s[i] / s[3]));
}
export class Chroma {
  constructor(gpu = true) {
    this.c = canvas(16, 16); this.cpu = canvas(16, 16); this.found = null; this.last = -1e9;
    if (!gpu) return;
    try { this.init(); } catch (e) { console.warn('WebGL', e.message); this.g = null; }
    this.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.g = null; });
    this.c.addEventListener('webglcontextrestored', () => { try { this.init(); } catch { this.g = null; } });
  }

  init() {
    const g = this.c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!g) return;
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) {
      const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o);
      if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o));
      g.attachShader(p, o);
    }
    g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p');
    g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x);
    this.u = (n) => g.getUniformLocation(p, n);
    this.g = g; this.max = g.getParameter(g.MAX_TEXTURE_SIZE);
  }

  // still: foto finita, il telo si misura su quella; dal vivo basta due volte al secondo
  colour(src, c, still) {
    if (!c.keyAuto) return rgb(c.keyColor);
    if (still) return findKey(src) || this.found || rgb(c.keyColor);
    const now = performance.now();
    if (now - this.last > 500) { this.last = now; this.found = findKey(src) || this.found; }
    return this.found || rgb(c.keyColor);
  }

  key(src, c, still) {
    const g = this.g, k = this.colour(src, c, still), [w, h] = size(src);
    if (!g || g.isContextLost() || Math.max(w, h) > this.max) return keyCpu(this.cpu, src, k, c);
    if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
    g.viewport(0, 0, w, h);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    const [a, b] = limits(c);
    g.uniform3f(this.u('k'), k[0] / 255, k[1] / 255, k[2] / 255);
    g.uniform1f(this.u('a'), a); g.uniform1f(this.u('b'), b);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    return this.c;
  }
}
