// persona.tflite distingue vestiti, capelli e pelle ma è lento; figura.tflite dice solo dov'è la persona ed è circa 40 volte più rapido: serve per lo sfondo dal vivo.
// Vestiti e capelli: un modello riconosce la persona punto per punto (Apache 2.0, tutto sul PC), poi stoffa e colore
// vengono messi solo dove ci sono davvero, tenendo pieghe, luci e ombre della foto.
export const CLOTHES = ['babbo', 'elfo', 'renna', 'maglione', 'smoking', 'sposo', 'principe', 'marinaio', 'pirata', 'scheletro', 'supereroe', 'chef', 'dottore', 'azzurri', 'hawaii', 'jeans', 'pelle', 'scozzese', 'righe', 'leopardo', 'tigre', 'mucca', 'mimetica', 'oro', 'argento', 'fucsia', 'arcobaleno', 'galassia', 'neon', 'pizzo'];
export const HAIR = { biondo: '#e9c46a', platino: '#f1ebdd', rame: '#c4501a', rosso: '#d0101e', rosa: '#ff6fb5', viola: '#8b3fe0', blu: '#1f62ff', turchese: '#14c8c0', verde: '#22b455', nero: '#17161a', argento: '#b9c0cc', arcobaleno: '*' };
import { motore } from './effetti.js';
import { Figure } from './figura.js';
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
const wide = canvas(256, 144), wideOut = canvas(256, 144);
function outline(src) { // come classify, ma riempie solo il blu
  wide.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, 256, 144);
  const r = quick.segment(wide), a = r.confidenceMasks[0].getAsFloat32Array(), g = wideOut.getContext('2d', { willReadFrequently: true }), d = g.createImageData(256, 144), q = d.data;
  for (let i = 0, k = 0; i < a.length; i++, k += 4) { q[k + 2] = a[i] * 255; q[k + 3] = 255; } g.putImageData(d, 0, 0); r.close(); return wideOut;
}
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

// ---------- persona ritagliata, senza telo verde ----------
const CUT = `precision highp float;varying vec2 v;uniform sampler2D img,mask;uniform vec2 px;void main(){vec3 c=texture2D(img,v).rgb;float s=0.,w=0.;
 for(int i=-3;i<=3;i++)for(int j=-3;j<=3;j++){vec2 o=vec2(float(i),float(j))*px;vec3 d=texture2D(img,v+o).rgb-c;float k=exp(-dot(d,d)*38.-float(i*i+j*j)*.10);s+=texture2D(mask,v+o).b*k;w+=k;}
 float m=texture2D(mask,v).b,a=mix(s/w,m,.25);a=smoothstep(.42,.80,a);gl_FragColor=vec4(c*a,a);}`;
// Dal vivo metà conti (25 punti invece di 49) e bordo un po' più stretto, perché la figura rapida è più larga del vero
const CUTLIVE = CUT.replace('i=-3;i<=3', 'i=-2;i<=2').replace('j=-3;j<=3', 'j=-2;j<=2').replace('vec2(float(i),float(j))*px', 'vec2(float(i),float(j))*px*1.4').replace('.42,.80', '.56,.92');
let cutProg = null, liveProg = null, cutFrom = null, held = null, heldAt = 0, heldTook = 80, heldStamp = null;
// Dal vivo: figura rapida e ritaglio sulla scheda grafica, a ogni immagine nuova. Un po' della figura di prima toglie il tremolio dei bordi
let live = null, soft = null;
export const liveSize = { w: 1056 }; // larghezza del ritaglio dal vivo, quella dello schermo degli ospiti
function cutLive(src, W, H) {
  live ||= new Figure(); if (!live.g) return null;
  wide.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, 256, 144);
  const r = quick.segment(wide), a = r.confidenceMasks[0].getAsFloat32Array(), old = soft; if (!old) soft = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) { const v = a[i] * 255; soft[i] = old && Math.abs(v - old[i]) < 90 ? v * 0.72 + old[i] * 0.28 : v; // chi si muove non lascia scie
  } r.close();
  return live.draw(src, W, H, soft, 256, 144, Math.max(liveSize.w, Math.min(W, 1056)));
}
export const bodyReady = () => !!(quick || net);
export function cutout(T, src, still, stamp) {
  const W0 = src.videoWidth || src.width, H0 = src.videoHeight || src.height, now = performance.now();
  if (!still && held && ((stamp !== undefined && stamp === heldStamp) || (held !== live?.c && now - heldAt < heldTook * 0.8))) return held; // dal vivo figura e contorno sono sempre dello stesso istante
  if (!still && quick) { if (held === live?.c && now - heldAt < 25) return held; const c = cutLive(src, W0, H0); if (c) { held = c; heldAt = now; heldStamp = stamp; return c; } }
  const s = Math.min(1, (still ? 2400 : 1056) / W0), w = Math.round(W0 * s), h = Math.round(H0 * s), pic = canvas(w, h); pic.getContext('2d').drawImage(src, 0, 0, w, h);
  const S = still > 1 ? 1024 : 384, m = canvas(S, Math.round((S * h) / w)), k = m.getContext('2d'), box = canvas(512, 512), q = box.getContext('2d'); k.imageSmoothingQuality = 'high';
  if (quick) k.drawImage(outline(pic), 0, 0, m.width, m.height); else { q.drawImage(pic, 0, 0, 512, 512); k.drawImage(classify(box), 0, 0, m.width, m.height); }
  if (still > 1 && net && w > h) for (const x of quick && w <= h * 1.6 ? [0, 1] : [0, 0.5, 1]) { // più da vicino, a riquadri
    const x0 = (w - h) * x; q.drawImage(pic, x0, 0, h, h, 0, 0, 512, 512); const c = classify(box), z = canvas(N, N), e = z.getContext('2d'); e.drawImage(c, 0, 0, N, N); e.globalCompositeOperation = 'destination-in'; const f = e.createLinearGradient(0, 0, N, 0); f.addColorStop(0, x ? 'transparent' : '#000'); f.addColorStop(0.18, '#000'); f.addColorStop(0.82, '#000'); f.addColorStop(1, x < 1 ? 'transparent' : '#000'); e.fillStyle = f; e.fillRect(0, 0, N, N);
    k.drawImage(z, (x0 / w) * m.width, 0, (h / w) * m.width, m.height);
  }
  const gl = T.gl; if (cutFrom !== gl) { cutFrom = gl; const vs = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'; cutProg = T.program(vs, CUT); liveProg = T.program(vs, CUTLIVE); }
  const prg = quick && still < 2 ? liveProg : cutProg; T.begin(prg, w, h); const used = [T.texture(0, pic), T.texture(1, m)], u = (n) => gl.getUniformLocation(prg, n); gl.uniform1i(u('img'), 0); gl.uniform1i(u('mask'), 1); gl.uniform2f(u('px'), 0.9 / m.width, 0.9 / m.height);
  const off = T.attribute(prg, 'p', 2, [-1, -1, 1, -1, -1, 1, 1, 1]); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); const out = canvas(w, h); out.getContext('2d').drawImage(T.box, 0, 0); off(); used.forEach((x) => gl.deleteTexture(x));
  if (!still) { held = out; heldAt = performance.now(); heldTook = heldAt - now; heldStamp = stamp; } return out;
}
