// persona.tflite distingue vestiti, capelli e pelle ma è lento; figura.tflite dice solo dov'è la persona ed è circa 40 volte più rapido: serve per lo sfondo dal vivo.
// Vestiti e capelli: un modello riconosce la persona punto per punto (Apache 2.0, tutto sul PC), poi stoffa e colore
// vengono messi solo dove ci sono davvero, tenendo pieghe, luci e ombre della foto.
export const CLOTHES = ['babbo', 'elfo', 'renna', 'maglione', 'smoking', 'sposo', 'principe', 'marinaio', 'pirata', 'scheletro', 'supereroe', 'chef', 'dottore', 'azzurri', 'hawaii', 'jeans', 'pelle', 'scozzese', 'righe', 'leopardo', 'tigre', 'mucca', 'mimetica', 'oro', 'argento', 'fucsia', 'arcobaleno', 'galassia', 'neon', 'pizzo'];
export const HAIR = { biondo: '#e9c46a', platino: '#f1ebdd', rame: '#c4501a', rosso: '#d0101e', rosa: '#ff6fb5', viola: '#8b3fe0', blu: '#1f62ff', turchese: '#14c8c0', verde: '#22b455', nero: '#17161a', argento: '#b9c0cc', arcobaleno: '*' };
import { motore } from './effetti.js';
import { Figure } from './figura.js';
import { Telo, readCloth } from './telo.js';
const sheets = {};
export const clothPic = (k) => (sheets[k] ||= Object.assign(new Image(), { src: new URL(`vestiti/${k}.webp`, import.meta.url).href }));
let net = null, quick = null, ready = null, last = 0, took = 60, mask = null, bodies = [], tiny = null, look = null;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function loadBody() {
  return (ready ||= (async () => {
    const v = await import('./viso/vision.mjs'), here = (f) => new URL('viso/' + f, import.meta.url).href;
    const open = async (f) => { const n = await v.ImageSegmenter.createFromOptions({ wasmLoaderPath: here('motore.js'), wasmBinaryPath: await motore() }, { baseOptions: { modelAssetPath: here(f), delegate: 'CPU' }, runningMode: 'IMAGE', outputCategoryMask: false, outputConfidenceMasks: true }); const c = canvas(64, 64); c.getContext('2d').fillRect(0, 0, 64, 64); n.segment(c).close(); return n; };
    quick = await open('figura.tflite').catch((e) => { console.warn(e); return null; }); net = await open('persona.tflite');
  })().catch((e) => { ready = null; throw e; }));
}
const N = 256;
let buf = null;
const wide = canvas(256, 144);
// Rosso = vestiti, verde = capelli, blu = persona intera
function classify(src) {
  const r = net.segment(src), m = r.confidenceMasks, w = m[0].width, h = m[0].height, a = m[4].getAsFloat32Array(), b = m[1].getAsFloat32Array(), s = m[0].getAsFloat32Array();
  if (!buf || buf.width !== w || buf.height !== h) buf = canvas(w, h); const g = buf.getContext('2d', { willReadFrequently: true }), d = g.createImageData(w, h), q = d.data;
  for (let i = 0, k = 0; i < a.length; i++, k += 4) { q[k] = a[i] * 255; q[k + 1] = b[i] * 255; q[k + 2] = (1 - s[i]) * 255; q[k + 3] = 255; }
  g.putImageData(d, 0, 0); r.close(); return buf;
}
function look4(g, people, W, H, still) {
  const now = performance.now(); if (!still && mask && now - last < Math.max(90, took * 2.2)) return; const t = g.getTransform(), full = g.canvas;
  const cut = canvas(512, 512), q = cut.getContext('2d'), take = (x, y, s, sh) => { q.fillStyle = '#777'; q.fillRect(0, 0, 512, 512); q.drawImage(full, x * t.a + t.e, y * t.d + t.f, s * t.a, sh * t.d, 0, 0, 512, 512); return classify(cut); };
  const S = still > 1 ? 1024 : N, m = canvas(S, Math.round((S * H) / W)), k = m.getContext('2d', { willReadFrequently: true }); k.imageSmoothingQuality = 'high';
  k.drawImage(take(0, 0, W, H), 0, 0, m.width, m.height);
  if (still > 1 || people.length === 1) { // da vicino, una persona alla volta: bordi più precisi
    if (still !== 1) for (const p of people) { const s = Math.min(p.w * 5.4, H * 1.2), x = p.x - s / 2, y = p.y - p.w * 1.1; if (s > W * 0.9) continue; const c = take(x, y, s, s), z = canvas(N, N), e = z.getContext('2d'); e.drawImage(c, 0, 0, N, N); e.globalCompositeOperation = 'destination-in'; e.filter = 'blur(6px)'; e.fillRect(12, 12, N - 24, N - 24); k.drawImage(z, (x / W) * m.width, (y / H) * m.height, (s / W) * m.width, (s / H) * m.height); }
  }
  // dov'è il busto di ognuno e quanto è chiaro il vestito vero
  const sw = 96, sh = Math.round((96 * H) / W), a = canvas(sw, sh), ga = a.getContext('2d', { willReadFrequently: true }); ga.drawImage(m, 0, 0, sw, sh); const M = ga.getImageData(0, 0, sw, sh).data; ga.drawImage(full, t.e, t.f, W * t.a, H * t.d, 0, 0, sw, sh); const C = ga.getImageData(0, 0, sw, sh).data, old = bodies;
  bodies = people.map((p, i) => {
    let n = 0, sx = 0, L = 0, hn = 0, hl = 0, cn = 0; const u = p.w / W * sw;
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const j = (y * sw + x) * 4, dx = (x + 0.5) / sw * W - p.x, dy = (y + 0.5) / sh * H - p.chin; if (Math.abs(dx) > p.w * 2) continue; if (people.some((o) => o !== p && Math.abs(o.x - (dx + p.x)) < Math.abs(dx))) continue; const l = (C[j] * 0.3 + C[j + 1] * 0.55 + C[j + 2] * 0.15) / 255, c = M[j] / 255, h = M[j + 1] / 255; if (dy > 0) { L += l * c; cn += c; if (dy > p.w * 0.5 && dy < p.w * 1.7) { n += c; sx += dx * c; } } if (Math.abs(dx) < p.w && dy < p.w) { hl += l * h; hn += h; } }
    const b = { x: p.x + (n > u * 0.4 ? Math.max(-0.7, Math.min(0.7, sx / n / p.w)) * p.w : 0), y: p.chin, w: p.w, a: p.a * 0.35, l: cn > 1 ? L / cn : 0.4, h: hn > 1 ? hl / hn : 0.3, fx: p.x, fc: p.chin };
    const o = old[i]; if (!still && o && Math.abs(o.fx - p.x) < p.w * 0.5) for (const f of ['l', 'h']) b[f] = o[f] * 0.7 + b[f] * 0.3; b.dx = b.x - p.x; if (!still && o && Math.abs(o.fx - p.x) < p.w * 0.5) b.dx = o.dx * 0.6 + b.dx * 0.4; return b;
  });
  const f = canvas(192, Math.round((192 * H) / W)), gf = f.getContext('2d'); gf.filter = `blur(${Math.max(1.5, people.reduce((z, p) => z + p.w, 0) / people.length / W * 192 * 0.075)}px)`; gf.drawImage(full, t.e, t.f, W * t.a, H * t.d, 0, 0, 192, f.height); tiny = f; look = canvas(128, Math.round((128 * H) / W)); const gl = look.getContext('2d'); gl.filter = 'blur(2.6px)'; gl.drawImage(m, 0, 0, 128, look.height);
  mask = m; last = performance.now(); took = last - now;
}
const MAX = 6, FS = `precision highp float;varying vec2 v;uniform sampler2D img,mask,cloth,tiny,soft;uniform vec4 who[${MAX}];uniform vec4 how[${MAX}];uniform int n;uniform float asp,useCloth,useHair;uniform vec3 hair;uniform vec2 px;
float L(vec3 c){return dot(c,vec3(.3,.55,.15));}
vec3 hue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}
void main(){vec3 c=texture2D(img,v).rgb;vec4 m=vec4(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)m+=texture2D(mask,v+vec2(float(i),float(j))*px)/9.;vec4 w=vec4(0.),h=vec4(1.);float best=1e9;
 for(int i=0;i<${MAX};i++){if(i>=n)break;float d=abs(v.x*asp-who[i].x)/who[i].z;if(d<best){best=d;w=who[i];h=how[i];}}
 vec2 q=(vec2(v.x*asp,v.y)-w.xy)/w.z;float ca=cos(w.w),sa=sin(w.w);q=mat2(ca,-sa,sa,ca)*q;float l=L(c),b=L(texture2D(tiny,v).rgb);vec3 o=c;
 if(useCloth>.5&&q.y>-.6&&best<3.2){float a=smoothstep(.34,.66,m.r);if(a>.002){vec4 k=texture2D(cloth,clamp(vec2(q.x/4.4+.5,(q.y+.3)/4.4),.002,.998));float e=.07;float s=mix((l+e)/(h.x+e),(l+e)/(b+e),.90);s=clamp(s,.45,1.45);s=mix(1.,s,.85);float inn=texture2D(soft,v).r;float vol=mix(.58,1.04,smoothstep(.30,.95,inn));vec3 t=k.rgb*s*vol;t+=max(0.,s-1.12)*.35*k.rgb+max(0.,l-.92)*.2;t*=mix(.72,1.,smoothstep(-.05,.45,q.y-.15*q.x*q.x));o=mix(o,t,a*k.a);}}
 if(useHair>.5){float a=smoothstep(.30,.72,m.g);if(a>.002){vec3 t=hair.x<0.?hue(fract(q.x*.55+q.y*.25+.5))*.9+.08:hair;float s=(l+.045)/(h.y+.045);float T=L(t);s=pow(s,mix(.62,1.05,smoothstep(.0,.5,h.y)));vec3 k=t*(.30+.70*s);k=mix(k,vec3(L(k)),.05)+max(0.,s-1.5)*.10*mix(vec3(1.),t,.5);o=mix(o,clamp(k,0.,1.),a*.90);}}
 gl_FragColor=vec4(clamp(o,0.,1.),1.);}`;
