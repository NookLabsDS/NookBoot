// Tema delle schermate per ogni festa: testi, frasi a voce e oggetti 3D stanno in feste.json (lo legge anche la pagina per i telefoni).
const DATA = await (await fetch(new URL('feste.json', import.meta.url))).json();
export const FESTE = DATA.feste;
export const festaId = (c) => (FESTE[c.festa] ? c.festa : DATA.temi[c.theme] || (FESTE[c.theme] ? c.theme : 'semplice'));
export const festaOf = (c) => FESTE[festaId(c)];
export const ornaments = (c) => (c.ornaments === false ? [] : festaOf(c).pics.map((k) => new URL(k + '.webp', import.meta.url).href));
const pics = new Map();
const load = (u) => { if (!pics.has(u)) pics.set(u, new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; })); return pics.get(u); };
// Gli oggetti stanno in basso, negli angoli: due per parte, il più grande verso il bordo
export async function corners(g, W, H, c, k, still) {
  const l = (await Promise.all(ornaments(c).map(load))).filter(Boolean); if (!l.length || !still()) return;
  const s = Math.min(W, H) * k, at = [[0.55, 0.62, 1, -0.10], [1.42, 0.40, 0.62, 0.12]];
  for (const side of [0, 1]) for (const [x, y, z, a] of [...at].reverse()) {
    const im = l[(side * 2 + (z < 1 ? 1 : 0)) % l.length], f = (s * z) / Math.max(im.width, im.height), w = im.width * f, h = im.height * f;
    g.save(); g.translate(side ? W - x * s : x * s, H - y * s); g.rotate(side ? -a : a); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = s * 0.09; g.shadowOffsetY = s * 0.04; g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }
}
