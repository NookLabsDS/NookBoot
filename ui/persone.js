// Le due persone delle anteprime: quattro pose su fondo verde, fatte apposta (non sono persone vere)
import { image, cover } from './render.js';
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const pics = (await Promise.all([1, 2, 3, 4].map((i) => image(new URL(`persone/${i}.webp`, import.meta.url).href).catch(() => null)))).filter(Boolean);
const all = (c) => ({ x: 0, y: 0, w: c.width, h: c.height });
function put(c, im) { const g = c.getContext('2d'); g.fillStyle = '#1fae48'; g.fillRect(0, 0, c.width, c.height); if (im) cover(g, im, all(c)); return c; }
export const poses = (pics.length ? pics : [null]).map((im) => put(canvas(1200, 800), im));
// Modalità prova: si muovono piano e ogni tanto cambiano posa
export function drawDemo(t, c) {
  const w = c.width, h = c.height, g = c.getContext('2d'), s = 1.05, im = pics[Math.floor(t / 5000) % Math.max(1, pics.length)];
  if (!im) return void put(c); g.drawImage(im, -w * 0.025 + Math.sin(t / 900) * w * 0.02, -h * 0.03 + Math.cos(t / 700) * h * 0.012, w * s, h * s);
}
// Le stesse pose su un fondo da studio, per quando il telo verde non c'entra
export const studio = (await Promise.all([1, 2, 3, 4].map((i) => image(new URL(`persone/s${i}.webp`, import.meta.url).href).catch(() => null)))).map((im, i) => (im ? put(canvas(1200, 800), im) : poses[i])).filter(Boolean);