let prog = null, from = null;
export function dress(T, g, W, H, people, cloth, hair, still) {
  if (!net || !people.length) return; const im = cloth && clothPic(cloth); if (im && !im.naturalWidth) return;
  look4(g, people, W, H, still); const gl = T.gl, t = g.getTransform(), full = g.canvas, s = Math.min(1, (still ? 2400 : 1056) / full.width), w = Math.round(full.width * s), h = Math.round(full.height * s);
  if (from !== gl) { from = gl; prog = T.program('attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}', FS); }
  const src = canvas(w, h); src.getContext('2d').drawImage(full, t.e, t.f, W * t.a, H * t.d, 0, 0, w, h); // solo la parte disegnata
  T.begin(prog, w, h); const u = (n) => gl.getUniformLocation(prog, n), used = [src, mask, im || mask, tiny, look].map((c, i) => T.texture(i, c)); ['img', 'mask', 'cloth', 'tiny', 'soft'].forEach((n, i) => gl.uniform1i(u(n), i));
  const A = new Float32Array(MAX * 4), B = new Float32Array(MAX * 4).fill(1), P = people.slice(0, MAX); P.forEach((p, i) => { const b = bodies[i] || { dx: 0, l: 0.4, h: 0.3 }; A.set([(p.x + b.dx) / H, p.chin / H, p.w / H, p.a * 0.35], i * 4); B.set([b.l, b.h, 0, 0], i * 4); });
  gl.uniform4fv(u('who'), A); gl.uniform4fv(u('how'), B); gl.uniform1i(u('n'), P.length); gl.uniform1f(u('asp'), W / H); gl.uniform1f(u('useCloth'), im ? 1 : 0); gl.uniform1f(u('useHair'), hair ? 1 : 0); gl.uniform2f(u('px'), 0.7 / mask.width, 0.7 / mask.height);
  const c = hair && HAIR[hair]; gl.uniform3f(u('hair'), ...(c && c !== '*' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) : [-1, 0, 0]));
  const off = T.attribute(prog, 'p', 2, [-1, -1, 1, -1, -1, 1, 1, 1]); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); g.drawImage(T.box, 0, 0, W, H); off(); used.forEach((x) => gl.deleteTexture(x));
}

