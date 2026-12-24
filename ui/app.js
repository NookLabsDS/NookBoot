import { STOCK, stockUrl, stockItem, formOf } from './stock.js';
import { HELLO, POSE, PHRASES, COUNT, SHOT, MUSIC, tickSound, shotSound, music, VOICES, italians, recorded, phrase, say, hush, BACK, backUrl, backStart, backStop, backOn } from './sounds.js';
import { makeFilm, pickBest, filmSeconds } from './film.js';
import { rim, arrange, holes, THEMES, FONTS, DECOR, LAYOUTS, layoutsOf, FILTERS, canvas, image, assetUrl, cover, compose, toPortrait, jpg, frame, scene, family, fonts, backdrops, backdrop, Chroma } from './render.js';
import { FESTE, festaId, festaOf, ornaments, corners } from './feste.js';
import { LOOK, READYMADE, snapshot } from './occasioni.js';
import { EFFECTS, SLOTS, TOPICS, byTopic, drawEffects, effectIcon, Faces, speed } from './effetti.js';
import { loadBody, bodyReady, cutout, liveSize, clothSeen, resetCloth, bodyMask } from './vestiti.js';
import { drawDemo, poses, studio } from './persone.js';
import { fixLight, liftLive } from './luce.js';
import { tools } from './filtri.js';
import { GIFEncoder, quantize, applyPalette } from './vendor/gifenc.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = window.booth;
let I = await api.info();
let C = I.cfg;
let toastT;
function toast(t, ms = 5000) { const x = $('#toast'); x.textContent = t; x.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => x.classList.remove('on'), ms); }

// ============ sorgente immagine ============
const live = { src: null, stamp: 0, status: { state: 'wait', text: '' } };
const demo = canvas(1200, 800); drawDemo(0, demo);
let cam = null; // video della webcam
let source = '';
let decoding = false;
api.onFrame(async (buf) => {
  if (source !== 'dslr' || decoding) return;
  decoding = true;
  try { let b = await createImageBitmap(new Blob([buf], { type: 'image/jpeg' })); if (C.autoLight) b = await liftLive(b, bodyMask()); if (live.src?.close) live.src.close(); live.src = b; live.stamp++; } catch {}
  decoding = false;
});
function setStatus(s) { live.status = s; const e = $('#camStatus'); e.textContent = s.text; e.className = 'status ' + s.state; }
api.onCamStatus((s) => { if (source === 'dslr') setStatus(s); });

async function openSource() {
  if (cam) { cam.srcObject?.getTracks().forEach((t) => t.stop()); cam = null; }
  if (source === 'dslr') await api.camStop();
  source = C.source; live.src = null;
  if (source === 'demo') { live.src = demo; setStatus({ state: 'ok', text: 'Modalità prova: immagini finte, nessuna macchina collegata' }); return true; }
  if (source === 'webcam') {
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { deviceId: C.webcamId ? { exact: C.webcamId } : undefined, width: { ideal: 1920 }, height: { ideal: 1080 } } });
      const v = el('video', { muted: true, playsInline: true, srcObject: st });
      await v.play(); cam = v; live.src = v; setStatus({ state: 'ok', text: 'Webcam collegata' }); return true;
    } catch (e) { setStatus({ state: 'error', text: 'Webcam non disponibile: ' + e.message }); return false; }
  }
  setStatus({ state: 'wait', text: 'Collego la macchina…' });
  return api.camStart();
}

// ============ effetti sul viso ============
const faces = new Faces();
let fxNow = [], fxHold = 0; // effetti addosso adesso
// Con gli effetti addosso si mostra l'immagine su cui sono stati cercati i visi: così l'effetto resta attaccato a chi si muove
let match = null; const spare = [canvas(16, 16), canvas(16, 16)];
const shown = () => (match && fxNow.length && match.of === source && performance.now() - match.at < 700 ? match : { src: live.src, stamp: live.stamp });
const covered = () => inGuest && guest.classList.contains('solid'); // schermata piena: l'immagine dal vivo non si vede
(async () => { // cerca i visi per conto suo, senza rallentare l'immagine dal vivo
  let seen = -1;
  for (;;) {
    const t = performance.now();
    if (fxNow.length && faces.net && live.src && !frozen && !covered() && t - fxHold > 250 && (source !== 'dslr' || seen !== live.stamp)) {
      seen = live.stamp; const [w, h] = dim(live.src);
      try {
        if (w && faces.helper?.find) {
          const c = spare.find((x) => x !== match?.src), of = source; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.getContext('2d').drawImage(live.src, 0, 0);
          await faces.soon(c, w, h); match = { src: c, stamp: seen + performance.now() / 1e9, at: performance.now(), of };
        } else if (w) await faces.soon(live.src, w, h);
      } catch (e) { console.warn(e); faces.stumble(); }
    }
    await sleep(faces.helper?.find ? 5 : Math.max(20, (performance.now() - t) * 0.6));
  }
})();
let fxPart = 'viso'; // parte del viso aperta nelle impostazioni
const fxAllowed = () => Object.keys(EFFECTS).filter((k) => C.fxList.includes(k));
const fxToggle = (list, id) => (list.includes(id) ? list.filter((k) => k !== id) : [...list.filter((k) => k !== '*' && EFFECTS[k].s !== EFFECTS[id].s), id]); // uno per parte del viso

const chroma = new Chroma();
const NONE = 'nessuno'; // sfondo verde acceso, ma la foto resta com'è
let bdId = null, bdImg = null, frozen = false;
async function setBackdrop(id) { bdId = id; bdImg = id && id !== NONE ? await backdrop(id) : null; }
const dim = (s) => [s.videoWidth || s.width, s.videoHeight || s.height];
// Dal vivo lo sfondo si rimpicciolisce una volta sola, non a ogni fotogramma
let lite = null;
function small(im, w, h) { if (lite?.im === im && lite.c.width >= w) return lite.c; const c = canvas(w, h); cover(c.getContext('2d'), im, { x: 0, y: 0, w, h }); lite = { im, c }; return c; }
// Applica lo sfondo a un'immagine e restituisce una tela 3:2
function treat(src, w, target, bg = bdImg, seen = null) { // seen: visi già trovati in questa immagine
  const c = target || canvas(w, (w * 2) / 3), fine = target ? 0 : c.width > 1200 ? 2 : 1; // 0 dal vivo, 1 fotogramma di GIF e boomerang, 2 foto
  const g = c.getContext('2d');
  const b = { x: 0, y: 0, w: c.width, h: c.height }, test = poses.includes(src); if (target && bg) bg = small(bg, c.width, c.height);
  if (C.chroma && bg) { cover(g, bg, b); cover(g, C.keyMode !== 'telo' && bodyReady() && !test ? cutout(src, fine, match?.src === src ? match.stamp : source === 'dslr' ? live.stamp : undefined, C.keyMode === 'auto') : chroma.key(src, C, !target), b); } else cover(g, src, b);
  if (fxNow.length && faces.net && !test) {
    const [w0, h0] = dim(src), k = Math.max(c.width / w0, c.height / h0), W = w0 * k, H = h0 * k;
    let list = [];
    try { if (seen || target) list = seen || faces.faces; else if (src === live.src) { fxHold = performance.now(); list = faces.live(src, w0, h0); } else list = faces.still(src, w0, h0); } catch (e) { console.error(e); faces.stumble(); }
    g.save(); g.translate((c.width - W) / 2, (c.height - H) / 2); try { drawEffects(g, list, W, H, fxNow, C.fxList, fine); } catch (e) { console.error(e); } g.restore();
  }
  return c;
}
const stage = $('#stage'), mini = $('#miniLive');
stage.width = 1056; stage.height = 704; mini.width = 480; mini.height = 320;
let peek = false; // la schermata iniziale si vede in piccolo nelle impostazioni
let inGuest = false, recording = null; // in registrazione lo schermo ricopia il video già composto
// Si ridisegna quando arriva un'immagine nuova, non a ogni giro dello schermo: la Canon ne manda molte meno di 60 al secondo
let drawn = { src: null, stamp: -1, at: 0 };
// Con una scheda grafica vera lo schermo degli ospiti è più definito; con gli effetti addosso resta alla misura leggera
let sharp = null;
function stageSize() {
  sharp ??= gpuName() !== '' && innerHeight * devicePixelRatio > 760;
  const w = sharp && inGuest && !fxNow.length && !recording ? 1584 : 1056; if (stage.width !== w && !frozen) { stage.width = w; stage.height = (w * 2) / 3; } liveSize.w = stage.width;
}
function tick(t) {
  requestAnimationFrame(tick);
  const reflex = source === 'dslr', now = shown(), fresh = reflex || now === match ? now.stamp !== drawn.stamp || now.src !== drawn.src : true;
  if (!recording && t - drawn.at < (fresh ? (reflex || now === match ? 0 : 30) : fxNow.length ? 45 : 150)) return; // gli effetti animati si muovono anche tra un'immagine e l'altra
  drawn = { src: now.src, stamp: now.stamp, at: t };
  if (source === 'demo') drawDemo(t, demo);
  stageSize();
  if (recording) { stage.getContext('2d').drawImage(recording, 0, 0, stage.width, stage.height); return; }
  if (!live.src || frozen || covered() || !dim(live.src)[0]) return;
  try { if (!inGuest) treat(now.src, 0, mini); if (inGuest || peek) treat(now.src, 0, stage, inGuest ? bdImg : null); } catch {}
}
requestAnimationFrame(tick);

async function takePhoto() {
  if (source === 'demo') { const c = canvas(2400, 1600); drawDemo(performance.now(), c); return c; }
  if (source === 'webcam') { const [w, h] = dim(cam); const c = canvas(w, h); c.getContext('2d').drawImage(cam, 0, 0); return c; }
  const r = await api.camCapture();
  if (r.ok) return createImageBitmap(new Blob([r.data], { type: 'image/jpeg' }), { resizeWidth: 2400, resizeQuality: 'high' });
  // Meglio una foto a bassa risoluzione che una sessione persa
  if (live.src) { toast('La macchina non ha scattato: ho usato l\'immagine dal vivo', 5000); const [w, h] = dim(live.src); const c = canvas(w, h); c.getContext('2d').drawImage(live.src, 0, 0); return c; }
  throw new Error(r.error);
}

// ============ suoni ============
// i suoni stanno in sounds.js

// ============ schermate ospiti ============
const guest = $('#guest'), screen = $('#screen'), count = $('#count');
let run = 0, idle, lastAct = 0, keyStart = null;
const STOP = Symbol('stop');
const check = (id) => { if (id !== run) throw STOP; };
function show(mode, ...kids) { if (!mode.startsWith('attesa')) endAttract(); decorate(mode); homeStyle(mode); guest.className = mode === 'home' ? homeClass() : `${mode} shape-${C.homeShape}`; stage.className = (C.mirror ? 'mirror ' : '') + (mode === 'shooting' || mode === 'fx' ? 'fit' : ''); screen.replaceChildren(...kids.filter(Boolean)); clearTimeout(idle); keyStart = null; }
const backHome = (s) => { clearTimeout(idle); idle = setTimeout(home, s * 1000); };
const press = (b, fn) => { b.onpointerdown = (e) => { if (e.button <= 0) fn(); }; b.onclick = (e) => { if (!e.detail) fn(); }; return b; }; // risponde appena si tocca, anche se il dito scivola
// Se la schermata cambia mentre il dito è ancora giù, il resto del tocco non deve finire su ciò che appare sotto.
let fingers = 0, shieldT;
const shield = $('#shield');
const unshield = () => { clearTimeout(shieldT); shieldT = setTimeout(() => { if (!fingers) shield.hidden = true; }, 150); };
const guard = () => { shield.hidden = false; if (!fingers) unshield(); };
addEventListener('pointerdown', () => { fingers = 1; }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { fingers = 0; unshield(); }, true);
// A volte il browser riceve il tocco ma non lo trasforma in clic (dito che scivola, tocchi ravvicinati): lo completiamo noi.
let touch = null, forced = null;
const tappable = (e) => e.target.closest?.('button,input[type=checkbox]');
addEventListener('pointerdown', (e) => { const b = tappable(e); touch = e.pointerType === 'touch' && b && !b.onpointerdown ? { b, x: e.clientX, y: e.clientY } : null; }, true);
addEventListener('pointercancel', () => { touch = null; }, true);
addEventListener('pointerup', (e) => {
  const t = touch;
  if (!t || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 30) { touch = null; return; }
  setTimeout(() => { if (touch !== t) return; touch = null; if (t.b.isConnected && t.b.offsetParent) { forced = { b: t.b, at: performance.now() }; t.b.click(); } }, 120);
}, true);
addEventListener('click', (e) => {
  if (!e.isTrusted) return;
  touch = null;
  if (forced && tappable(e) === forced.b && performance.now() - forced.at < 400) { e.preventDefault(); e.stopImmediatePropagation(); } // clic arrivato in ritardo
  forced = null;
}, true);
const btn = (text, fn, cls = '') => el('button', { textContent: text, className: cls, onclick: fn });
const MODES = { photo: 'Foto', gif: 'GIF', boomerang: 'Boomerang', video: 'Video', scan: 'Scansione' };

function applyTheme() {
  const s = document.documentElement.style;
  s.setProperty('--bg', C.bg); s.setProperty('--ink', C.ink); s.setProperty('--accent', C.accent);
  s.setProperty('--title', family(C)); s.setProperty('--ts', C.titleSize / 100);
  const p = ornaments(C)[0], b = $('.brand'); b.querySelector('img')?.remove(); if (p) b.append(el('img', { src: p, alt: '' }));
}
// Decorazioni delle schermate degli ospiti, disegnate una volta per tipo
const deco = $('#deco');
function decorate(mode) {
  const kind = mode === 'home' ? 'home' : mode === 'solid' || mode === 'attesa vuota' ? 'solid' : C.liveDeco && ['fx', 'shooting', 'attesa'].includes(mode) ? 'live' : '';
  const L = homeLook(), photo = kind === 'solid' ? C.homeImage || C.background : kind && !C.homeImage && stockItem(C.background || '')?.festa && C.background;
  deco.hidden = !kind || (L.decor === 'nessuna' && !photo && !ornaments(C).length);
  if (deco.hidden) return;
  const w = innerWidth, h = innerHeight, key = [kind, w, h, L.bg, L.ink, L.accent, L.deco, L.decor, photo, ...ornaments(C)].join();
  if (deco.dataset.key === key) return;
  deco.dataset.key = key; deco.width = w; deco.height = h;
  const g = deco.getContext('2d');
  scene(g, w, h, kind === 'live' && L.decor === 'maglione' ? { ...L, decor: 'luci' } : L, kind !== 'solid');
  const edge = photo && kind !== 'solid'; // sulle immagini dal vivo lo sfondo della festa diventa una cornice
  if (!photo) corners(g, w, h, C, kind === 'live' ? 0.14 : 0.17, () => deco.dataset.key === key);
  if (edge) image(assetUrl(photo, w, h)).then((im) => { if (im && deco.dataset.key === key) rim(g, im, w, h, kind === 'live' ? 0.86 : 0.74); });
  else if (photo) image(assetUrl(photo, w, h)).then((im) => { // lo sfondo scelto, velato al centro dove stanno scritte e QR
    if (!im || deco.dataset.key !== key) return;
    cover(g, im, { x: 0, y: 0, w, h });
    const v = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    v.addColorStop(0, L.bg + 'e6'); v.addColorStop(0.7, L.bg + 'c8'); v.addColorStop(1, L.bg + '30');
    g.save(); g.translate(w / 2, h / 2); g.scale(w * 0.62, h * 0.66); g.fillStyle = L.bg + '30'; g.fillRect(-1, -1, 2, 2); g.fillStyle = v; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  });
}
addEventListener('resize', () => { if (inGuest) decorate(guest.className.split(' ')[0]); });