// ---------- persona ritagliata: con il telo (telo.js) o senza (figura.js) ----------
export const liveSize = { w: 1056 }; // larghezza del ritaglio dal vivo, quella dello schermo degli ospiti
export const bodyReady = () => !!(quick || net);
// Figura rapida di un'immagine, in byte (256x144); widePx dà la stessa immagine rimpicciolita, per misurare il telo
export function figure8(src, out = new Uint8Array(256 * 144), old = false) {
  wide.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, 256, 144); const r = quick.segment(wide), a = r.confidenceMasks[0].getAsFloat32Array();
  for (let i = 0; i < a.length; i++) { const v = a[i] * 255; out[i] = old && Math.abs(v - out[i]) < 90 ? v * 0.72 + out[i] * 0.28 : v; } // un po' della figura di prima toglie il tremolio, ma chi si muove non lascia scie
  r.close(); return out;
}
export const widePx = () => wide.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, 256, 144).data;
const makers = {}, maker = (k, T) => (makers[k] ||= new T()); // dal vivo e foto hanno ognuno la sua tela
// Il telo c'è? Dal vivo si guarda tre volte al secondo e si cambia idea solo dopo tre risposte uguali, così l'immagine non salta
let cloth = null, clothAt = 0, doubt = 0;
function watchCloth(m, now) {
  if (cloth && now - clothAt < 300) return; const c = readCloth(widePx(), m, !!cloth?.on); clothAt = now; if (c.few && cloth) return;
  if (cloth && c.on !== cloth.on && ++doubt < 3) return; doubt = 0; cloth = c;
}
export const clothSeen = () => (cloth ? cloth.on && !!cloth.map : null);
export const bodyMask = () => (performance.now() - heldAt < 1500 ? soft : null); // figura più recente, per misurare la luce sulla persona
export const resetCloth = () => { cloth = null; held = null; };
let held = null, heldAt = 0, heldStamp = null, soft = null;
function cutLive(src, W, H, auto) {
  const big = Math.max(liveSize.w, Math.min(W, 1056)), first = !soft; soft ||= new Uint8Array(256 * 144); figure8(src, soft, !first);
  if (auto) watchCloth(soft, performance.now());
  return auto && cloth?.map ? maker('teloVivo', Telo).draw(src, W, H, soft, 256, 144, cloth, big) : maker('figuraViva', Figure).draw(src, W, H, soft, 256, 144, big);
}
// Figura precisa di una foto: il modello rapido per l'insieme, quello lento più da vicino, a riquadri
function precise(pic, w, h) {
  const m = canvas(1024, Math.round((1024 * h) / w)), k = m.getContext('2d', { willReadFrequently: true }), box = canvas(512, 512), q = box.getContext('2d'); k.imageSmoothingQuality = 'high';
  let near = null; if (quick) { const f = figure8(pic), c = canvas(256, 144), g = c.getContext('2d'), d = g.createImageData(256, 144); for (let i = 0; i < f.length; i++) { d.data[i * 4 + 2] = f[i]; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); k.drawImage(c, 0, 0, m.width, m.height);
    near = canvas(64, 36); const e = near.getContext('2d'); e.fillRect(0, 0, 64, 36); e.fillStyle = '#fff'; for (let y = 0; y < 36; y++) for (let x = 0; x < 64; x++) if (f[(y * 4 + 2) * 256 + x * 4 + 2] > 60) e.fillRect(x - 3, y - 3, 7, 7); }
  else { q.drawImage(pic, 0, 0, 512, 512); k.drawImage(classify(box), 0, 0, m.width, m.height); }
  if (net && w > h) for (const x of quick && w <= h * 1.6 ? [0, 1] : [0, 0.5, 1]) {
    const x0 = (w - h) * x; q.drawImage(pic, x0, 0, h, h, 0, 0, 512, 512); const c = classify(box), z = canvas(N, N), e = z.getContext('2d'); e.drawImage(c, 0, 0, N, N); e.globalCompositeOperation = 'destination-in'; const f = e.createLinearGradient(0, 0, N, 0); f.addColorStop(0, x ? 'transparent' : '#000'); f.addColorStop(0.18, '#000'); f.addColorStop(0.82, '#000'); f.addColorStop(1, x < 1 ? 'transparent' : '#000'); e.fillStyle = f; e.fillRect(0, 0, N, N);
    k.drawImage(z, (x0 / w) * m.width, 0, (h / w) * m.width, m.height);
  }
  if (near) { k.globalCompositeOperation = 'multiply'; k.drawImage(near, 0, 0, m.width, m.height); } // macchie lontane da ogni persona: non sono persone
  const d = k.getImageData(0, 0, m.width, m.height).data, out = new Uint8Array(m.width * m.height); for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 2]; return { m: out, w: m.width, h: m.height };
}
// Senza scheda grafica: figura sfumata e basta, ma la foto non si perde
function plain(pic, w, h, f) {
  const c = canvas(f.w, f.h), g = c.getContext('2d'), d = g.createImageData(f.w, f.h); for (let i = 0; i < f.m.length; i++) d.data[i * 4 + 3] = Math.max(0, Math.min(255, (f.m[i] - 128) * 2.5)); g.putImageData(d, 0, 0);
  const o = canvas(w, h), q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.drawImage(pic, 0, 0, w, h); return o;
}
// still: 0 dal vivo, 1 fotogramma di GIF e boomerang, 2 foto. auto: se dietro c'è il telo si usa quello
export function cutout(src, still, stamp, auto = false) {
  const W0 = src.videoWidth || src.width, H0 = src.videoHeight || src.height, now = performance.now();
  if (!still && quick) { // dal vivo figura e contorno sono sempre dello stesso istante
    if (held && ((stamp !== undefined && stamp === heldStamp) || now - heldAt < 25)) return held;
    const c = cutLive(src, W0, H0, auto); if (c) { held = c; heldAt = now; heldStamp = stamp; return c; }
  }
  const s = Math.min(1, (still ? 2400 : 1056) / W0), w = Math.round(W0 * s), h = Math.round(H0 * s), pic = canvas(w, h); pic.getContext('2d').drawImage(src, 0, 0, w, h);
  const copy = (c) => { const o = canvas(w, h); o.getContext('2d').drawImage(c, 0, 0); return o; };
  if (auto && quick) { // il telo si misura sulla foto stessa: con il flash il colore cambia
    const m = figure8(pic); let c = readCloth(widePx(), m, !!cloth?.on); if (c.few) c = cloth?.map ? cloth : c; const r = c.map && maker('telo', Telo).draw(pic, w, h, m, 256, 144, c, w, still > 1); if (r) return copy(r);
  }
  const f = still < 2 && quick ? { m: figure8(pic), w: 256, h: 144 } : precise(pic, w, h), r = maker('figura', Figure).draw(pic, w, h, f.m, f.w, f.h, w, still > 1); return r ? copy(r) : plain(pic, w, h, f);
}