// Aspetto delle schermate degli ospiti: ciò che non è stato scelto segue il resto della grafica
const homeLook = () => ({ ...C, bg: C.homeBg || C.bg, ink: C.homeInk || C.ink, font: C.homeFont || C.font, decor: C.homeDecor || C.decor });
const homeClass = () => ['home', 'at-' + C.homePos, 'shape-' + C.homeShape, C.homeImage ? 'still' : '', C.homeShade < 35 ? 'bare' : ''].filter(Boolean).join(' ');
const HOMEVARS = ['--bg', '--ink', '--title', '--ts', '--btn', '--btnink', '--bs', '--sh', '--himg'];
function homeStyle(mode) {
  const s = guest.style;
  const L = homeLook();
  guest.dataset.decor = L.decor;
  const v = [L.bg, L.ink, family(L), C.homeTitleSize / 100 * (C.homeFont ? 1 : C.titleSize / 100), C.homeBtn || L.ink, C.homeBtnInk || L.bg, mode === 'home' ? C.homeBtnSize / 100 : 1, C.homeShade + '%', C.homeImage ? `url("${new URL(assetUrl(C.homeImage, innerWidth, innerHeight), location.href)}")` : 'none'];
  HOMEVARS.forEach((k, i) => s.setProperty(k, v[i]));
}
const homeKids = (ms) => [
  C.homeLogo ? el('img', { className: 'hlogo', src: assetUrl(C.homeLogo), alt: '' }) : null,
  C.homeTitleOn ? el('h1', { textContent: C.homeTitle || C.eventName }) : null, C.homeText ? el('p', { textContent: C.homeText }) : null,
  el('div', { className: 'big' }, ...ms.map((m, i) => { const b = btn(C.homeNames[m] || MODES[m], () => begin(m)), p = ornaments(C); if (p.length) b.prepend(el('img', { src: p[i % p.length], alt: '', className: 'orn' })); return b; })),
  C.gallery ? btn(C.galleryText || 'Guarda gli scatti della festa', gallery, 'link') : null];
// Le impostazioni mostrano la schermata vera, rimpicciolita
let peekWhat = 'iniziale', peekRun = 0;
async function peekHome() {
  if (!peek) return;
  const n = ++peekRun; applyTheme();
  if (peekWhat === 'scelta') {
    const items = []; for (const k of C.layouts.slice(0, 5)) { const l = layoutsOf(C)[k]; if (l) items.push(el('button', {}, thumb((await compose(k, studio, C)).share, 420), l.label)); }
    if (!peek || n !== peekRun) return;
    return show('solid', el('h2', { textContent: festaOf(C).scelta }), el('div', { className: 'cards' + (items.length > 3 ? ' many' : '') }, ...items), btn('Annulla', () => {}, 'link'));
  }
  if (peekWhat === 'fine') {
    const o = (await compose(C.layouts[0], studio, C)).share; if (!peek || n !== peekRun) return;
    return show('solid', el('div', { className: 'review' }, el('div', { className: 'left' }, el('div', { className: 'out' }, o), el('div', { className: 'redo' }, btn('Non ti piace? Rifai', null, 'link'))), el('div', { className: 'side' }, el('h2', { textContent: C.qrText }), el('div', { className: 'big' }, btn('Scatta nuova foto'), btn('Fine', null, 'sec')))));
  }
  show('home', ...homeKids(Object.keys(MODES).filter((m) => C.modes[m])));
}
function peekStart(box) {
  const inner = el('div', { className: 'peekin', inert: true }), fitBox = () => { inner.style.transform = `scale(${box.clientWidth / innerWidth})`; };
  inner.append(guest); box.replaceChildren(inner); box.style.aspectRatio = `${innerWidth}/${innerHeight}`;
  peek = true; guest.hidden = false; peekHome();
  new ResizeObserver(fitBox).observe(box);
}
function peekStop() { if (!peek) return; peek = false; guest.hidden = true; document.body.insertBefore(guest, $('#picker')); }

// ============ schermo d'attesa ============
let slideT = null;
function endAttract() { clearInterval(slideT); slideT = null; if (inGuest) backStop(); }
const armAttract = () => { if (inGuest && C.attract) { clearTimeout(idle); idle = setTimeout(attract, C.attractAfter * 1000); } };
$('#guest').addEventListener('pointerdown', () => { if (guest.classList.contains('home')) armAttract(); });
async function attract() {
  const id = ++run; let list = [], at = 0, turn = 0;
  const refresh = async () => { list = C.attractPhotos ? (await api.sessions()).filter((s) => ['photo', 'gif', 'boomerang'].includes(s.type)).slice(0, 80) : []; };
  await refresh(); if (id !== run || !inGuest) return;
  const wall = el('div', { className: 'wall' }), touchIt = el('button', { className: 'wake', ariaLabel: C.attractText || 'Tocca per iniziare' });
  const wake = () => { guard(); home(); };
  press(touchIt, wake);
  show('attesa' + (list.length ? '' : ' vuota'), wall, list.length ? null : rain(), el('div', { className: 'call' }, C.homeTitleOn ? el('h1', { textContent: C.homeTitle || C.eventName }) : null, el('p', { textContent: C.attractText || 'Tocca per iniziare' })), touchIt);
  keyStart = wake; backStart(C);
  const next = async () => {
    const n = ++turn; if (at >= list.length) { await refresh(); at = 0; } // a ogni giro entrano gli scatti nuovi
    if (id !== run || !list.length) return;
    guest.classList.remove('vuota');
    const url = eventUrl(list[at++].files[0]), im = el('img', { src: url, alt: '' }); try { await im.decode(); } catch { return; }
    if (id !== run || n !== turn) return;
    const s = el('div', { className: 'slide' + (turn % 2 ? ' odd' : '') }, el('img', { src: url, alt: '', className: 'far' }), im); s.style.setProperty('--t', C.attractSecs + 2 + 's');
    wall.append(s); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('on'))); setTimeout(() => { while (wall.childElementCount > 1 && wall.lastChild !== wall.firstChild && wall.firstChild !== s) wall.firstChild.remove(); }, 1300);
  };
  next(); slideT = setInterval(next, C.attractSecs * 1000);
}

// ---------- saluto: quando qualcuno si avvicina la schermata si sveglia, parla e lo mostra con un effetto addosso ----------
(async () => {
  let near = 0, seen = -1e9, ours = false; const AWAY = 15000;
  for (;;) {
    await sleep(600);
    const there = inGuest && C.hello && live.src && !frozen && source !== 'demo' && (guest.classList.contains('home') || guest.classList.contains('attesa')); if (!there) { near = 0; ours = false; if (inGuest) seen = performance.now(); continue; }
    try {
      await faces.load(); const [w, h] = dim(live.src); if (!w) continue;
      const big = (await faces.soon(live.src, w, h)).some((f) => { const x = f.points.map((p) => p.x); return Math.max(...x) - Math.min(...x) > 0.075; }), now = performance.now();
      near = big ? near + 1 : 0;
      if (near === 2 && now - seen > AWAY && inGuest) { if (guest.classList.contains('attesa')) home(); if (C.fx && C.helloFx) { fxNow = ['*']; ours = true; } say(C, C.helloText || (Math.random() < 0.6 ? festaOf(C).ciao : HELLO[Math.floor(Math.random() * HELLO.length)])); }
      if (near > 1) seen = now; else if (ours && now - seen > AWAY && guest.classList.contains('home')) { fxNow = []; ours = false; }
    } catch (e) { console.warn(e); faces.stumble(); await sleep(5000); }
  }
})();

function home() {
  run++; frozen = false; count.hidden = true; hush(); setBackdrop(null); fxNow = [];
  const ms = Object.keys(MODES).filter((m) => C.modes[m]);
  show('home', ...homeKids(ms));
  if (ms.length) keyStart = () => begin(ms[0]);
  armAttract();
}

async function choose(title, items, id) {
  return new Promise((res, rej) => {
    show('solid', el('h2', { textContent: title }),
      el('div', { className: 'cards' + (items.length > 18 ? ' lots more' : items.length > 8 ? ' lots' : items.length > 3 ? ' many' : '') }, ...items.map((it) => el('button', { onclick: () => res(it.id) }, it.pic, it.label))),
      btn('Annulla', home, 'link'));
    keyStart = () => res(items[0].id);
    backHome(45);
    const w = setInterval(() => { if (id !== run) { clearInterval(w); rej(STOP); } }, 200);
  });
}

// Gli ospiti si vedono con gli effetti addosso mentre li provano
async function pickEffects(id) {
  fxNow = [];
  if (!C.fx || !fxAllowed().length) return;
  try { await faces.load(); } catch (e) { console.error(e); return; } // senza riconoscimento si scatta normalmente
  check(id);
  if (!C.fxGuest) { fxNow = C.fxFixed.filter((k) => EFFECTS[k]); return; }
  await new Promise((res, rej) => {
    const parts = Object.keys(SLOTS).filter((p) => fxAllowed().some((k) => EFFECTS[k].s === p)), strip = el('div', { className: 'fxs' }), list = el('div', { className: 'fxmenu', hidden: true });
    let part = parts[0];
    const worn = (p) => fxNow.find((k) => k !== '*' && EFFECTS[k].s === p);
    const open = btn('', () => { list.hidden = !list.hidden; backHome(60); }, 'fxopen'), wild = btn('A sorpresa', () => { const one = (s) => { const l = fxAllowed().filter((k) => EFFECTS[k].s === s); return l[Math.floor(Math.random() * l.length)]; }; fxNow = ['*', one('vestito'), one('capelli')].filter(Boolean); mark(); }) /* ogni tocco cambia tutto */, none = btn('Togli tutto', () => { fxNow = []; mark(); });
    const mark = () => { // etichetta, menù e disegni dicono sempre che cosa si ha addosso
      open.textContent = SLOTS[part] + ' ▾'; wild.classList.toggle('on', fxNow.includes('*')); none.disabled = !fxNow.length; backHome(60);
      list.replaceChildren(...parts.map((p) => el('button', { className: p === part ? 'on' : '', onclick: () => { part = p; list.hidden = true; fill(); } }, el('span', { textContent: SLOTS[p] }), worn(p) ? effectIcon(worn(p), 90) : null)));
      strip.childNodes.forEach((b) => b.classList.toggle('on', b.dataset.k ? fxNow.includes(b.dataset.k) : !worn(part) && !fxNow.includes('*')));
    };
    const fill = () => {
      strip.replaceChildren(...['', ...fxAllowed().filter((k) => EFFECTS[k].s === part)].map((k) => {
        const b = el('button', { ariaLabel: k ? EFFECTS[k].n : 'Niente', onclick: () => { fxNow = k ? fxToggle(fxNow, k) : fxNow.filter((x) => x !== '*' && EFFECTS[x].s !== part); list.hidden = true; mark(); if (k && fxNow.includes(k) && EFFECTS[k].h) toast(EFFECTS[k].h, 2500); } }, ...(k ? [effectIcon(k), ...(['viso', 'tipo', 'vestito', 'capelli', 'trucco', 'oggetto', 'stile', 'aria'].includes(part) ? [el('span', { textContent: EFFECTS[k].n })] : [])] : [el('b', { textContent: '✕' }), el('span', { textContent: 'Niente' })]));
        b.dataset.k = k; return b;
      })); strip.scrollLeft = 0; mark();
    };
    show('fx', el('div', { className: 'fxbar' }, el('div', { className: 'fxpick' }, open, list), wild, none), strip, el('div', { className: 'big' }, btn('Annulla', home, 'sec'), btn('Pronti!', () => res())));
    fill();
    keyStart = () => res(); backHome(60);
    const w = setInterval(() => { if (id !== run) { clearInterval(w); rej(STOP); } }, 200);
  });
}

async function begin(mode) {
  const id = ++run;
  try {
    let layout = C.layouts[0] || 'singola';
    if (mode === 'photo' && C.layouts.length > 1) {
      const items = [];
      for (const l of C.layouts) items.push({ id: l, label: layoutsOf(C)[l].label, pic: thumb((await compose(l, studio, C))[C.printOn ? 'print' : 'share'], 420) });
      check(id); layout = await choose(festaOf(C).scelta, items, id); check(id);
    }
    if (C.chroma && !C.bdGuest) { await setBackdrop(C.bdFixed); if (!bdImg && C.bdFixed !== NONE) await setBackdrop('bosco'); check(id); }
    else if (C.chroma) {
      const items = C.bdOff.includes(NONE) ? [] : [{ id: NONE, label: 'Nessuno sfondo', pic: nonePic(420) }];
      for (const b of backdrops(C).filter((x) => !C.bdOff.includes(x.id))) { const pic = await bdPic(b.id, 420); if (pic) items.push({ id: b.id, label: b.label, pic }); }
      check(id); await setBackdrop(items.length > 1 ? await choose(festaOf(C).sfondo, items, id) : items[0]?.id || 'bosco'); check(id);
    }
    if (!live.src) throw new Error('La macchina fotografica non è pronta');
    frameGif = await frame(GW, GH, C); check(id);
    await pickEffects(id);
    if (mode === 'photo') await photoFlow(id, layout);
    else if (mode === 'video') await videoFlow(id);
    else if (mode === 'scan') await scanFlow(id);
    else await gifFlow(id, mode);
  } catch (e) {
    if (e === STOP || id !== run) return;
    console.error(e);
    count.hidden = true; frozen = false;
    show('solid', el('h2', { textContent: 'Lo scatto non è riuscito' }), el('p', { textContent: e.message || 'Riprova tra un momento.' }), el('div', { className: 'big' }, btn('Riprova', () => begin(mode)), btn('Torna all\'inizio', home, 'sec')));
    backHome(30);
  }
}
function thumb(src, w) { const [a, b] = [src.naturalWidth || src.width, src.naturalHeight || src.height]; const c = canvas(w, (w * b) / a); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }

// Pioggia di oggetti della festa nelle attese brevi e nel saluto finale
const rain = (n = 14) => { const p = ornaments(C); return p.length ? el('div', { className: 'rain' }, ...Array.from({ length: n }, (_, i) => { const im = el('img', { src: p[i % p.length], alt: '' }); im.style.cssText = `left:${(i * 37 + 5) % 97}%;--d:${(-(i * 1.7) % 6).toFixed(1)}s;--k:${5 + (i * 3) % 4}s;--z:${8 + (i * 5) % 9}vh;--r:${(i % 2 ? 1 : -1) * (120 + i * 20)}deg`; return im; })) : null; };
// La frase si dice e si scrive qualche secondo prima dello scatto, così c'è il tempo di mettersi in posa
async function countdown(n, id, words = phrase(C.cheeseText, C), start = '') {
  count.hidden = false; count.className = '';
  const at = Math.min(n, C.cheeseAt), word = el('div', { className: 'say' }), orn = ornaments(C);
  if (start && n - at >= 2) say(C, start);
  for (let i = n; i > 0; i--) {
    if (i === at && words) { word.textContent = words; say(C, words); }
    count.replaceChildren(el('div', { className: 'num' }, orn[0] && el('img', { src: orn[(n - i) % orn.length], alt: '' }), el('span', { textContent: i }), orn[0] && el('img', { src: orn[(n - i + 1) % orn.length], alt: '' })), word); tickSound(C, i === 1);
    await sleep(1000); check(id);
  }
  count.className = 'word'; count.textContent = festaOf(C).fermi;
}
function flash() { const f = $('#flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); shotSound(C); }

async function photoFlow(id, layout) {
  const n = layoutsOf(C)[layout].photos.length, shots = [];
  for (let i = 0; i < n; i++) {
    frozen = false;
    show('shooting', el('div', { className: 'pill', textContent: n > 1 ? `Foto ${i + 1} di ${n}` : 'Guarda l\'obiettivo' }));
    await countdown(i ? C.nextCountdown : C.countdown, id, undefined, i ? '' : C.startText);
    let pic = await takePhoto(); check(id);
    // prima il lampo, poi i conti: così schermo e suono partono nel momento dello scatto
    frozen = true; flash(); count.hidden = true; await sleep(90); check(id);
    let list = null;
    if (C.autoLight && source !== 'demo') try { const [w, h] = dim(pic); if (C.fx) await faces.load().catch(() => {}); list = faces.still(pic, w, h); const fixed = fixLight(pic, list); if (fixed !== pic) { pic.close?.(); pic = fixed; } } catch (e) { console.error(e); } // se non riesce resta la foto com'è
    const c = treat(pic, 2400, undefined, bdImg, faces.net ? list : null); pic.close?.(); shots.push(c);
    // mostra per un attimo la foto appena scattata
    stage.getContext('2d').drawImage(c, 0, 0, stage.width, stage.height);
    await sleep(1300); check(id);
  }
  frozen = false;
  show('solid', rain(), el('h2', { textContent: festaOf(C).preparo }));
  await review(id, { mode: 'photo', layout, shots, filter: 'nessuno' });
}

// Scansione: una riga scende e ferma l'immagine man mano che passa, chi si muove si allunga e si storce
async function scanFlow(id) {
  const W = 1500, H = 1000, out = canvas(W, H), now = canvas(W, H), g = out.getContext('2d'), s = stage.getContext('2d'), LONG = 7000;
  frozen = false;
  show('shooting', el('div', { className: 'pill', textContent: 'Muoviti piano mentre scende la riga!' }));
  await countdown(C.countdown, id, 'Muoviti insieme alla riga!', C.startText);
  count.textContent = 'Via!'; frozen = true; let y = 0; const t0 = performance.now();
  try {
    while (y < H) {
      await new Promise(requestAnimationFrame); check(id);
      treat(shown().src, 0, now); const t = performance.now() - t0, to = Math.min(H, Math.ceil((t / LONG) * H)); if (t > 700) count.hidden = true;
      if (to > y) { g.drawImage(now, 0, y, W, to - y, 0, y, W, to - y); y = to; }
      const k = stage.width / W, q = stage.height / H; s.drawImage(now, 0, 0, stage.width, stage.height); if (y) s.drawImage(out, 0, 0, W, y, 0, 0, stage.width, y * q);
      s.save(); s.shadowColor = '#35d6ff'; s.shadowBlur = 30 * k; s.fillStyle = '#dff8ff'; s.fillRect(0, y * q - 3 * q, stage.width, 6 * q); s.restore();
    }
    flash(); stage.getContext('2d').drawImage(out, 0, 0, stage.width, stage.height); await sleep(1300); check(id);
  } finally { if (id === run) frozen = false; }
  show('solid', rain(), el('h2', { textContent: festaOf(C).preparo }));
  await review(id, { mode: 'photo', again: 'scan', layout: 'singola', shots: [out], filter: 'nessuno' });
}

const GW = 600, GH = 400;
let frameGif = null;
// GIF e boomerang: prima si copiano solo i fotogrammi, a tempo giusto; sfondo ed effetti si mettono dopo, mentre gli ospiti aspettano
function grab() {
  const now = shown(), [w, h] = dim(now.src), c = canvas(w, h); c.getContext('2d').drawImage(now.src, 0, 0);
  let list = null; if (fxNow.length && faces.net) try { list = [...(now === match ? faces.faces : faces.live(c, w, h))]; } catch (e) { console.warn(e); faces.stumble(); }
  return { c, list };
}
function snap({ c: src, list }) { const c = treat(src, GW, undefined, bdImg, list || []); c.getContext('2d').drawImage(frameGif, 0, 0); return c.getContext('2d').getImageData(0, 0, GW, GH).data; }
async function encodeGif(frames, delay, bounce) {
  const gif = GIFEncoder();
  const enc = [];
  for (const f of frames) { const palette = quantize(f, 256); enc.push({ palette, index: applyPalette(f, palette) }); await sleep(0); }
  const seq = bounce ? [...enc, ...enc.slice(1, -1).reverse()] : enc;
  for (const e of seq) gif.writeFrame(e.index, GW, GH, { palette: e.palette, delay });
  gif.finish();
  return gif.bytes();
}
async function gifFlow(id, mode) {
  const frames = [], raw = [];
  if (mode === 'gif') {
    for (let i = 0; i < 4; i++) {
      show('shooting', el('div', { className: 'pill', textContent: `Cambia posa: ${i + 1} di 4` }));
      await countdown(i ? 2 : C.countdown, id, i ? 'Cambia posa!' : undefined, i ? '' : C.startText);
      raw.push(grab()); flash(); count.hidden = true; await sleep(350); check(id);
    }
  } else {
    show('shooting', el('div', { className: 'pill', textContent: 'Preparati a muoverti!' }));
    await countdown(C.countdown, id, 'Pronti a muovervi!', C.startText);
    count.textContent = 'Muoviti!'; shotSound(C);
    show('shooting', el('div', { className: 'pill rec', textContent: 'Boomerang' }));
    for (let i = 0; i < 20; i++) { const t = performance.now(); raw.push(grab()); if (i === 6) count.hidden = true; await sleep(Math.max(0, 90 - (performance.now() - t))); check(id); }
  }
  show('solid', rain(), el('h2', { textContent: festaOf(C).preparo }));
  await sleep(60);
  if (mode === 'boomerang') for (let i = raw.length - 2; i >= 0; i--) if (raw[i].list && raw[i].list.length < raw[i + 1].list?.length) raw[i].list = raw[i + 1].list; // chi sfugge in un fotogramma si prende dal successivo
  for (const r of raw) { frames.push(snap(r)); await sleep(0); check(id); }
  const data = await encodeGif(frames, mode === 'gif' ? 450 : 70, mode === 'boomerang');
  check(id);
  await review(id, { mode, ext: 'gif', data });
}

async function videoFlow(id) {
  const w = 1056, h = 704, c = canvas(w, h), g = c.getContext('2d');
  let mic = null;
  try { mic = await navigator.mediaDevices.getUserMedia({ audio: C.micId ? { deviceId: { exact: C.micId } } : true }); } catch { toast('Nessun microfono: il video sarà senza audio'); }
  const stream = c.captureStream(25), fr = await frame(w, h, C);
  try {
    show('shooting', el('div', { className: 'pill', textContent: `Video di ${C.videoSeconds} secondi` }));
    await countdown(C.countdown, id, 'Pronti per il video!', C.startText);
    count.textContent = 'Azione!'; hush(); // la voce non deve finire nel video
    const type = ['video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,opus', 'video/mp4', 'video/webm;codecs=vp8,opus'].find((t) => MediaRecorder.isTypeSupported(t));
    const draw = () => { treat(shown().src, 0, c); g.drawImage(fr, 0, 0); };
    draw();
    recording = c;
    const timer = setInterval(() => { try { draw(); } catch {} }, 40);
    let blob;
    try {
      mic?.getAudioTracks().forEach((t) => stream.addTrack(t));
      const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6 });
      const parts = [];
      rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
      const end = new Promise((res, rej) => { rec.onstop = res; rec.onerror = (e) => rej(e.error || new Error('Registrazione non riuscita')); });
      rec.start();
      const pill = el('div', { className: 'pill rec' });
      show('shooting', pill);
      for (let s = C.videoSeconds; s > 0; s--) { pill.textContent = `${s} s`; if (s === C.videoSeconds - 1) count.hidden = true; await Promise.race([sleep(1000), end]); check(id); }
      rec.stop(); await end;
      blob = new Blob(parts, { type });
    } finally { clearInterval(timer); recording = null; }
    if (blob.size < 1000) throw new Error('Il video è vuoto');
    show('solid', rain(), el('h2', { textContent: festaOf(C).preparo }));
    const data = await blob.arrayBuffer(); check(id);
    await review(id, { mode: 'video', ext: type.includes('mp4') ? 'mp4' : 'webm', data });
  } finally { stream.getTracks().forEach((t) => t.stop()); mic?.getTracks().forEach((t) => t.stop()); }
}

async function review(id, r) {
  let saved = null, sheet = null, queue = Promise.resolve();
  const out = el('div', { className: 'out' }), qrs = el('div', { className: 'qrs' });
  const build = async () => {
    let files;
    if (r.mode === 'photo') {
      sheet = await compose(r.layout, r.shots, C, r.filter);
      out.replaceChildren(sheet.share);
      files = [{ ext: 'jpg', data: await jpg(sheet.share) }];
      if (r.shots.length > 1) for (const s of r.shots) { const c = canvas(1800, 1200), g = c.getContext('2d'); g.filter = FILTERS[r.filter].css; g.drawImage(s, 0, 0, 1800, 1200); files.push({ ext: 'jpg', data: await jpg(c, 0.9) }); }
    } else files = [{ ext: r.ext, data: r.data }];
    saved = await api.saveSession({ id: saved?.id, type: r.mode, files });
  };
  await build(); check(id);
  music(C); if (C.readyText) setTimeout(() => { if (id === run) say(C, C.readyText); }, C.readyMusic ? 2400 : 0);
  const kind = r.again || r.mode, IT = { photo: ['Scatta nuova foto', 'questa foto'], gif: ['Fai un\'altra GIF', 'questa GIF'], boomerang: ['Fai un altro boomerang', 'questo boomerang'], video: ['Fai un altro video', 'questo video'] }[r.mode];
  const done = btn('Fine', () => thanks(id), 'sec'), more = btn(IT[0], () => begin(kind)); // quella appena fatta resta salvata
  // Rifai butta via lo scatto: sta sotto la foto, lontano dagli altri tasti, e chiede conferma
  const redo = el('div', { className: 'redo' }), ask = () => { backHome(C.reviewSeconds); redo.replaceChildren(el('span', { textContent: `Cancello ${IT[1]}?` }), btn('Sì, cancella e rifai', () => { const s = saved; begin(kind); if (s) api.deleteSession(s.id); }, 'sure'), btn('No, tienila'.replace('tienila', r.mode === 'photo' || r.mode === 'gif' ? 'tienila' : 'tienilo'), calm)); };
  function calm() { redo.replaceChildren(btn('Non ti piace? Rifai', ask, 'link')); } calm();
  const side = el('div', { className: 'side' }, el('h2', { textContent: { photo: 'Che bella foto!', gif: 'La tua GIF è pronta', boomerang: 'Il tuo boomerang è pronto', video: 'Il tuo video è pronto' }[r.mode] }));
  if (r.mode === 'photo') {
    if (C.filters) {
      const box = el('div', { className: 'filters' });
      for (const [k, f] of Object.entries(FILTERS)) box.append(el('button', { textContent: f.label, className: k === r.filter ? 'on' : '', onclick: (e) => {
        r.filter = k; box.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === e.currentTarget)); backHome(C.reviewSeconds);
        queue = queue.then(() => { if (id === run && r.filter === k) return build(); }).catch((x) => toast(x.message));
      } }));
      side.append(box);
    }
  } else {
    const url = URL.createObjectURL(new Blob([r.data], { type: r.ext === 'gif' ? 'image/gif' : 'video/' + r.ext }));
    out.append(r.ext === 'gif' ? el('img', { src: url }) : el('video', { src: url, autoplay: true, loop: true, controls: false }));
  }
  if (r.mode === 'photo' && C.printOn) side.append(printBox(() => queue.then(async () => ({ id: saved.id, data: await jpg(printable(sheet.print), 0.96) })), id));
  const filters = side.querySelector('.filters');
  side.append(qrs, ...(filters ? [filters] : []), el('div', { className: 'big' }, more, done));
  const q = await api.qr(saved.token); check(id);
  if (q?.img) {
    if (q.wifi) qrs.append(el('div', {}, el('img', { src: q.wifi, alt: '' }), '1. Entra nel Wi-Fi'));
    qrs.append(el('div', {}, el('img', { src: q.img, alt: '' }), q.wifi ? '2. ' + C.qrText : C.qrText));
    qrs.dataset.url = q.url;
  } else if (q?.error) qrs.append(el('p', { textContent: 'QR non disponibile: ' + q.error }));
  show('solid', el('div', { className: 'review' }, el('div', { className: 'left' }, out, redo), side));
  backHome(C.reviewSeconds);
  if (r.mode === 'photo' && C.printOn && C.autoPrint) side.querySelector('.doprint').click();
}

// Sotto il 100% si rimpicciolisce dentro l'immagine: il foglio mandato alla stampante resta sempre pieno,
// perché la SELPHY rifiuta ("Misura carta non corretta") una pagina con il bordo vuoto.
function printable(src) {
  const c = toPortrait(src), k = C.zoom / 100;
  if (!(k < 1)) return c;
  const W = c.width, H = c.height, o = canvas(W, H), g = o.getContext('2d');
  const mx = Math.ceil((W * (1 - k)) / 2), my = Math.ceil((H * (1 - k)) / 2);
  g.imageSmoothingQuality = 'high';
  // al centro l'immagine, intorno i suoi ultimi pixel allungati: riempiono il bordo che la stampante taglia
  const xs = [[0, 3, 0, mx], [W - 3, 3, W - mx, mx], [0, W, mx, W - 2 * mx]], ys = [[0, 3, 0, my], [H - 3, 3, H - my, my], [0, H, my, H - 2 * my]];
  for (const [sx, sw, dx, dw] of xs) for (const [sy, sh, dy, dh] of ys) g.drawImage(c, sx, sy, sw, sh, dx, dy, dw, dh);
  return o;
}
function printBox(get, id) {
  let n = 1;
  const o = el('output', { textContent: '1' });
  const go = btn('Stampa', async () => {
    go.disabled = true; go.textContent = 'Invio…'; backHome(C.reviewSeconds);
    const r = await api.print({ ...(await get()), copies: n });
    if (id !== run) return;
    if (r.ok) { go.textContent = 'In stampa'; toast('Ritira la foto dalla stampante'); } else { go.disabled = false; go.textContent = 'Stampa'; toast('Stampa non riuscita: ' + (r.error || 'errore della stampante')); }
  }, 'doprint');
  const set = (d) => { n = Math.max(1, Math.min(C.maxCopies, n + d)); o.textContent = n; backHome(C.reviewSeconds); };
  return el('div', { className: 'big step' }, ...(C.maxCopies > 1 ? [btn('−', () => set(-1), 'sec'), o, btn('+', () => set(1), 'sec')] : []), go);
}
const bye = () => (C.thanksText && C.thanksText !== 'Grazie!' ? C.thanksText : festaOf(C).grazie);
function thanks(id) { if (id !== run) return; run++; show('solid', rain(20), el('h1', { textContent: bye() })); backHome(2.5); }

const eventUrl = (f) => 'booth://event/' + f.split('/').map(encodeURIComponent).join('/');
const mediaEl = (f) => (/\.(mp4|webm)$/.test(f) ? el('video', { src: eventUrl(f), muted: true, preload: 'metadata' }) : el('img', { src: eventUrl(f), loading: 'lazy' }));
async function gallery() {
  const id = ++run; const list = (await api.sessions()).slice(0, 120);
  if (id !== run) return;
  show('solid', el('h2', { textContent: list.length ? festaOf(C).galleria : festaOf(C).vuoto }),
    el('div', { className: 'gal' }, ...list.map((s) => el('button', { onclick: () => openShot(s) }, mediaEl(s.files[0])))),
    el('div', { className: 'big' }, btn('Indietro', home)));
  backHome(60);
}
// Ristampa uno scatto già salvato: la striscia torna doppia sul foglio
async function reprint(s, f = s.files[0]) {
  const im = await image(eventUrl(f)); let c = canvas(im.naturalWidth, im.naturalHeight); c.getContext('2d').drawImage(im, 0, 0);
  if (c.width * 2 < c.height) { const d = canvas(c.width * 2, c.height), g = d.getContext('2d'); g.drawImage(c, 0, 0); g.drawImage(c, c.width, 0); c = d; }
  return { id: s.id, data: await jpg(printable(c), 0.96) };
}
// Scheda Scatti: la foto si apre grande, con QR, stampa e frecce
async function viewShot(list, i) {
  const s = list[i], box = $('#picker'), big = el('div', { className: 'big1' }), side = el('div', { className: 'side1' });
  const shut = () => { box.hidden = true; box.className = ''; box.replaceChildren(); };
  let file = s.files[0];
  const put = (f) => {
    file = f; const m = mediaEl(f); if (m.tagName === 'VIDEO') Object.assign(m, { autoplay: true, loop: true, controls: true });
    big.replaceChildren(m); side.querySelectorAll('.minis button').forEach((b, k) => b.classList.toggle('on', s.files[k] === f));
  };
  const go = (d) => () => viewShot(list, i + d);
  const bin = btn('Cestina', async () => {
    if (!bin.classList.contains('sure')) { bin.classList.add('sure'); bin.textContent = 'Tocca ancora per cestinare'; return; }
    await api.deleteSession(s.id); const rest = list.filter((x) => x !== s); openTab('scatti');
    if (rest.length) viewShot(rest, Math.min(i, rest.length - 1)); else shut();
  }, 'btn');
  side.append(el('p', { textContent: `${NAMES[s.type]} delle ${new Date(s.at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })} · ${i + 1} di ${list.length}` }),
    el('div', { className: 'row' }, Object.assign(btn('‹ Prima', go(-1), 'btn'), { disabled: i === 0 }), Object.assign(btn('Dopo ›', go(1), 'btn'), { disabled: i === list.length - 1 })));
  if (s.files.length > 1) side.append(el('div', { className: 'row minis' }, ...s.files.map((f) => el('button', { onclick: () => put(f) }, mediaEl(f)))));
  const qr = el('div', { className: 'qr1' }); side.append(qr);
  if (s.type === 'photo') {
    const p = btn('Stampa', async () => {
      p.disabled = true; p.textContent = 'Invio…';
      const r = await reprint(s, file).then((d) => api.print({ ...d, copies: 1 })).catch((e) => ({ error: e.message }));
      p.disabled = false; p.textContent = 'Stampa'; toast(r.ok ? 'Inviata alla stampante' : 'Stampa non riuscita: ' + (r.error || 'errore della stampante'), 6000);
    }, 'btn');
    side.append(el('div', { className: 'row' }, p));
  }
  side.append(el('div', { className: 'row' }, bin), el('div', { className: 'row' }, btn('Chiudi', shut, 'btn shut')));
  box.className = 'viewer'; box.replaceChildren(big, side); box.hidden = false; put(file);
  const q = await api.qr(s.token);
  if (q?.img) qr.append(el('img', { src: q.img, alt: '' }), 'Inquadra per scaricare'); else if (q?.error) qr.append('QR non disponibile: ' + q.error);
}
async function openShot(s) {
  const id = ++run, m = mediaEl(s.files[0]);
  if (m.tagName === 'VIDEO') Object.assign(m, { autoplay: true, loop: true, muted: false });
  const side = el('div', { className: 'side' }), q = await api.qr(s.token);
  if (id !== run) return;
  if (q?.img) side.append(el('div', { className: 'qrs' }, ...(q.wifi ? [el('div', {}, el('img', { src: q.wifi, alt: '' }), '1. Entra nel Wi-Fi')] : []), el('div', {}, el('img', { src: q.img, alt: '' }), q.wifi ? '2. ' + C.qrText : C.qrText)));
  if (s.type === 'photo' && C.printOn) side.append(printBox(() => reprint(s), id));
  side.append(el('div', { className: 'big' }, btn('Indietro', gallery)));
  show('solid', el('div', { className: 'review' }, el('div', { className: 'out' }, m), side)); backHome(C.reviewSeconds);
}

// uscita operatore
$('#exit').onclick = () => askPin();
const exitHint = () => { $('#exitHint').textContent = 'Per tornare qui: tocca Esci in alto a sinistra' + (C.pin ? `, poi scrivi il PIN ${C.pin}.` : '.'); };
let taps = [];
$('#corner').onclick = () => { taps = [...taps.filter((t) => Date.now() - t < 3000), Date.now()]; if (taps.length >= 5) { taps = []; askPin(); } };
function askPin() {
  if (!C.pin) return leave();
  run++; frozen = false; count.hidden = true;
  // Conta solo la parte finale di ciò che si scrive: una cifra di troppo non blocca i tentativi dopo.
  let v = '', lastK = '', lastT = 0, bad;
  const d = el('h2', { textContent: 'PIN operatore' });
  const add = (k) => {
    const now = performance.now();
    if (k === lastK && now - lastT < 180) return; // tocco letto due volte dallo schermo
    lastK = k; lastT = now; backHome(20); clearTimeout(bad);
    v = (v + k).slice(-C.pin.length);
    if (v === C.pin) return leave();
    d.textContent = '•'.repeat(v.length);
    if (v.length >= C.pin.length) bad = setTimeout(() => { v = ''; d.textContent = 'PIN sbagliato, riprova'; }, 1500);
  };
  // Senza tastiera non c'è Alt+F4: tenere premuto il titolo per 8 secondi fa uscire anche senza PIN.
  let hold;
  const stopHold = () => clearTimeout(hold);
  d.className = 'hold'; d.onpointerdown = () => { stopHold(); hold = setTimeout(leave, 8000); };
  d.onpointerup = d.onpointercancel = d.onpointerleave = stopHold;
  const clear = () => { v = ''; clearTimeout(bad); d.textContent = 'PIN operatore'; };
  show('solid', d, el('div', { className: 'big pad' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => press(btn(k), () => add('' + k))), btn('✕', home, 'sec'), press(btn(0), () => add('0')), press(btn('C', null, 'sec'), clear)));
  pinKey = add; backHome(20);
}
let pinKey = null;
addEventListener('keydown', (e) => {
  if (!inGuest || e.repeat) return;
  if (e.key === 'Escape') { e.preventDefault(); return askPin(); }
  if (screen.querySelector('.pad')) { if (/^\d$/.test(e.key)) pinKey(e.key); return; }
  if ([' ', 'Enter', 'PageDown', 'PageUp'].includes(e.key) && keyStart && Date.now() - lastAct > 600) { e.preventDefault(); lastAct = Date.now(); keyStart(); }
});
addEventListener('contextmenu', (e) => e.preventDefault());

// Chi riconosce le persone serve sia senza telo sia per la scelta automatica
const needBody = () => { if (C.chroma && C.keyMode !== 'telo') loadBody().catch((e) => { console.error(e); toast('Le persone non si riconoscono su questo PC: uso solo il telo verde'); }); };
async function enter() {
  const ms = Object.values(C.modes).some(Boolean);
  if (!ms) return toast('Attiva almeno una modalità nella scheda Evento');
  if (!live.src) toast('Attenzione: la macchina non è ancora pronta');
  await setBackdrop(null);
  peekStop(); backStop(); filmStop = true; applyTheme(); inGuest = true; $('#operator').hidden = true; guest.hidden = false;
  await api.kiosk(true); home();
  if (C.fx) faces.load().then(() => (C.fxGuest ? fxAllowed() : C.fxFixed).some((k) => EFFECTS[k]?.v || EFFECTS[k]?.c) && loadBody()).catch((e) => console.error(e));
  needBody();
}
async function leave() {
  guard();
  run++; clearTimeout(idle); endAttract(); backStop(); inGuest = false; frozen = false; hush(); guest.hidden = true; count.hidden = true; $('#operator').hidden = false;
  await api.kiosk(false); I = await api.info(); await previewBackdrop(); openTab(tab);
}
$('#start').onclick = () => { commit(); return enter(); };
// Chiudere il programma: due tocchi, così non succede per sbaglio
let quitT;
$('#quit').onclick = async (e) => {
  const b = e.currentTarget;
  if (b.classList.contains('sure')) { commit(); await flush(); return api.quit(); }
  b.classList.add('sure'); b.textContent = 'Tocca ancora per chiudere'; clearTimeout(quitT);
  quitT = setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Chiudi il programma'; }, 4000);
};

// ============ aggiornamenti ============
const upBtn = $('#update');
let upFound = null, upBusy = false;
$('#ver').textContent = 'Versione ' + I.version + (I.portable ? ' · da installare' : '');
function upIdle() { upFound = null; upBtn.className = ''; upBtn.textContent = 'Cerca aggiornamenti'; }
async function checkUpdate(manual) {
  if (upBusy) return;
  upBusy = true;
  if (manual) { upBtn.disabled = true; upBtn.textContent = 'Controllo…'; await flush(); }
  const r = await api.updateCheck().catch((e) => ({ error: e.message }));
  upBusy = false; upBtn.disabled = false; upIdle();
  if (r.version && (!r.bad || manual)) {
    upFound = r; upBtn.className = 'new'; upBtn.textContent = r.setup ? (r.same ? 'Installa sul PC' : 'Installa la ' + r.version) : (r.full ? 'Scarica la ' : 'Aggiorna alla ') + r.version;
    if (r.bad) toast(`La versione ${r.version} non si era avviata su questo PC. Puoi riprovare.`, 8000);
  } else if (manual) toast(r.error || 'Hai già l\'ultima versione');
}
upBtn.onclick = async () => {
  if (!upFound) return checkUpdate(true);
  if (upFound.full) { toast('Questa versione cambia anche il motore: scarica e apri NookBooth-Installa.exe', 9000); return api.openRelease(); }
  upBusy = true; upBtn.disabled = true; $('#start').disabled = true; upBtn.textContent = 'Scarico…'; commit();
  await flush();
  const r = await api.updateInstall();
  if (r.setup) { upBtn.textContent = 'Installo…'; toast('NookBooth si chiude e si riapre da solo tra poco. Aspetta un minuto.', 20000); return; }
  if (r.ok) { upBtn.textContent = 'Riavvio…'; return; }
  upBusy = false; upBtn.disabled = false; $('#start').disabled = false; toast(r.error, 8000); checkUpdate(false);
};
api.onUpdateProgress((p) => { upBtn.textContent = `Scarico… ${p}%`; });
upIdle();
setInterval(() => { if (!inGuest) checkUpdate(false); }, 3 * 3600e3);

// ============ pannello operatore ============
let saveT, pending = {};
async function flush() { clearTimeout(saveT); const p = pending; pending = {}; if (Object.keys(p).length) { I = await api.saveCfg(p); if (I.shareError) toast('Condivisione: ' + I.shareError); } }
function set(k, v, { now, redraw } = {}) {
  C[k] = v; pending[k] = v; clearTimeout(saveT); saveT = setTimeout(flush, now ? 0 : 400);
  exitHint(); sheetSoon(); peekHome(); if (redraw) openTab(tab);
}
const row = (label, ctl, hint) => el('div', { className: 'f' }, el('label', { textContent: label, onclick: () => { if (ctl.type === 'checkbox') ctl.click(); } }), ctl, hint ? el('div', { className: 'hint', textContent: hint }) : null);
const text = (k, o = {}) => el('input', { type: o.type || 'text', value: C[k], placeholder: o.ph || '', oninput: (e) => set(k, e.target.value) });
const num = (k, min, max) => {
  const put = (x) => { const v = Math.max(min, Math.min(max, Math.round(+x) || min)); i.value = v; set(k, v); };
  const i = el('input', { type: 'number', min, max, value: C[k], onchange: () => put(i.value) });
  return el('div', { className: 'row' }, btn('−', () => put(+i.value - 1), 'btn pm'), i, btn('+', () => put(+i.value + 1), 'btn pm'));
};
const tick2 = (k, after) => el('input', { type: 'checkbox', checked: C[k], onchange: (e) => { set(k, e.target.checked); after?.(); } });
const range = (k, min, max) => el('input', { type: 'range', min, max, value: C[k], oninput: (e) => set(k, +e.target.value) });
const color = (k) => el('input', { type: 'color', value: C[k], oninput: (e) => { set(k, e.target.value); } });
// Colori grandi da toccare; "Auto" lascia scegliere al programma
const TINTS = ['#ffffff', '#fff1cf', '#f0c869', '#ffb84d', '#e2574c', '#8c1c2b', '#ef8fb0', '#7fc99a', '#1f6b4a', '#8ec5ea', '#1f4e8c', '#12304a', '#5a3510', '#111111'];
function tints(value, put) {
  const box = el('div', { className: 'row tints' });
  const draw = (v) => box.replaceChildren(
    el('button', { textContent: 'Auto', className: v ? '' : 'on', onclick: () => go('') }),
    ...TINTS.map((t) => el('button', { className: v === t ? 'on' : '', style: 'background:' + t, ariaLabel: t, onclick: () => go(t) })),
    el('input', { type: 'color', value: v || '#ffffff', oninput: (e) => put(e.target.value), onchange: (e) => go(e.target.value) }));
  const go = (v) => { put(v); draw(v); };
  draw(value);
  return box;
}
const TITLE = 'Colore del titolo', SUB = 'Colore seconda riga e data';
const select = (k, opts, after) => { const s = el('select', { onchange: async (e) => { set(k, e.target.value); await flush(); after?.(); } }, ...opts.map(([v, t]) => el('option', { value: v, textContent: t }))); s.value = C[k]; if (s.selectedIndex < 0) s.selectedIndex = 0; return s; };
// La cornice fotografica di una festa copre colori e disegni: cambiando tema o decorazione lascia il posto
function dropFrame() { if (stockItem(C.background || '')?.festa) set('background', ''); }
// Scheda grafica: Chromium la usa da solo; qui si vede se lavora davvero e, se dà problemi, si spegne
const gpuPick = () => { const s = el('select', { onchange: async () => { await flush(); toast('Riavvio il programma…'); await api.gpu(s.value); } }, el('option', { value: 'auto', textContent: 'Automatica' }), el('option', { value: 'off', textContent: 'Spenta' })); s.value = I.gpu.mode; return s; };
const gpuName = () => { // vuoto se i conti li fa il processore
  const g = canvas(8, 8).getContext('webgl'), x = g?.getExtension('WEBGL_debug_renderer_info'), n = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; g?.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|basic render|software/i.test(n) ? '' : n;
};
function gpuText() {
  const real = gpuName(), name = (real.match(/ANGLE \([^,]*, ([^,(]*)/)?.[1] || real).trim(), v = speed.info;
  return (real ? `In uso: ${name}.` : 'Il programma non trova una scheda grafica utilizzabile e fa tutto il processore: va più lento. Di solito manca il driver della scheda video in Windows.')
    + (v ? ` Ricerca dei visi: ${v.on === 'GPU' ? `scheda grafica, ${v.gpuMs}` : `processore, ${v.ms}`} millesimi di secondo.` : '') + ' Se vedi difetti sullo schermo, spegnila. Cambiandola il programma si riavvia.';
}
const imgPick = (k) => el('div', { className: 'row' }, C[k] ? el('img', { src: assetUrl(C[k]), style: 'height:46px;max-width:120px;object-fit:contain' }) : null,
  btn(C[k] ? 'Cambia' : 'Scegli immagine', async () => {
    const f = await pickBg(k); if (!f) return;
    const it = k === 'background' && stockItem(f);
    if (it) { set('bg', it.bg); set('ink', it.ink); set('accent', it.accent); set('decor', 'nessuna'); }
    set(k, f, { redraw: true });
  }, 'btn'), C[k] ? btn('Togli', () => set(k, '', { redraw: true }), 'btn') : null);
// Raccolta a schermo: si sceglie con un tocco, senza cercare file
function choosePic(kind, title, w, h) {
  return new Promise((res) => {
    const box = $('#picker'), end = (v) => { box.hidden = true; box.replaceChildren(); res(v); };
    box.replaceChildren(el('h1', { textContent: title }), el('div', { className: 'row stock' }, ...[].concat(kind).flatMap((k) => Object.entries(STOCK[k]).map(([id, it]) =>
      el('button', { className: 'pick', onclick: () => end(`stock:${k}/${id}`) }, el('img', { src: stockUrl(`stock:${k}/${id}`, w, h, true), alt: '' }), it.label)))),
    el('div', { className: 'row' }, btn('Usa un\'immagine del PC', async () => { const f = await api.pickImage(); if (f) end(f); }, 'btn'), btn('Annulla', () => end(''), 'btn')));
    box.hidden = false;
  });
}
// Caratteri: ognuno mostra il titolo scritto davvero così
function chooseFont(now, title) {
  return new Promise((res) => {
    const box = $('#picker'), end = (v) => { box.hidden = true; box.replaceChildren(); res(v); };
    box.replaceChildren(el('h1', { textContent: 'Scegli il carattere' }), el('div', { className: 'row fonts stock' }, ...Object.entries(FONTS).map(([k, f]) =>
      el('button', { className: 'pick' + (k === now ? ' on' : ''), onclick: () => end(k) }, el('b', { textContent: title || 'Buon Natale', style: `font-family:${f[1]}` }), f[0]))),
    el('div', { className: 'row' }, btn('Annulla', () => end(''), 'btn')));
    box.hidden = false;
    // i titoli lunghi si rimpiccioliscono finché ci stanno
    fonts().then(() => box.querySelectorAll('b').forEach((b) => { for (let z = 36; b.scrollWidth > b.clientWidth && z > 12; z -= 2) b.style.fontSize = z + 'px'; }));
  });
}
const fontPick = (now, title, put) => {
  const b = btn('', async () => { const k = await chooseFont(now(), title()); if (k) { put(k); show(); } }, 'btn fontbtn');
  const show = () => { const f = FONTS[now()] || FONTS.Bricolage; b.textContent = f[0]; b.style.fontFamily = f[1]; };
  show(); return b;
};
const pickBg = async (k, w, h) => (k === 'background' ? choosePic('sfondi', 'Scegli uno sfondo', w, h) : api.pickImage());
const head = (t, l) => [el('h1', { textContent: t }), el('p', { className: 'lead', textContent: l })];

let sheetT, layoutShown = 0;
// Le pose dell'anteprima, una per ogni foto del modello; il verde si toglie una volta sola finché non cambiano le regolazioni
let posed = { key: '', shots: [] };
function people(l, w, bg) {
  const L = typeof l === 'object' ? l : layoutsOf(C)[l], key = JSON.stringify([w, C.chroma, C.keyAuto, C.keyColor, C.keyTol, C.keySoft]), n = Math.min(poses.length, L?.photos.length || 1);
  if (!C.chroma) return studio.slice(0, n);
  if (posed.key !== key || posed.bg !== bg) posed = { key, bg, shots: [] };
  for (let i = posed.shots.length; i < n; i++) posed.shots.push(treat(poses[i], w, null, bg));
  return posed.shots.slice(0, n);
}
function sheetSoon() { clearTimeout(sheetT); sheetT = setTimeout(drawSheet, 120); }
async function drawSheet() {
  const l = C.layouts[layoutShown % Math.max(1, C.layouts.length)] || 'singola';
  const o = await compose(l, people(l, 1200, C.chroma ? await chosen() : null), C);
  $('#sheet').replaceChildren(C.printOn ? o.print : o.share);
}
// Miniatura di uno sfondo: quelli della raccolta hanno già la loro, senza aprire l'immagine grande
// Per "Nessuno sfondo" si vede quello che inquadra adesso la macchina
function nonePic(w) {
  const c = canvas(w, (w * 2) / 3), g = c.getContext('2d'); g.fillStyle = '#2a3550'; g.fillRect(0, 0, c.width, c.height);
  if (live.src && dim(live.src)[0]) cover(g, live.src, { x: 0, y: 0, w: c.width, h: c.height });
  return c;
}
async function bdPic(id, w) {
  if (id.startsWith('f:stock:')) return el('img', { src: stockUrl(id.slice(2), 3, 2, true), alt: '' });
  const im = await backdrop(id).catch(() => null);
  return im && thumb(im, w);
}
const chosen = async () => C.bdFixed === NONE ? null : (await backdrop(C.bdFixed).catch(() => null)) || backdrop('bosco'); // l'immagine può essere stata tolta
const previewBackdrop = async () => { bdId = null; bdImg = C.chroma && tab === 'verde' ? await chosen() : null; };

const themePics = {};

const HOMEKEYS = ['homeTitle', 'homeTitleOn', 'homeFont', 'homeTitleSize', 'homeBg', 'homeInk', 'homeBtn', 'homeBtnInk', 'homeBtnSize', 'homeShape', 'homeDecor', 'homeImage', 'homeShade', 'homePos', 'homeLogo', 'homeNames', 'galleryText', 'homeText'];
// ============ occasioni ============
// L'occasione in uso si salva da sola: passando a un'altra non si perde niente
function keepOccasion() {
  const l = structuredClone(C.occasions), now = l.find((o) => o.id === C.occasion);
  if (now) now.look = snapshot(C); else { const id = 'o' + Date.now(); l.push({ id, name: C.eventName || 'Evento', look: snapshot(C) }); set('occasion', id); }
  set('occasions', l);
  return l;
}
async function useLook(look) {
  const full = { ...snapshot(I.defaults), ...structuredClone(look) };
  for (const k of LOOK) if (full[k] !== undefined) set(k, full[k]);
  layoutShown = 0; applyTheme(); await flush(); await openTab(tab);
}
async function useOccasion(id) {
  const o = keepOccasion().find((x) => x.id === id); if (!o) return;
  set('occasion', id); await useLook(o.look); toast(`Ora è attiva: ${o.name}`);
}
async function newOccasion(name, look) {
  const l = keepOccasion(), id = 'o' + Date.now() + 'n', used = new Set(l.map((o) => o.name));
  let n = name; for (let i = 2; used.has(n); i++) n = `${name} ${i}`;
  if (n !== name) look = { ...look, eventName: `${look.eventName || I.defaults.eventName} ${n.slice(name.length + 1)}` }; // ogni occasione ha la sua cartella di scatti
  set('occasions', [...l, { id, name: n, look }]); set('occasion', id);
  await useLook(look); toast(`Creata e attiva: ${n}`);
}
const lookPic = async (look) => { const c = { ...C, ...snapshot(I.defaults), ...look }; return thumb((await compose(LAYOUTS.singola, studio, c)).share, 300); };

// ============ riepilogo della serata ============
let filmBusy = false, filmStop = false, filmCount = 30, filmMusic = null;
const NAMES = { ...MODES, film: 'Video finale' };
function recap(list) {
  const shots = list.filter((s) => s.type !== 'film'), n = (t) => shots.filter((s) => s.type === t).length, prints = shots.reduce((a, s) => a + (s.prints || 0), 0);
  if (!shots.length) return [];
  const hours = {}; for (const s of shots) { const h = new Date(s.at).getHours(); hours[h] = (hours[h] || 0) + 1; }
  const [top, many] = Object.entries(hours).sort((a, b) => b[1] - a[1])[0], clock = (s) => new Date(s.at).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const box = (v, t) => el('div', { className: 'stat' }, el('b', { textContent: v }), t), photos = shots.filter((s) => s.type === 'photo').length, film = list.find((s) => s.type === 'film');
  const bar = el('progress', { max: 1, value: 0, hidden: true }), note = el('p', { className: 'lead', style: 'margin:10px 0 0' });
  const say2 = () => { const k = Math.min(filmCount, photos); note.textContent = photos ? `${k} foto, circa ${Math.round(filmSeconds(k) / 5) * 5} secondi. Prima quelle più stampate, poi le altre lungo tutta la serata.` : 'Serve almeno una foto.'; };
  const choice = el('div', { className: 'row bar' }, ...[15, 30, 60].map((k) => btn(`${k} foto`, (e) => { filmCount = k; choice.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === e.currentTarget)); say2(); }, 'btn' + (filmCount === k ? ' on' : ''))));
  const song = el('select', { onchange: (e) => { filmMusic = e.target.value; } }, ...Object.entries(BACK).map(([v, t]) => el('option', { value: v, textContent: t }))); song.value = filmMusic ?? C.bgMusic;
  const make = btn(film ? 'Rifai il video finale' : 'Crea il video finale', async () => {
    if (filmBusy) { filmStop = true; return; }
    if (!photos) return toast('Serve almeno una foto');
    const best = pickBest(shots, filmCount), dir = C.eventName; filmBusy = true; filmStop = false; make.textContent = 'Interrompi'; bar.hidden = false; note.textContent = 'Creo il video: dura quanto il filmato. Resta su questa scheda.';
    try {
      const f = await makeFilm({ cfg: homeLook(), urls: best.map((s) => eventUrl(s.files[0])), music: backUrl({ ...C, bgMusic: song.value }), end: [bye(), `${shots.length} scatti insieme`], onProgress: (p) => { bar.value = p; }, stop: () => filmStop || tab !== 'scatti' || C.eventName !== dir });
      if (!f) toast('Video interrotto');
      else { const old = (await api.sessions()).find((s) => s.type === 'film'); await api.saveSession({ id: old?.id, type: 'film', files: [f] }); toast('Il video finale è pronto', 6000); }
    } catch (e) { console.error(e); toast('Il video non è riuscito: ' + e.message, 9000); }
    filmBusy = false; if (tab === 'scatti' && !inGuest) openTab(tab);
  }, 'btn');
  say2();
  return [el('div', { className: 'stats' }, box(n('photo'), 'Foto'), box(n('gif') + n('boomerang'), 'GIF e boomerang'), box(n('video'), 'Video'), box(prints, 'Stampe'), box(`${top}-${(+top + 1) % 24}`, `Ora di punta, ${many} scatti`)),
    el('p', { className: 'lead', textContent: `Primo scatto ${clock(shots[shots.length - 1])}, ultimo ${clock(shots[0])}.` }),
    el('div', { className: 'filmbox' }, el('h3', { textContent: 'Video finale' }), choice, el('div', { className: 'row' }, el('span', { textContent: 'Musica' }), song), note, bar, el('div', { className: 'row', style: 'margin-top:12px' }, make, film ? btn('Guarda il video e il QR', () => viewShot(list, list.indexOf(film)), 'btn') : null))];
}

const TABS = {
  occasioni: ['Occasioni', async () => {
    const list = keepOccasion(), mine = el('div', { className: 'row' }), ready = el('div', { className: 'row' });
    for (const o of list) {
      const on = o.id === C.occasion;
      const del = btn('Elimina', async () => { if (del.dataset.sure) { set('occasions', C.occasions.filter((x) => x.id !== o.id), { redraw: true }); return; } del.dataset.sure = 1; del.textContent = 'Tocca ancora'; setTimeout(() => { delete del.dataset.sure; del.textContent = 'Elimina'; }, 4000); }, 'btn');
      mine.append(el('div', { className: 'model' }, el('button', { className: 'pick occ' + (on ? ' on' : ''), onclick: () => { if (!on) useOccasion(o.id); } }, await lookPic(o.look), o.name),
        on ? btn('Duplica', () => newOccasion(o.name + ' copia', { ...snapshot(C), eventName: C.eventName + ' copia' }), 'btn') : del));
    }
    for (const [, t] of Object.entries(READYMADE)) ready.append(el('button', { className: 'pick occ', onclick: () => newOccasion(t.label, t.look()) }, await lookPic(t.look()), t.label));
    const now = list.find((o) => o.id === C.occasion);
    return [...head('Occasioni', 'Ogni occasione ha titolo, grafiche, schermate, suoni e cartella degli scatti suoi. Le modifiche si salvano da sole in quella attiva.'),
      row('Le tue occasioni', mine, 'Tocca un\'occasione per usarla. Quella attiva ha il bordo verde.'),
      row('Nome di quella attiva', el('input', { type: 'text', value: now.name, oninput: (e) => { const l = structuredClone(C.occasions); l.find((o) => o.id === C.occasion).name = e.target.value || 'Senza nome'; set('occasions', l); }, onchange: () => { if (tab === 'occasioni') openTab(tab); } })),
      row('Titolo per gli ospiti', text('eventName'), 'Compare sulle schermate e sulle foto.'),
      row('Creane una nuova', ready, 'Parte da un modello pronto, poi la cambi come vuoi nelle schede Schermate, Grafica e Suoni.')];
  }],
  evento: ['Evento', async () => [...head('Evento', 'Ogni evento ha la sua cartella con foto, GIF, video e originali.'),
    row('Nome evento', text('eventName'), 'Compare sulla schermata iniziale e sulle stampe.'),
    row('Seconda riga', text('eventSub')), row('Scrivi la data', tick2('date')),
    row('Cosa possono fare', el('div', { className: 'row' }, ...Object.entries(MODES).map(([m, t]) => el('label', { className: 'row', style: 'gap:7px;font-weight:400;margin-right:12px' }, el('input', { type: 'checkbox', checked: C.modes[m], onchange: (e) => set('modes', { ...C.modes, [m]: e.target.checked }) }), t)))),
    row('Conto alla rovescia', num('countdown', 1, 15), 'Secondi prima del primo scatto.'), row('Tra uno scatto e l\'altro', num('nextCountdown', 1, 10)),
    row('Durata video', num('videoSeconds', 3, 60), 'In secondi.'), row('Torna alla home dopo', num('reviewSeconds', 10, 300), 'Secondi senza tocchi sulla schermata finale.'),
    row('Filtri foto', tick2('filters')), row('Galleria per gli ospiti', tick2('gallery'), 'Se la attivi, tutti possono vedere e scaricare gli scatti di tutti.'),
    row('PIN per uscire', el('input', { type: 'text', inputMode: 'numeric', maxLength: 8, value: C.pin, oninput: (e) => { e.target.value = e.target.value.replace(/\D/g, ''); set('pin', e.target.value); } }), 'Vuoto: nessun PIN. Se lo dimentichi: tocca Esci e tieni premuta la scritta "PIN operatore" per 8 secondi.'),
    row('Tastiera a schermo', tick2('osk', oskMode), 'Compare quando tocchi un campo da scrivere.'),
    row('Apri NookBooth con Windows', el('input', { type: 'checkbox', checked: C.autoStart, onchange: async (e) => { const on = (C.autoStart = e.target.checked), ok = await api.autoStart(on); toast(I.portable ? 'Prima tocca Installa sul PC, in basso a sinistra' : !ok ? 'Windows non me lo permette' : on ? 'NookBooth si apre da solo all\'accensione del PC' : 'NookBooth non si apre più da solo', 5000); } }), 'Quando accendi il PC il programma si apre da solo.'),
    row('Icona sul desktop', btn('Metti l\'icona', async () => toast(I.portable ? 'Prima tocca Installa sul PC, in basso a sinistra' : (await api.desktopIcon()) ? 'L\'icona NookBooth è sul desktop' : 'Non riesco a creare l\'icona', 6000), 'btn')),
    row('Aggiornamenti da GitHub', text('repo'), 'Nome utente e progetto, separati da una barra.')]],
  camera: ['Fotocamera', async () => {
    const devs = await navigator.mediaDevices.enumerateDevices().catch(() => []);
    const list = (k) => [['', 'Predefinito'], ...devs.filter((d) => d.kind === k && d.deviceId !== 'default').map((d, i) => [d.deviceId, d.label || 'Dispositivo ' + (i + 1)])];
    const parts = [...head('Fotocamera', 'La Canon si comanda via USB con digiCamControl, un programma gratuito da installare a parte.'),
      row('Sorgente', select('source', [['dslr', 'Reflex Canon o Nikon via USB'], ['webcam', 'Webcam'], ['demo', 'Prova senza macchina']], async () => { openTab('camera'); await openSource(); }))];
    if (C.source === 'webcam') parts.push(row('Webcam', select('webcamId', list('videoinput'), openSource)));
    if (C.source === 'dslr') parts.push(
      row('Collegamento', el('div', { className: 'row' }, btn('Collega di nuovo', () => openSource(), 'btn'), btn('Libera la macchina', async () => { toast('Chiudo gli altri programmi della macchina e riapro digiCamControl…', 9000); await api.camRelease(); await openSource(); }, 'btn'), btn('Scatta una prova', async () => { toast('Scatto…'); const r = await api.camCapture(); toast(r.ok ? 'Scatto riuscito: la foto è nella cartella Originali' : 'Scatto non riuscito: ' + r.error, 8000); }, 'btn'))),
      row('Metodo di scatto', select('dccMethod', [['auto', 'Automatico'], ['live', 'Dal live view (più veloce)'], ['stop', 'Chiudi il live view e scatta']]), 'Se lo scatto non parte o è lento, prova gli altri due.'),
      row('Scatta senza autofocus', tick2('noAf'), 'Consigliato: metti a fuoco una volta e sposta l\'obiettivo su MF. Vale per il metodo che chiude il live view.'),
      row('Porta digiCamControl', num('dccPort', 1, 65535)),
      row('Percorso programma', el('div', { className: 'row' }, el('span', { textContent: C.dccExe || 'Automatico' }), btn('Cerca CameraControl.exe', async () => { const f = await api.pickExe(); if (f) set('dccExe', f, { redraw: true }); }, 'btn'))),
      el('h1', { textContent: 'Prima volta', style: 'font-size:20px;margin-top:26px' }),
      el('ol', {}, ...['Installa digiCamControl e chiudi EOS Utility, che altrimenti tiene occupata la macchina.', 'Apri digiCamControl, vai in File, Settings, Webserver e attiva il server web e le azioni dal server web. Poi chiudilo e riaprilo.', 'Sulla Canon: ghiera su M, qualità JPG (non RAW), spegnimento automatico disattivato, obiettivo su MF dopo aver messo a fuoco.', 'Collega il cavo USB, accendi la macchina e premi Collega di nuovo.'].map((t) => el('li', { textContent: t }))),
      btn('Apri il sito di digiCamControl', () => api.openSite(), 'btn'));
    parts.push(row('Sistema la luce da sola', tick2('autoLight'), 'Schiarisce le foto scure e toglie il giallo delle lampade. Quelle già giuste non cambiano. Schiarisce anche l\'anteprima della Canon, e quindi GIF, boomerang e video.'), row('Accelerazione grafica', gpuPick(), gpuText()), row('Anteprima a specchio', tick2('mirror'), 'Solo sullo schermo: le foto restano dritte.'), row('Microfono per i video', select('micId', list('audioinput'))));
    return parts;
  }],
  schermata: ['Schermate', async () => [...head('Schermate', 'Quello che vedono gli ospiti. Colori, carattere, sfondo, decorazione e pulsanti valgono per tutte le schermate.'),
    el('div', { className: 'row bar' }, ...[['iniziale', 'Iniziale'], ['scelta', 'Scelta'], ['fine', 'Foto pronta']].map(([k, t]) => btn(t, (e) => { peekWhat = k; e.currentTarget.parentNode.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === e.currentTarget)); peekHome(); }, 'btn' + (peekWhat === k ? ' on' : '')))),
    el('div', { id: 'peek' }),
    row('Festa', select('festa', [['', `Segue la grafica (${FESTE[festaId({ ...C, festa: '' })].label})`], ...Object.entries(FESTE).map(([k, f]) => [k, f.label])], () => { applyTheme(); openTab(tab); }), 'Decide le scritte, le frasi a voce e gli oggetti di tutte le schermate.'),
    row('Oggetti della festa', tick2('ornaments'), 'Negli angoli, sui pulsanti, accanto al conto alla rovescia e nelle attese.'),
    row('Decorazioni anche in posa', tick2('liveDeco'), 'Solo sullo schermo: nella foto non ci sono.'),
    row('Mostra il titolo', tick2('homeTitleOn')),
    row('Titolo', text('homeTitle', { ph: C.eventName }), 'Vuoto: usa il nome dell\'evento.'),
    row('Frase sotto', text('homeText'), 'Vuota: non compare.'),
    row('Carattere', el('div', { className: 'row' }, fontPick(() => C.homeFont || C.font, () => C.homeTitle || C.eventName, (k) => set('homeFont', k)))),
    row('Grandezza del titolo', range('homeTitleSize', 50, 180)),
    row('Colore delle scritte', tints(C.homeInk, (v) => set('homeInk', v))),
    row('Posizione', select('homePos', [['basso', 'In basso'], ['centro', 'Al centro'], ['alto', 'In alto']])),
    row('Sfondo', el('div', { className: 'row' }, C.homeImage ? el('img', { src: assetUrl(C.homeImage, 3, 2), style: 'height:46px;max-width:120px;object-fit:cover' }) : null,
      btn(C.homeImage ? 'Cambia' : 'Scegli immagine', async () => { const f = await choosePic(['sfondi', 'scene'], 'Scegli lo sfondo della schermata', 3, 2); if (f) set('homeImage', f, { redraw: true }); }, 'btn'),
      C.homeImage ? btn('Usa l\'immagine dal vivo', () => set('homeImage', '', { redraw: true }), 'btn') : null), C.homeImage ? '' : 'Ora si vede l\'immagine dal vivo della macchina.'),
    row('Colore della fascia', tints(C.homeBg, (v) => set('homeBg', v))),
    row('Altezza della fascia', range('homeShade', 0, 100), 'Tutta a sinistra: nessuna fascia.'),
    row('Decorazione', select('homeDecor', [['', 'Come la grafica'], ...Object.entries(DECOR)])),
    row('Logo', imgPick('homeLogo')),
    row('Colore dei pulsanti', tints(C.homeBtn, (v) => set('homeBtn', v))),
    row('Scritta dei pulsanti', tints(C.homeBtnInk, (v) => set('homeBtnInk', v))),
    row('Forma dei pulsanti', select('homeShape', [['morbidi', 'Angoli morbidi'], ['tondi', 'Tondi'], ['dritti', 'Angoli dritti']])),
    row('Grandezza dei pulsanti', range('homeBtnSize', 60, 160)),
    ...Object.entries(MODES).map(([m, t]) => row('Pulsante ' + t, el('div', { className: 'row' },
      el('input', { type: 'checkbox', ariaLabel: 'Mostra ' + t, checked: C.modes[m], onchange: (e) => set('modes', { ...C.modes, [m]: e.target.checked }) }),
      el('input', { type: 'text', value: C.homeNames[m] || '', placeholder: t, style: 'flex:1', oninput: (e) => set('homeNames', { ...C.homeNames, [m]: e.target.value }) })))),
    row('Mostra gli scatti agli ospiti', tick2('gallery')),
    row('Scritta per gli scatti', text('galleryText', { ph: 'Guarda gli scatti della festa' })),
    row('Ricomincia', btn('Rimetti tutto come all\'inizio', async () => { for (const k of HOMEKEYS) set(k, I.defaults[k]); await openTab(tab); }, 'btn'), 'Vale per lo stile delle schermate, non per le foto.')]],
  grafica: ['Grafica', async () => {
    const lay = el('div', { className: 'row' });
    for (const [k, l] of Object.entries(layoutsOf(C))) lay.append(el('div', { className: 'model' }, el('button', { className: 'pick' + (C.layouts.includes(k) ? ' on' : ''), onclick: () => {
      const has = C.layouts.includes(k); if (has && C.layouts.length === 1) return toast('Serve almeno un formato');
      const v = has ? C.layouts.filter((x) => x !== k) : [...C.layouts, k]; layoutShown = has ? 0 : v.length - 1; set('layouts', v, { redraw: true });
    } }, thumb((await compose(k, studio, C)).share, 240), l.label), btn('Modifica', () => editLayout(k), 'btn')));
    await fonts();
    for (const [k, t] of Object.entries(THEMES)) themePics[k] = thumb((await compose(LAYOUTS.singola, studio, { ...C, ...t, theme: k, logo: '', background: '', overlayL: '' })).print, 240);
    const themes = el('div', { className: 'row' }, ...Object.entries(THEMES).map(([k, t]) => { const s = el('div', { className: 'sw', textContent: 'Aa' }); s.replaceChildren(themePics[k] || 'Aa'); return el('button', { className: 'pick' + (C.theme === k ? ' on' : ''), onclick: () => { const { label, ...v } = t; for (const [a, b] of Object.entries(v)) { C[a] = b; pending[a] = b; } dropFrame(); set('theme', k, { redraw: true }); applyTheme(); } }, s, t.label); }));
    return [...head('Grafica', 'Qui sotto cambi ogni modello da solo. Più giù trovi il tema generale, che vale per tutto il resto.'),
      row('Modelli', el('div', {}, lay, el('div', { className: 'row', style: 'margin-top:12px' }, btn('Crea un modello', () => editLayout(), 'btn'))), 'Tocca un modello per mostrarlo o nasconderlo agli ospiti: quelli attivi hanno il bordo verde. Modifica cambia sfondo, cornice, logo e numero di foto.'),
      row('Tema generale', themes),
      row('Titolo', text('eventName')), row('Mostra il titolo', tick2('titleOn'), 'Sui fogli. Sulla schermata iniziale resta.'), row('Mostra la seconda riga', tick2('subOn')), row('Seconda riga', text('eventSub')), row('Scrivi la data', tick2('date')),
      row('Carattere del titolo', fontPick(() => C.font, () => C.eventName, (k) => { set('font', k); applyTheme(); })), row('Grandezza del titolo', range('titleSize', 50, 130)),
      row('Decorazione', select('decor', Object.entries(DECOR), () => { if (C.decor !== 'nessuna' && stockItem(C.background || '')?.festa) { dropFrame(); openTab(tab); } }), stockItem(C.background || '')?.festa ? 'Ora c\'è la cornice fotografica: scegliendo una decorazione disegnata, la cornice si toglie.' : ''),
      row(TITLE, tints(C.titleColor, (v) => set('titleColor', v))), row(SUB, tints(C.subColor, (v) => set('subColor', v)), 'Sui fogli. Auto segue il tema e resta leggibile sulle foto.'),
      row('Colore sfondo', color('bg')), row('Colore scritte', color('ink'), 'Schermate degli ospiti, bordo delle foto e scritte in Auto.'), row('Colore dettagli', color('accent')), row('Colore rami e abeti', color('deco'), 'Vale anche per una parte di coriandoli e fuochi.'),
      row('Bordo delle foto', range('border', 0, 24), 'Tutto a sinistra: nessun bordo.'), row('Angoli tondi', tick2('round')),
      row('Frase iniziale', text('homeText'), 'Sotto il titolo, sulla schermata iniziale. Vuota: non compare.'), row('Frase sotto il QR', text('qrText')), row('Saluto finale', text('thanksText'), 'Con "Grazie!" si usa quello della festa.'),
      row('Logo', imgPick('logo')), row('Immagine di sfondo', imgPick('background')),
      row('Cornice orizzontale', imgPick('overlayL'), 'PNG trasparente 1800 x 1200, sopra le foto.'), row('Cornice verticale e strisce', imgPick('overlayP'), 'PNG trasparente 1200 x 1800.')];
  }],
  verde: ['Sfondo verde', async () => {
    const box = el('div', { className: 'row' });
    for (const b of [{ id: NONE, label: 'Nessuno sfondo' }, ...backdrops(C)]) { const pic = b.id === NONE ? nonePic(240) : await bdPic(b.id, 240); if (!pic) continue; const off = C.bdOff.includes(b.id); box.append(el('div', { className: 'model' + (off ? ' off' : '') },
      el('button', { className: 'pick' + (C.bdFixed === b.id ? ' on' : ''), onclick: () => { set('chroma', true); set('bdFixed', b.id, { redraw: true }); } }, pic, b.label),
      b.own ? btn('Togli', () => set('backdrops', C.backdrops.filter((f) => 'f:' + f !== b.id), { redraw: true }), 'btn')
        : btn(off ? 'Mostra' : 'Nascondi', () => set('bdOff', off ? C.bdOff.filter((x) => x !== b.id) : [...C.bdOff, b.id], { redraw: true }), 'btn'))); }
    const pickKey = btn('Prendi il colore dall\'anteprima', () => {
      toast('Tocca sul telo verde nell\'anteprima dal vivo'); const old = bdImg; bdImg = null; mini.style.cursor = 'crosshair';
      mini.addEventListener('click', (e) => {
        const b = mini.getBoundingClientRect(); const d = mini.getContext('2d').getImageData(Math.max(0, ((e.clientX - b.x) / b.width) * mini.width - 4), Math.max(0, ((e.clientY - b.y) / b.height) * mini.height - 4), 8, 8).data;
        const m = [0, 1, 2].map((k) => { let s = 0; for (let i = k; i < d.length; i += 4) s += d[i]; return Math.round(s / (d.length / 4)); });
        mini.style.cursor = ''; bdImg = old; set('keyAuto', false); set('keyColor', '#' + m.map((x) => x.toString(16).padStart(2, '0')).join(''), { redraw: true });
      }, { once: true });
    }, 'btn');
    const auto = C.keyMode === 'auto', now = el('div', { className: 'hint', id: 'clothNow' }); needBody();
    const say = () => { const t = !C.chroma || !bodyReady() ? null : clothSeen(); now.textContent = !C.chroma ? '' : t === null ? 'Sto guardando se dietro c\'è il telo…' : t ? 'Adesso: telo trovato, uso quello.' : 'Adesso: nessun telo, riconosco le persone.'; };
    if (auto) { say(); const w = setInterval(() => { if (now.isConnected) say(); else clearInterval(w); }, 700); }
    return [...head('Sfondo verde', { auto: 'Fa tutto da solo: se dietro c\'è il telo verde o blu usa quello, altrimenti riconosce le persone. L\'anteprima a destra mostra il risultato.', persona: 'Le persone vengono ritagliate da sole e messe davanti allo sfondo scelto. L\'anteprima a destra mostra il risultato.' }[C.keyMode] || 'Serve un telo verde o blu, teso e illuminato in modo uniforme. L\'anteprima a destra mostra il risultato.'),
      row('Attivo', tick2('chroma', () => { needBody(); previewBackdrop(); })),
      row('Come riconosce le persone', select('keyMode', [['auto', 'Automatico'], ['telo', 'Con il telo, regolato a mano'], ['persona', 'Sempre senza telo']], async () => { resetCloth(); if (C.keyMode !== 'telo') try { await loadBody(); } catch (e) { console.error(e); toast('Non parte su questo PC: resta il telo verde'); set('keyMode', 'telo'); } openTab(tab); }), { auto: 'Niente da regolare: colore, pieghe e ombre del telo si misurano da soli in ogni foto. Con il telo i bordi sono più precisi.', persona: 'Funziona con qualsiasi parete. Meglio se dietro non passa nessuno e la luce è buona.' }[C.keyMode] || 'Da usare solo se l\'automatico non ti convince.'),
      ...(auto ? [now] : []),
      ...(C.keyMode !== 'telo' ? [] : [row('Trova il telo da solo', el('input', { type: 'checkbox', checked: C.keyAuto, onchange: (e) => set('keyAuto', e.target.checked, { redraw: true }) }), 'Misura il colore del telo in ogni foto. Il telo deve arrivare ai lati e in alto nell\'inquadratura.'),
        ...(C.keyAuto ? [] : [row('Colore del telo', el('div', { className: 'row' }, color('keyColor'), pickKey))]),
      row('Tolleranza', range('keyTol', 5, 90), 'Alzala se resta del verde, abbassala se spariscono pezzi di persona.'), row('Morbidezza bordi', range('keySoft', 1, 50))]),
      row('Gli ospiti scelgono lo sfondo', tick2('bdGuest'), 'Senza spunta si usa sempre lo sfondo toccato qui sotto.'),
      row('Sfondi', el('div', {}, box, el('div', { className: 'row', style: 'margin-top:12px' }, btn('Aggiungi un\'immagine', async () => { const f = await api.pickImage(); if (!f) return; if (!C.backdrops.includes(f)) set('backdrops', [...C.backdrops, f]); set('chroma', true); set('bdFixed', 'f:' + f, { redraw: true }); }, 'btn'))), 'Tocca uno sfondo per vederlo nell\'anteprima a destra. Nascondi lo toglie dalla scelta degli ospiti.')];
  }],
  effetti: ['Effetti', async () => {
    let bad = ''; try { await faces.load(); await loadBody(); } catch (e) { console.error(e); bad = 'Il riconoscimento del viso non parte su questo PC: ' + (e.message || 'errore'); }
    const parts = [...head('Effetti', bad || 'Occhiali, baffi, cappelli e altro seguono il viso di ogni persona. Il viso si riconosce qui sul PC, senza internet.'),
      row('Attivi', tick2('fx')),
      row('Gli ospiti scelgono', el('input', { type: 'checkbox', checked: C.fxGuest, onchange: (e) => set('fxGuest', e.target.checked, { redraw: true }) }), C.fxGuest ? 'Prima dello scatto si provano gli effetti con il bordo verde.' : 'Tutti hanno gli effetti con il bordo verde, uno per parte del viso.')];
    const key = C.fxGuest ? 'fxList' : 'fxFixed', now = () => C[key];
    if (C.fxGuest) parts.push(row('Per tema', el('div', { className: 'row' }, ...Object.entries(TOPICS).map(([t, n]) => { const l = byTopic(t), on = l.every((k) => now().includes(k)); return btn(n, () => set(key, on ? now().filter((k) => !l.includes(k)) : [...new Set([...now(), ...l])], { redraw: true }), 'btn topic' + (on ? ' on' : '')); }),
      btn('Tutti', () => set(key, Object.keys(EFFECTS), { redraw: true }), 'btn'), btn('Nessuno', () => set(key, [], { redraw: true }), 'btn')), 'Un tocco aggiunge o toglie tutti gli effetti di quel tema. La scelta vale per l\'occasione attiva.'));
    else fxNow = [...C.fxFixed];
    const count = (p) => now().filter((k) => EFFECTS[k]?.s === p).length, names = () => Object.entries(SLOTS).map(([p, n]) => [p, `${n} (${count(p)})`]);
    const menu = el('select', { className: 'fxsel', onchange: (e) => { fxPart = e.target.value; openTab(tab); } }, ...names().map(([v, t]) => el('option', { value: v, textContent: t }))); menu.value = fxPart;
    parts.push(row('Parte del viso', menu, 'Tra parentesi quanti effetti hai scelto per quella parte.'));
    for (const [s, n] of Object.entries(SLOTS).filter(([p]) => p === fxPart)) {
      const box = el('div', { className: 'row fxgrid' });
      for (const [k, e] of Object.entries(EFFECTS)) if (e.s === s) {
        const b = el('button', { className: 'pick' + (now().includes(k) ? ' on' : ''), onclick: () => {
          if (C.fxGuest) { const on = !now().includes(k); set(key, on ? [...now(), k] : now().filter((x) => x !== k)); fxNow = on ? fxToggle(fxNow.filter((x) => x !== k), k) : fxNow.filter((x) => x !== k); } else { set(key, fxToggle(now(), k)); fxNow = [...C.fxFixed]; }
          for (const x of box.childNodes) x.classList.toggle('on', now().includes(x.dataset.k));
          names().forEach(([, t], i) => { menu.options[i].textContent = t; });
        } }, effectIcon(k), e.n); b.dataset.k = k; box.append(b);
      }
      parts.push(row(n, box));
    }
    return parts;
  }],
  attesa: ['Attesa', async () => {
    const hear = btn('Ascolta', () => { if (backOn()) { backStop(300); hear.textContent = 'Ascolta'; } else if (!C.sounds) toast('I suoni sono spenti nella scheda Suoni'); else if (!backUrl(C)) toast(C.bgMusic === 'mie' ? 'Prima aggiungi le tue musiche' : 'Nessuna musica scelta'); else { backStart(C); hear.textContent = 'Ferma'; } }, 'btn');
    const pick = select('bgMusic', Object.entries(BACK), () => { const on = backOn(); backStop(200); if (on) backStart(C); openTab(tab); });
    return [...head('Attesa', 'Quando nessuno tocca lo schermo, scorrono le foto della serata e parte la musica. Un tocco riporta alla schermata iniziale.'),
      row('Attivo', tick2('attract')),
      row('Parte dopo', num('attractAfter', 10, 900), 'Secondi senza tocchi sulla schermata iniziale.'),
      row('Mostra le foto della serata', tick2('attractPhotos'), 'Senza spunta si vedono solo titolo e decorazioni. Una foto messa nel cestino non compare più.'),
      row('Ogni foto resta', num('attractSecs', 3, 30), 'In secondi.'),
      row('Invito', text('attractText')),
      row('Saluta chi si avvicina', tick2('hello'), 'Quando un viso si avvicina lo schermo si sveglia e dice ciao. Se la persona resta lì non lo ripete.'),
      row('Cosa dice', text('helloText'), 'Vuoto: una frase pronta a caso, con la voce registrata.'),
      row('Mostra un effetto sul viso', tick2('helloFx'), 'Chi si avvicina si vede già con un cappello o gli occhiali.'),
      row('Musica di sottofondo', el('div', { className: 'row' }, pick, hear), 'Parte da sola con lo schermo d\'attesa e si abbassa fino a fermarsi appena qualcuno tocca. Vale per l\'occasione attiva.'),
      row('Volume della musica', el('input', { type: 'range', min: 5, max: 100, value: C.bgVol, oninput: (e) => set('bgVol', +e.target.value), onchange: () => { if (backOn()) { backStop(150); backStart(C); } } })),
      row('Le mie musiche', el('div', {}, ...C.bgOwn.map((n) => el('div', { className: 'row song' }, el('span', { textContent: n }), btn('Togli', () => set('bgOwn', C.bgOwn.filter((x) => x !== n), { redraw: true }), 'btn'))),
        btn('Aggiungi MP3', async () => { const l = await api.pickAudio(); if (!l.length) return; set('bgOwn', [...new Set([...C.bgOwn, ...l])]); set('bgMusic', 'mie', { redraw: true }); }, 'btn')), 'Vanno in ordine sparso, una dopo l\'altra. Per usarle in pubblico controlla i diritti dei brani.'),
      row('Provalo', btn('Mostra lo schermo d\'attesa', async () => { commit(); await enter(); if (inGuest) attract(); }, 'btn'))];
  }],
  suoni: ['Suoni', async () => {
    const wins = italians(), own = C.cheeseText !== '*' && ![...PHRASES, ...POSE].includes(C.cheeseText);
    const hear = (fn) => btn('Ascolta', () => { if (!C.sounds) return toast('I suoni sono spenti'); fn(); }, 'btn');
    const voice = (t) => { if (!C.voice) return toast('La voce è spenta'); if (!say(C, phrase(t, C))) toast('Questo PC non ha una voce: suona un campanello', 5000); };
    const pickPhrase = el('select', { onchange: (e) => set('cheeseText', e.target.value === '+' ? 'Un bel sorriso!' : e.target.value, { redraw: true }) },
      ...[[festaOf(C).posa, festaOf(C).posa], ...[...PHRASES, ...(POSE.includes(C.cheeseText) && C.cheeseText !== festaOf(C).posa ? [C.cheeseText] : [])].map((p) => [p, p]), ['*', 'Una a caso ogni volta'], ['+', 'Scrivo io la frase']].map(([a, b]) => el('option', { value: a, textContent: b })));
    pickPhrase.value = own ? '+' : C.cheeseText;
    const line = (ctl, fn) => el('div', { className: 'row hear' }, ctl, hear(fn));
    return [...head('Suoni', 'La voce parla qualche secondo prima dello scatto, così gli ospiti fanno in tempo a mettersi in posa.'),
      row('Suoni accesi', tick2('sounds')), row('Volume', range('volume', 0, 100), 'Alza anche il volume di Windows.'),
      row('Voce accesa', tick2('voice')),
      row('Chi parla', line(select('voiceName', [...Object.entries(VOICES), ...wins.map((v) => ['w:' + v.name, v.name.replace(/^Microsoft /, '').replace(/ (Desktop )?- .*/, '') + ' (Windows)'])]), () => voice(C.cheeseText)),
        'Sara e Nicola dicono le frasi pronte. Le frasi che scrivi tu le legge ' + (wins.length ? 'la voce di Windows.' : 'la voce di Windows, che su questo PC non trovo.')),
      row('Frase prima dello scatto', line(pickPhrase, () => voice(C.cheeseText)), 'Compare anche scritta sullo schermo.'), ...(own ? [row('La tua frase', text('cheeseText'))] : []),
      row('Quanto prima', num('cheeseAt', 1, 10), 'Secondi prima dello scatto. Il conto alla rovescia si allunga nella scheda Evento.'),
      row('Frase all\'inizio', line(text('startText'), () => voice(C.startText)), 'Quando parte il conto. Vuota: niente.'),
      row('Frase alla fine', line(text('readyText'), () => voice(C.readyText)), 'Quando la foto è pronta. Vuota: niente.'),
      row('Suono del conto', line(select('countSound', Object.entries(COUNT)), () => tickSound(C, false))),
      row('Suono dello scatto', line(select('shotSound', Object.entries(SHOT)), () => shotSound(C))),
      row('Musichetta alla fine', line(select('readyMusic', Object.entries(MUSIC)), () => music(C)))];
  }],
  stampa: ['Stampa', async () => {
    const pr = await api.printers().catch(() => []);
    const paper = select('paper', [['10x15', 'Automatica: cartolina 100x148 mm (RP-108)'], ['driver', 'Quella impostata nel driver'], ...(C.paper.startsWith('n:') ? [[C.paper, C.paper.slice(2)]] : [])], () => openTab('stampa'));
    const found = el('span', { textContent: 'Chiedo le carte alla stampante…' });
    api.papers().then((r) => {
      if (!r.ok) { found.textContent = r.error ? 'Carte non lette: ' + r.error : ''; return; }
      for (const p of r.list) if (C.paper !== 'n:' + p.name) paper.append(el('option', { value: 'n:' + p.name, textContent: `${p.name} (${p.size} mm)` }));
      found.textContent = `In automatico usa: ${r.pick}. Se la stampante dice "Misura carta non corretta", scegli un'altra carta dall'elenco.`;
    });
    return [...head('Stampa', 'Per i fogli Canon SELPHY 100x148 mm (RP-108). Dopo la foto l\'ospite trova il QR e il tasto Stampa.'),
      row('Permetti la stampa', tick2('printOn')), row('Stampante', select('printer', [['', pr.length ? 'Predefinita di Windows' : 'Nessuna stampante trovata'], ...pr.map((p) => [p.name, p.label])], () => openTab('stampa'))),
      row('Carta', paper), row('', found),
      row('Stampante di Windows', el('div', { className: 'row' }, btn('Preferenze del driver', async () => { if (!(await api.printPrefs())) toast('Scegli prima una stampante'); }, 'btn'), btn('Annulla stampe in coda', async () => toast((await api.printClear()) ? 'Coda di stampa svuotata' : 'Non riesco a svuotare la coda'), 'btn'))),
      row('Ingrandimento', num('zoom', 80, 115), 'In percentuale: serve a togliere o recuperare un bordino.'), row('Copie massime', num('maxCopies', 1, 10)), row('Stampa da sola', tick2('autoPrint'), 'Stampa una copia appena la foto è pronta.'),
      row('Prova', btn('Stampa una pagina di prova', async () => { await flush(); const l = C.layouts[0], o = await compose(l, people(l, 1800, C.chroma ? await chosen() : null), C); const r = await api.print({ data: await jpg(printable(o.print), 0.96), copies: 1, test: true }); toast(r.ok ? 'Prova inviata alla stampante' + (r.paper ? `. Carta: ${r.paper.name}, ${r.paper.size} mm, area di stampa ${r.paper.area} mm. Senza bordi: ${r.paper.edges || '?'}` : '') : 'Stampa non riuscita: ' + r.error, 30000); }, 'btn')),
      el('p', { className: 'lead', textContent: 'Le strisce escono due per foglio, affiancate. Per separarle usa il taglio 5x15 del driver, se la stampante lo ha, o una taglierina.' })];
  }],
  condividi: ['QR e telefoni', async () => [...head('QR e telefoni', 'L\'ospite inquadra il QR e scarica i suoi file dal PC. Il telefono deve essere sulla stessa rete Wi-Fi; internet non serve.'),
    row('QR attivo', tick2('shareOn')), row('Indirizzo del PC', select('shareIp', [['', 'Automatico'], ...I.addresses.map((a) => [a.address, `${a.address} (${a.name})`])]), I.addresses.length ? '' : 'Il PC non è collegato a nessuna rete.'),
    row('Porta', num('sharePort', 1024, 65535)), row('Nome Wi-Fi', text('wifiName'), 'Se lo scrivi, compare un secondo QR che collega il telefono alla rete.'), row('Password Wi-Fi', text('wifiPass', { type: 'password' })),
    el('p', { className: 'lead', textContent: 'Se Windows chiede il permesso di rete per NookBooth, consenti le reti private e anche quelle pubbliche se il Wi-Fi dell\'evento è impostato così.' })]],
  scatti: ['Scatti e riepilogo', async () => {
    const list = await api.sessions(); I = await api.info();
    return [...head('Scatti', `Tutto quello che è successo in "${C.eventName}".`), el('div', { className: 'row', style: 'margin-bottom:20px' }, btn('Apri la cartella', () => api.openFolder(), 'btn')), ...recap(list),
      el('div', { className: 'shots' }, ...list.slice(0, 200).map((s) => el('figure', {}, el('button', { className: 'open', ariaLabel: 'Apri', onclick: () => viewShot(list, list.indexOf(s)) }, mediaEl(s.files[0])), el('figcaption', {}, NAMES[s.type] + ' ' + new Date(s.at).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }), btn('Cestina', async () => { await api.deleteSession(s.id); openTab('scatti'); })))))];
  }],
};
// Editor dei modelli: riquadri da trascinare sopra l'anteprima vera, in pixel di stampa
let editing = null; // salva il modello aperto, se è stato toccato
const commit = () => { const f = editing; editing = null; f?.(); };
const FORMS = { o: ['Orizzontale', 1800, 1200], v: ['Verticale', 1200, 1800], s: ['Striscia', 1200, 1800] };
function editLayout(id) {
  commit(); tabRun++;
  const src = id && layoutsOf(C)[id], builtin = LAYOUTS[id];
  const L = src ? { id, ...structuredClone(src) } : { id: 'm' + Date.now(), label: 'Modello ' + (C.custom.filter((x) => !LAYOUTS[x.id]).length + 1), w: 1800, h: 1200, photos: [], text: { x: 60, y: 960, w: 1680, h: 200 } };
  if (!src) arrange(L, 2);
  const st = (L.style ||= {}), val = (k) => (k in st ? st[k] : C[k]);
  const board = el('div', { className: 'board' }), boxes = el('div', { className: 'boxes' }), pic = el('div'), form = el('div'), look = el('div'), mid = el('div');
  const guideX = el('div', { className: 'guide x', hidden: true }), guideY = el('div', { className: 'guide y', hidden: true });
  board.append(pic, boxes, guideX, guideY);
  let sel = 0, drawT, turnN = 0;
  const ew = () => (L.strip ? L.w / 2 : L.w), snap = (v) => Math.round(v / 10) * 10, lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const item = (k) => (k === 'text' ? L.text : k === 'logo' ? L.logoBox : L.photos[k]);
  const save = () => {
    editing = null; L.label = L.label.trim() || 'Modello';
    set('custom', C.custom.some((x) => x.id === L.id) ? C.custom.map((x) => (x.id === L.id ? L : x)) : [...C.custom, L]);
    if (!C.layouts.includes(L.id)) set('layouts', [...C.layouts, L.id]);
    layoutShown = C.layouts.indexOf(L.id);
  };
  const paint = async () => {
    const n = ++turnN, o = (await compose(L, people(L, 1200, C.chroma ? await chosen() : null), C)).share;
    if (n !== turnN) return;
    pic.replaceChildren(thumb(o, 1000)); $('#sheet').replaceChildren(thumb(o, 600));
  };
  const changed = () => { editing = save; clearTimeout(drawT); drawT = setTimeout(paint, 60); };
  // ---- centratura: dentro l'apertura della cornice, se c'è, altrimenti su tutto il foglio
  const area = () => L.hole || { x: 0, y: 0, w: ew(), h: L.h };
  function stick(b) { // vicino alla linea di mezzo il riquadro si aggancia
    const a = area(), x = Math.round(a.x + (a.w - b.w) / 2), y = Math.round(a.y + (a.h - b.h) / 2);
    guideX.hidden = Math.abs(b.x - x) > 16; if (!guideX.hidden) { b.x = lim(x, 0, ew() - b.w); guideX.style.left = ((a.x + a.w / 2) / ew()) * 100 + '%'; }
    guideY.hidden = Math.abs(b.y - y) > 16; if (!guideY.hidden) { b.y = lim(y, 0, L.h - b.h); guideY.style.top = ((a.y + a.h / 2) / L.h) * 100 + '%'; }
  }
  const around = (list) => { const x = Math.min(...list.map((b) => b.x)), y = Math.min(...list.map((b) => b.y)); return { x, y, w: Math.max(...list.map((b) => b.x + b.w)) - x, h: Math.max(...list.map((b) => b.y + b.h)) - y }; };
  function move(list, a, axes) { // sposta insieme i riquadri, senza cambiare le distanze fra loro
    const g = around(list);
    const dx = axes.includes('x') ? Math.round(lim(a.x + (a.w - g.w) / 2, 0, ew() - g.w) - g.x) : 0, dy = axes.includes('y') ? Math.round(lim(a.y + (a.h - g.h) / 2, 0, L.h - g.h) - g.y) : 0;
    for (const b of list) { b.x += dx; b.y += dy; }
    return dx || dy;
  }
  function centre(what, axes = 'xy') {
    const a = area(), end = a.y + a.h, g = around(L.photos), t = L.text, below = t && t.y + t.h / 2 > g.y + g.h; // scritta sotto le foto
    let done = 0;
    if (what === 'foto' || what === 'tutto') {
      const room = below && t.y - a.y >= g.h ? { ...a, h: t.y - a.y } : a; // le foto restano sopra la scritta
      if (move(L.photos, room, axes)) done = 1;
    }
    if (t && (what === 'scritta' || what === 'tutto')) {
      const f = around(L.photos), y = f.y + f.h, room = below && end - y >= t.h ? { ...a, y, h: end - y } : null;
      if (move([t], room || a, room ? axes : axes.replace('y', ''))) done = 1;
    }
    if (what === 'scelto' && item(sel) && move([item(sel)], a, axes)) done = 1;
    if (!done) return toast('È già al centro');
    draw(); changed();
  }
  const middle = () => mid.replaceChildren(
    row('Centra', el('div', { className: 'row' }, btn('Le foto', () => centre('foto'), 'btn'), btn('La scritta', () => (L.text ? centre('scritta') : toast('Questo modello non ha la scritta')), 'btn'), btn('Tutto', () => centre('tutto'), 'btn'))),
    row('Solo il riquadro scelto', el('div', { className: 'row' }, btn('Tra destra e sinistra', () => centre('scelto', 'x'), 'btn'), btn('Tra alto e basso', () => centre('scelto', 'y'), 'btn')), 'Tocca prima un riquadro: quello scelto ha il bordo verde. Se lo trascini vicino al centro, si aggancia da solo.'));
  function draw() {
    board.style.aspectRatio = `${ew()}/${L.h}`; board.style.width = L.strip ? '40%' : L.w > L.h ? '100%' : '62%';
    boxes.replaceChildren(...[...L.photos.keys(), ...(L.text ? ['text'] : []), ...(L.logoBox && val('logo') ? ['logo'] : [])].map((k) => {
      const b = item(k), d = el('div', { className: 'box' + (k === sel ? ' on' : '') + (typeof k === 'string' ? ' txt' : '') }, el('span', { textContent: k === 'text' ? 'Scritta' : k === 'logo' ? 'Logo' : 'Foto ' + (k + 1) }));
      const place = () => Object.assign(d.style, { left: (b.x / ew()) * 100 + '%', top: (b.y / L.h) * 100 + '%', width: (b.w / ew()) * 100 + '%', height: (b.h / L.h) * 100 + '%' });
      place();
      const grip = el('i'); d.append(grip);
      d.onpointerdown = (e) => {
        e.preventDefault(); sel = k; boxes.querySelectorAll('.box').forEach((x) => x.classList.toggle('on', x === d));
        const size = e.target === grip, z = ew() / board.clientWidth, s = { ...b }, x0 = e.clientX, y0 = e.clientY;
        let moved = false;
        d.setPointerCapture(e.pointerId);
        d.onpointermove = (m) => {
          const dx = (m.clientX - x0) * z, dy = (m.clientY - y0) * z;
          if (!moved && Math.hypot(dx, dy) < 8) return;
          moved = true;
          if (size) { b.w = lim(snap(s.w + dx), 100, ew() - b.x); b.h = lim(snap(s.h + dy), 80, L.h - b.y); } else { b.x = lim(snap(s.x + dx), 0, ew() - b.w); b.y = lim(snap(s.y + dy), 0, L.h - b.h); stick(b); }
          if (typeof k === 'number') L.over = false;
          place();
        };
        d.onpointerup = d.onpointercancel = () => { d.onpointermove = null; guideX.hidden = guideY.hidden = true; if (moved) changed(); };
      };
      return d;
    }));
  }
  const redo = () => { fields(); draw(); changed(); };
  const textBox = () => (L.hole ? { x: Math.round(L.hole.x + L.hole.w * 0.06), y: Math.round(L.hole.y + L.hole.h * 0.8), w: Math.round(L.hole.w * 0.88), h: Math.round(L.hole.h * 0.17) } : L.strip ? { x: 40, y: 1440, w: 520, h: 320 } : L.w > L.h ? { x: 60, y: 990, w: 1680, h: 190 } : { x: 60, y: 1460, w: 1080, h: 290 });
  const noFrame = () => { delete L.hole; delete L.shade; };
  const setForm = async (k) => {
    const fr = st.overlay, it = fr && stockItem(fr), n = L.photos.length;
    [, L.w, L.h] = FORMS[k]; if (k === 's') L.strip = true; else delete L.strip;
    if (fr) {
      noFrame();
      if (it?.forms.includes(k)) { await frameIn(fr, n); return redo(); }
      delete st.overlay; toast('Ho tolto la cornice: non c\'è per questo formato'); looks();
    }
    if (L.text) L.text = textBox();
    if (L.logoBox) L.logoBox = logoBox();
    sel = 0; arrange(L, Math.min(n, maxN())); redo();
  };
  const maxN = () => (L.strip ? 5 : 8);
  const logoBox = () => ({ x: ew() - (L.strip ? 180 : 340), y: 40, w: L.strip ? 140 : 300, h: L.strip ? 100 : 200 });
  const count = (d) => {
    const n = L.photos.length + d;
    if (n < 1) return toast('Serve almeno una foto');
    if (n > maxN()) return toast(`Al massimo ${maxN()} foto in questo formato`);
    if (L.over && L.text) L.text = textBox();
    sel = 0; arrange(L, n); redo();
  };
  function fields() {
    const f = L.strip ? 's' : L.w > L.h ? 'o' : 'v', shape = el('select', { onchange: (e) => setForm(e.target.value) }, ...Object.entries(FORMS).map(([k, v]) => el('option', { value: k, textContent: v[0] })));
    shape.value = f;
    form.replaceChildren(
      row('Nome', el('input', { type: 'text', maxLength: 30, value: L.label, oninput: (e) => { L.label = e.target.value; editing = save; } })),
      row('Formato', shape),
      row('Quante foto', el('div', { className: 'row' }, btn('−', () => count(-1), 'btn pm'), el('output', { className: 'n', textContent: L.photos.length }), btn('+', () => count(1), 'btn pm'), btn('Rimetti in ordine', () => count(0), 'btn'), btn('A tutta pagina', () => { if (L.hole) return count(1 - L.photos.length); L.photos = [{ x: 0, y: 0, w: ew(), h: L.h }]; L.over = true; sel = 0; redo(); }, 'btn'))),
      row('Scritta', el('input', { type: 'checkbox', checked: !!L.text, onchange: (e) => { L.text = e.target.checked ? textBox() : null; sel = 0; draw(); changed(); } }), 'Titolo, seconda riga e data. Toglila se la tua cornice ha già il testo.'));
  }
  // Aspetto solo di questo modello
  const put = (k, v, again) => { st[k] = v; changed(); if (again) { looks(); draw(); } };
  const img = (k, after) => {
    const now = k === 'overlay' ? st.overlay : val(k);
    return el('div', { className: 'row' }, now ? el('img', { src: assetUrl(now, ew(), L.h), style: 'height:46px;max-width:120px;object-fit:contain' }) : null,
      btn(now ? 'Cambia' : 'Scegli immagine', async () => { const n = k === 'overlay' ? await choosePic('cornici', 'Scegli una cornice', L.strip ? 2 : ew(), L.strip ? 3 : L.h) : await pickBg(k, ew(), L.h); if (!n) return; st[k] = n; await after?.(n); changed(); fields(); looks(); draw(); }, 'btn'),
      now ? btn('Togli', () => {
        if (k === 'overlay') { const n = L.photos.length; delete st.overlay; noFrame(); if (L.text) L.text = textBox(); arrange(L, n); fields(); looks(); draw(); return changed(); }
        put(k, '', true);
      }, 'btn') : null);
  };
  const bgIn = (n) => { const it = stockItem(n); if (it) Object.assign(st, { ink: it.ink, accent: it.accent, decor: 'nessuna' }); };
  const frameIn = async (n, keep = L.photos.length) => {
    const it = stockItem(n);
    if (it && L.strip) { [, L.w, L.h] = FORMS.v; delete L.strip; }
    const h = await holes(assetUrl(n, ew(), L.h));
    noFrame();
    if (it) st.bg = it.bg;
    st.decor = 'nessuna'; st.border = 0; st.round = false;
    if (!h) return;
    if (!h.list.length) return toast('Questa immagine non ha parti trasparenti: copre le foto. Usala come sfondo, oppure scegli un PNG trasparente.', 9000);
    [, L.w, L.h] = FORMS[h.ratio < 0.5 ? 's' : h.ratio > 1 ? 'o' : 'v']; if (h.ratio < 0.5) L.strip = true; else delete L.strip;
    L.over = false; sel = 0;
    L.photos = h.list.map((b) => ({ x: Math.round(b.x * ew()), y: Math.round(b.y * L.h), w: Math.round(b.w * ew()), h: Math.round(b.h * L.h) }));
    if (L.photos.length === 1) L.hole = { ...L.photos[0] };
    if (L.text) L.text = textBox();
    if (L.logoBox) L.logoBox = logoBox();
    if (L.hole) { arrange(L, Math.min(keep, maxN())); return toast('Cornice inserita: le foto vanno nella sua apertura'); }
    toast(h.list.length === 1 ? 'Cornice inserita: la foto va nella parte trasparente' : `Cornice inserita: ${h.list.length} foto messe nelle parti trasparenti`);
  };
  const unframe = () => { if (stockItem(val('background') || '')?.festa) st.background = ''; }; // come dropFrame, solo per questo modello
  function looks() {
    const col = (k) => el('input', { type: 'color', value: val(k), oninput: (e) => put(k, e.target.value) });
    const txt = (k) => el('input', { type: 'text', value: st[k] ?? '', placeholder: C[k], oninput: (e) => { if (e.target.value) st[k] = e.target.value; else delete st[k]; changed(); } });
    const flag = (k) => el('input', { type: 'checkbox', checked: val(k), onchange: (e) => put(k, e.target.checked, true) });
    const pick = (k, opts, after) => { const s = el('select', { onchange: (e) => { put(k, e.target.value); after?.(e.target.value); } }, ...opts.map(([v, t]) => el('option', { value: v, textContent: t }))); s.value = val(k); return s; };
    const theme = el('select', { onchange: (e) => {
      const { label, ...t } = THEMES[e.target.value] || {};
      for (const k of ['bg', 'ink', 'accent', 'deco', 'font', 'decor', 'border', 'round', 'theme', 'titleColor', 'subColor']) delete st[k];
      if (label) { Object.assign(st, t, { theme: e.target.value }); unframe(); } else if (st.background === '') delete st.background;
      looks(); changed();
    } }, el('option', { value: '', textContent: 'Quello generale' }), ...Object.entries(THEMES).map(([k, t]) => el('option', { value: k, textContent: t.label })));
    theme.value = st.theme || '';
    look.replaceChildren(el('h1', { textContent: 'Aspetto di questo modello', style: 'font-size:20px;margin-top:26px' }),
      row('Tema', theme, 'Quello che cambi qui vale solo per questo modello.'),
      row('Immagine di sfondo', img('background', bgIn), 'Riempie il foglio, dietro alle foto.'), row('Colore sfondo', col('bg')),
      row('Cornice', img('overlay', frameIn), 'Le foto vanno da sole nell\'apertura. Va bene anche un tuo PNG con le parti trasparenti.'),
      row('Logo', img('logo', () => { L.logoBox ||= logoBox(); sel = 'logo'; }), 'Poi trascinalo sul foglio dove vuoi.'),
      row('Decorazione', pick('decor', Object.entries(DECOR), (v) => { if (v !== 'nessuna') { unframe(); looks(); } })),
      row('Bordo delle foto', el('input', { type: 'range', min: 0, max: 24, value: val('border'), oninput: (e) => put('border', +e.target.value) })),
      row('Angoli tondi', el('input', { type: 'checkbox', checked: val('round'), onchange: (e) => put('round', e.target.checked) })),
      row('Mostra il titolo', flag('titleOn')), ...(val('titleOn') ? [row('Titolo', txt('eventName'), 'Vuoto: usa quello generale.')] : []), row('Mostra la seconda riga', flag('subOn')), ...(val('subOn') ? [row('Seconda riga', txt('eventSub'))] : []), row('Mostra la data', flag('date')),
      row(TITLE, tints(val('titleColor'), (v) => put('titleColor', v))), row(SUB, tints(val('subColor'), (v) => put('subColor', v)), 'Il riquadro in fondo apre tutti i colori.'),
      row('Carattere del titolo', fontPick(() => val('font'), () => val('eventName'), (k) => put('font', k))),
      row('Colore bordo foto', col('ink')), row('Colore dettagli', col('accent')), row('Colore rami e abeti', col('deco')));
  }
  const drop = () => {
    editing = null; const v = C.layouts.filter((x) => x !== L.id); layoutShown = 0;
    if (!builtin) set('layouts', v.length ? v : ['singola']);
    set('custom', C.custom.filter((x) => x.id !== L.id)); openTab('grafica');
  };
  fields(); looks(); middle(); draw(); paint();
  $('#panel').scrollTop = 0;
  $('#panel').replaceChildren(...head(src ? 'Modifica: ' + L.label : 'Nuovo modello', 'Trascina i riquadri per spostarli e tira l\'angolo in basso a destra per ingrandirli. Le foto si scattano in ordine di numero.'),
    el('div', { className: 'row bar' }, btn('Salva modello', () => { save(); openTab('grafica'); toast('Modello salvato'); }, 'go'), btn('Annulla', () => { editing = null; openTab('grafica'); sheetSoon(); }, 'btn'),
      src ? btn('Fanne una copia', () => { const c = structuredClone(L); commit(); c.id = 'm' + Date.now(); c.label = (L.label + ' 2').slice(0, 30); set('custom', [...C.custom, c]); editLayout(c.id); toast('Stai modificando la copia'); }, 'btn') : null,
      builtin && C.custom.some((x) => x.id === id) ? btn('Torna all\'originale', drop, 'btn') : null, src && !builtin ? btn('Elimina modello', drop, 'btn') : null),
    form, mid, board, look);
  oskMode();
}

// ============ tastiera a schermo ============
const osk = $('#osk');
let oskIn = null, oskShift = false, oskSym = false, oskFresh = false, oskDirty = false;
const typable = (e) => e?.matches?.('input[type=text],input[type=number],input[type=password]');
const oskNum = () => oskIn.type === 'number' || oskIn.inputMode === 'numeric' || oskIn.dataset.num;
// inputMode "none": Windows non apre anche la sua tastiera sopra alla nostra
function oskMode() { for (const i of document.querySelectorAll('#panel input')) if (typable(i)) { if (i.inputMode === 'numeric') i.dataset.num = '1'; i.inputMode = C.osk ? 'none' : ''; } if (!C.osk) oskClose(); }
function oskOpen(i) {
  if (oskIn === i) return;
  oskClose(); oskIn = i; oskShift = oskSym = oskDirty = false; oskFresh = i.type === 'number';
  oskDraw(); osk.hidden = false; document.body.classList.add('osk'); i.scrollIntoView({ block: 'center' });
}
function oskClose() {
  if (!oskIn) return;
  const i = oskIn; oskIn = null; osk.hidden = true; document.body.classList.remove('osk'); clearInterval(oskRep);
  if (oskDirty) i.dispatchEvent(new Event('change', { bubbles: true }));
}
function oskKey(k) {
  const i = oskIn; if (!i) return;
  if (i.type === 'number') i.value = k === '⌫' ? (oskFresh ? '' : i.value.slice(0, -1)) : (oskFresh ? '' : i.value) + k;
  else {
    let a = i.selectionStart, b = i.selectionEnd;
    if (k === '⌫') { if (a === b) a = Math.max(0, a - 1); i.setRangeText('', a, b, 'end'); }
    else { if (i.maxLength > 0 && i.value.length - (b - a) + k.length > i.maxLength) return; i.setRangeText(k, a, b, 'end'); }
  }
  oskFresh = false; oskDirty = true;
  i.dispatchEvent(new Event('input', { bubbles: true }));
  if (oskShift && k !== '⌫') { oskShift = false; oskDraw(); }
}
let oskRep;
function oskDraw() {
  const rows = oskNum() ? ['123', '456', '789', '⌫0✓'] : oskSym
    ? ['1234567890', '!"#$%&\'()*', '+,-./:;<=>', '?@[\\]^_`{|', '}~€°éìù⌫', '⇄ ✓'] : ['1234567890', 'qwertyuiopè', 'asdfghjklòà', "⇧zxcvbnm',.⌫", '⇄ -✓'];
  const names = { '✓': 'Fatto', '⇄': oskSym ? 'abc' : '!?#', ' ': 'Spazio' };
  osk.className = oskNum() ? 'num' : '';
  osk.replaceChildren(...rows.map((r) => el('div', {}, ...[...r].map((c) => {
    const k = oskShift ? c.toUpperCase() : c;
    return press(el('button', { type: 'button', tabIndex: -1, textContent: names[c] || k, className: c === ' ' ? 'space' : '✓⇄⇧⌫'.includes(c) ? 'fn' + (c === '⇧' && oskShift ? ' on' : '') : '' }), () => {
      if (c === '✓') { guard(); return oskIn?.blur(); }
      if (c === '⇄') { oskSym = !oskSym; oskShift = false; return oskDraw(); }
      if (c === '⇧') { oskShift = !oskShift; return oskDraw(); }
      oskKey(k);
      if (c === '⌫') { clearInterval(oskRep); const t = Date.now(); oskRep = setInterval(() => { if (Date.now() - t > 450) oskKey('⌫'); }, 70); }
    });
  }))));
}
osk.addEventListener('mousedown', (e) => e.preventDefault()); // il campo resta attivo mentre si scrive
$('#tabs').addEventListener('mousedown', (e) => { if (oskIn) e.preventDefault(); }); // il menu non si sposta sotto il dito: la tastiera si chiude dopo il tocco
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => clearInterval(oskRep));
document.addEventListener('focusin', (e) => { if (C.osk && !inGuest && typable(e.target)) oskOpen(e.target); });
document.addEventListener('focusout', (e) => { if (e.target === oskIn) oskClose(); });
document.addEventListener('pointerdown', (e) => { if (C.osk && typable(e.target) && document.activeElement === e.target) oskOpen(e.target); });
addEventListener('keydown', (e) => { if (e.isTrusted && oskIn) oskClose(); }); // c'è una tastiera vera

let tab = 'evento', tabRun = 0;
async function openTab(t) {
  commit();
  const same = t === tab, top = $('#panel').scrollTop, n = ++tabRun; tab = t;
  $('#tabs').replaceChildren(...Object.entries(TABS).map(([k, [l]]) => btn(l, () => { oskIn?.blur(); openTab(k); }, k === t ? 'on' : '')));
  await flush();
  if (!same) fxNow = [];
  const kids = await TABS[t][1]();
  if (n !== tabRun) return;
  if (t !== 'effetti') fxNow = [];
  if (t !== 'attesa' && !inGuest) backStop();
  peekStop();
  $('#panel').replaceChildren(...kids); $('#panel').scrollTop = same ? top : 0; oskMode();
  const box = $('#peek'); if (box) peekStart(box);
  await previewBackdrop(); sheetSoon();
}
keepOccasion(); applyTheme();
exitHint();
await openTab('evento');
await openSource();
api.updateReady();
checkUpdate(false);
