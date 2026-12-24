// Filtri che cambiano il viso (occhi grandi, pelle liscia, scambio di facce). Tutto sul PC, con WebGL.
const LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185];
const MOUTH = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
const EYES = [[33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246], [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]];
const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
const HAIR = [151, 108, 337, 69, 299, 104, 333]; // fronte alta: lì possono esserci i capelli, nello scambio non si copia
const MAX = 8;

// Lenti rotonde: [punto o punti del viso, raggio in larghezze del viso, forza]. Forza positiva = ingrandisce.
export const WARPS = {
  occhioni: { lens: [[[33, 133], 0.27, 0.52], [[263, 362], 0.27, 0.52]] },
  boccona: { lens: [[[13, 14], 0.44, 0.6]] },
  nasone: { lens: [[[4, 5], 0.34, 0.66]] },
  faccione: { lens: [[[4], 0.95, 0.5]] },
  alieno: { lens: [[[136, 150], 0.5, -0.42], [[365, 379], 0.5, -0.42], [[13, 14], 0.26, -0.45], [[10, 151], 0.7, 0.3], [[33, 133], 0.29, 0.55], [[263, 362], 0.29, 0.55]] },
  testina: { lens: [[[4], 0.95, -0.45]] },
  boccuccia: { lens: [[[13, 14], 0.46, -0.46], [[33, 133], 0.26, 0.4], [[263, 362], 0.26, 0.4]] },
  guanciotte: { lens: [[[205], 0.4, 0.6], [[425], 0.4, 0.6]] },
  faccialunga: { stretch: [-0.1, 0.42] },
  faccialarga: { stretch: [0.45, -0.12] },
  specchio: { mirror: 1 },
  specchio2: { mirror: -1 },
  boccocchi: { mouths: true },
  vampiretto: { smooth: 0.5, tint: ['#e4e2ea', 0.62], lips: 'rgba(120,0,20,.75)', lids: 'rgba(70,20,40,.6)', iris: '#ff1a1a' },
  zombi: { tint: ['#8fae78', 0.72], lips: 'rgba(60,60,40,.75)', sockets: 'rgba(35,20,40,.8)', iris: '#e8f0d8' },
  stregaverde: { tint: ['#6fb04a', 0.74], lips: 'rgba(40,20,50,.8)', lids: 'rgba(90,30,120,.65)', lens: [[[4], 0.24, 0.3]] },
  diavoletto: { tint: ['#d42a1c', 0.68], lips: 'rgba(60,0,0,.7)', lids: 'rgba(40,0,0,.6)', iris: '#ffc21a' },
  pupazzo: { smooth: 0.8, tint: ['#f6f9ff', 0.8] },
  ghiaccio: { smooth: 0.8, tint: ['#a9d4f5', 0.6], lips: 'rgba(40,90,190,.6)', lids: 'rgba(40,120,220,.6)', iris: '#6fd0ff' },
  piantone: { smooth: 0.3, pull: [[[61], 0.2, 0.01, 0.075], [[291], 0.2, -0.01, 0.075], [[17, 0], 0.2, 0, -0.03], [[55], 0.16, 0.01, -0.05], [[285], 0.16, -0.01, -0.05], [[70], 0.18, 0, 0.035], [[300], 0.18, 0, 0.035]] },
  sorrisone: { pull: [[[61], 0.26, -0.085, -0.085], [[291], 0.26, 0.085, -0.085], [[205], 0.24, -0.01, -0.03], [[425], 0.24, 0.01, -0.03]], lens: [[[13, 14], 0.4, 0.3]] },
  musone: { pull: [[[61], 0.24, 0.02, 0.1], [[291], 0.24, -0.02, 0.1], [[13, 14], 0.16, 0, -0.045]] },
  arrabbiato: { tint: ['#e2543c', 0.42], pull: [[[55], 0.18, 0.02, 0.07], [[285], 0.18, -0.02, 0.07], [[70], 0.18, 0, -0.045], [[300], 0.18, 0, -0.045], [[61], 0.2, 0.01, 0.06], [[291], 0.2, -0.01, 0.06]] },
  bebe: { smooth: 0.95, lens: [[[33, 133], 0.29, 0.42], [[263, 362], 0.29, 0.42], [[4, 1], 0.2, -0.36], [[13, 14], 0.26, -0.3], [[152], 0.36, -0.34], [[205, 50], 0.27, 0.3], [[425, 280], 0.27, 0.3]], blush: 0.5 },
  glamour: { smooth: 0.9, makeup: true, blush: 0.2, lens: [[[33, 133], 0.26, 0.2], [[263, 362], 0.26, 0.2], [[4, 2], 0.17, -0.16], [[13, 14], 0.25, 0.2], [[172, 136], 0.34, -0.2], [[397, 365], 0.34, -0.2]], contour: true },
  nonno: { smooth: 0 }, nonna: { smooth: 0 },
  occhiazzurri: { iris: 'rgba(64,150,255,.78)' }, occhiverdi: { iris: 'rgba(40,190,95,.75)' }, occhiviola: { iris: 'rgba(160,70,255,.78)' }, occhidoro: { iris: 'rgba(255,180,20,.85)' },
  liscia: { smooth: 0.85 },
  trucco: { smooth: 0.7, makeup: true, lens: [[[33, 133], 0.24, 0.12], [[263, 362], 0.24, 0.12]] },
};

let gl, warp, swap, box;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function program(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
function start() {
  if (gl && !gl.isContextLost()) return;
  box = canvas(16, 16); gl = box.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) throw new Error('WebGL non disponibile');
  warp = program('attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}', `precision highp float;varying vec2 v;uniform sampler2D img,mask;uniform vec4 lens[${MAX}];uniform float smoothK,texel;uniform vec4 stretch,axis,tint,push[${MAX}];uniform vec2 pull[${MAX}];uniform vec3 skin;
    vec3 hue(vec3 c){return c/(c.r+c.g+c.b+.02);}
    void main(){
      vec2 p=v;
for(int i=0;i<${MAX};i++){vec4 l=push[i];if(l.z>0.){float q=length(p-l.xy)/l.z;if(q<1.)p-=pull[i]*(1.-q*q)*(1.-q*q);}}
vec2 p2=p;float mir=0.;if(axis.z*axis.z+axis.w*axis.w>0.){float s=dot(p-axis.xy,axis.zw);if(s>0.){p2=p-2.*s*axis.zw;mir=1.-smoothstep(.27,.36,length(p-axis.xy));}}
      if(stretch.x!=0.||stretch.y!=0.){vec2 d=p-vec2(.5);float q=dot(d,d)/(.40*.40);if(q<1.)p=.5+d*(1.-stretch.xy*(1.-q));}
      for(int i=0;i<${MAX};i++){vec4 l=lens[i];if(l.z>0.){vec2 d=p-l.xy;float q=dot(d,d)/(l.z*l.z);if(q<1.){p=l.xy+d*(1.-l.w*(1.-q));}}}
      vec3 c=texture2D(img,p).rgb;if(mir>0.)c=mix(c,texture2D(img,p2).rgb,mir);
      if(smoothK>0.){float m=texture2D(mask,p).r*smoothK;if(m>.01){vec3 s=vec3(0.);float n=0.;
        for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){vec3 t=texture2D(img,p+vec2(float(x),float(y))*texel).rgb;vec3 e=t-c;float w=exp(-dot(e,e)*55.-float(x*x+y*y)*.06);s+=t*w;n+=w;}
        s/=n;c=mix(c,s+(1.-s)*.03,m);}}
      if(tint.a>0.){vec4 k=texture2D(mask,p);vec3 h=hue(c)-hue(skin);float m=clamp(max(k.r,k.g*exp(-dot(h,h)*320.)*smoothstep(.04,.2,c.r)),0.,1.)*tint.a;float l=dot(c,vec3(.3,.55,.15)),b=dot(skin,vec3(.3,.55,.15));vec3 t=tint.rgb*pow(clamp(l/max(b,.12),0.,1.6),.9);c=mix(c,min(t,1.),m);}
      vec2 e=abs(v-.5)*2.;gl_FragColor=vec4(c,1.)*(1.-smoothstep(.9,1.,max(e.x,e.y)));
    }`);
  swap = program('attribute vec2 p;attribute vec2 t;attribute float a;varying vec2 v;varying float k;void main(){v=t;k=a;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}',
    'precision highp float;varying vec2 v;varying float k;uniform sampler2D img;uniform vec3 gain;void main(){float a=smoothstep(0.,1.,k);gl_FragColor=vec4(min(texture2D(img,v).rgb*gain,1.)*a,a);}');
}
function texture(unit, src) {
  gl.activeTexture(gl.TEXTURE0 + unit); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}
function attribute(p, name, size, data) {
  const b = gl.createBuffer(), l = gl.getAttribLocation(p, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STREAM_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  return () => { gl.disableVertexAttribArray(l); gl.deleteBuffer(b); };
}
function begin(p, w, h) { box.width = w; box.height = h; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(p); }

// Pezzo quadrato intorno al viso, copiato dalla tela g (che può essere spostata)
function crop(g, cx, cy, side, limit) {
  const t = g.getTransform(), n = Math.max(32, Math.round(Math.min(side * t.a, limit))), c = canvas(n, n);
  c.getContext('2d').drawImage(g.canvas, (cx - side / 2) * t.a + t.e, (cy - side / 2) * t.d + t.f, side * t.a, side * t.d, 0, 0, n, n);
  return c;
}
// Colore medio della pelle, da un quadratino al centro del viso
function average(c) {
  const s = canvas(8, 8), q = s.getContext('2d', { willReadFrequently: true }), k = c.width; q.drawImage(c, k * 0.4, k * 0.42, k * 0.2, k * 0.2, 0, 0, 8, 8);
  const d = q.getImageData(0, 0, 8, 8).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) m[i % 4] += d[i] / 64 / 255; return m;
}
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const path = (g, pts, ids) => { ids.forEach((k, i) => (i ? g.lineTo(pts[k].x, pts[k].y) : g.moveTo(pts[k].x, pts[k].y))); g.closePath(); };

export function reshape(g, pts, w, id, still) {
  const f = WARPS[id]; start();
  const xs = OVAL.map((i) => pts[i].x), ys = OVAL.map((i) => pts[i].y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, side = w * 2.6;
  if (f.mouths) return mouths(g, pts, w);
  if (f.contour) contour(g, pts, w);
  if (f.blush) blush(g, pts, w, f.blush);
  if (f.makeup) makeup(g, pts, w);
  const src = crop(g, cx, cy, side, still ? 1600 : 520), n = src.width, u = (p) => [(p.x - cx) / side + 0.5, (p.y - cy) / side + 0.5];
  begin(warp, n, n); const used = [texture(0, src)];
  gl.uniform1i(gl.getUniformLocation(warp, 'img'), 0); gl.uniform1i(gl.getUniformLocation(warp, 'mask'), 1);
  const m = canvas(192, 192), q = m.getContext('2d');
  if (f.smooth || f.tint) { // pelle sì, occhi e bocca no; il verde del disegno copre anche collo e orecchie
    q.fillStyle = '#000'; q.fillRect(0, 0, 192, 192); const s = pts.map((p) => { const [x, y] = u(p); return { x: x * 192, y: y * 192 }; });
    if (f.tint) { q.filter = 'blur(6px)'; q.fillStyle = '#0f0'; q.beginPath(); q.ellipse(96, 104, 50, 72, 0, 0, 7); q.fill(); } q.filter = 'blur(4px)'; q.fillStyle = f.tint ? '#ff0' : '#fff'; q.beginPath(); path(q, s, OVAL); q.fill(); q.filter = 'blur(1.5px)'; q.fillStyle = '#000'; for (const e of [...EYES, LIPS]) { q.beginPath(); path(q, s, e); q.fill(); }
  }
  used.push(texture(1, m)); gl.uniform1f(gl.getUniformLocation(warp, 'smoothK'), f.smooth || 0); gl.uniform1f(gl.getUniformLocation(warp, 'texel'), 0.0032);
  const a = u(pts[10]), b = u(pts[152]), n1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k1 = f.mirror || 0;
  gl.uniform4f(gl.getUniformLocation(warp, 'axis'), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((b[1] - a[1]) / n1) * k1, (-(b[0] - a[0]) / n1) * k1);
  gl.uniform4f(gl.getUniformLocation(warp, 'stretch'), ...(f.stretch || [0, 0]), 0, 0);
  gl.uniform4f(gl.getUniformLocation(warp, 'tint'), ...(f.tint ? [...rgb(f.tint[0]), f.tint[1]] : [0, 0, 0, 0])); gl.uniform3f(gl.getUniformLocation(warp, 'skin'), ...(f.tint ? average(src) : [0, 0, 0]));
  const push = new Float32Array(MAX * 4), pull = new Float32Array(MAX * 2), tilt = Math.atan2(pts[263].y - pts[33].y, pts[263].x - pts[33].x);
  (f.pull || []).forEach(([ids, r, dx, dy], i) => { const c = ids.map((j) => u(pts[j])); push.set([c.reduce((z, q1) => z + q1[0], 0) / c.length, c.reduce((z, q1) => z + q1[1], 0) / c.length, r / 2.6, 0], i * 4); pull.set([(dx * Math.cos(tilt) - dy * Math.sin(tilt)) / 2.6, (dx * Math.sin(tilt) + dy * Math.cos(tilt)) / 2.6], i * 2); });
  gl.uniform4fv(gl.getUniformLocation(warp, 'push'), push); gl.uniform2fv(gl.getUniformLocation(warp, 'pull'), pull);
  const lens = new Float32Array(MAX * 4);
  (f.lens || []).forEach(([ids, r, k], i) => { const c = ids.map((j) => u(pts[j])); lens.set([c.reduce((a, b) => a + b[0], 0) / c.length, c.reduce((a, b) => a + b[1], 0) / c.length, r / 2.6, k], i * 4); });
  gl.uniform4fv(gl.getUniformLocation(warp, 'lens'), lens);
  const off = attribute(warp, 'p', 2, [-1, -1, 1, -1, -1, 1, 1, 1]); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  g.drawImage(box, cx - side / 2, cy - side / 2, side, side); if (f.lips || f.iris) paint(g, pts, w, f); off(); used.forEach((t) => gl.deleteTexture(t));
}

// La bocca al posto degli occhi
function mouths(g, pts, w) {
  const m = [(pts[61].x + pts[291].x) / 2, (pts[13].y + pts[14].y) / 2], s = Math.max(w * 0.5, Math.hypot(pts[61].x - pts[291].x, pts[61].y - pts[291].y) * 1.3), c = crop(g, m[0], m[1], s, 700), n = c.width, q = c.getContext('2d');
  q.globalCompositeOperation = 'destination-in'; q.setTransform(1, 0, 0, 0.62, 0, n * 0.19); const r = q.createRadialGradient(n / 2, n / 2, n * 0.3, n / 2, n / 2, n * 0.49); r.addColorStop(0, '#000'); r.addColorStop(1, 'transparent'); q.fillStyle = r; q.fillRect(0, -n, n, n * 3);
  for (const [a, b] of [[33, 133], [263, 362]]) { const z = s * 0.82; g.drawImage(c, (pts[a].x + pts[b].x) / 2 - z / 2, (pts[a].y + pts[b].y) / 2 - z / 2, z, z); }
}
// Labbra, palpebre, occhiaie e occhi colorati per i personaggi
function paint(g, pts, w, f) {
  g.save(); g.globalCompositeOperation = 'multiply'; const soft = (k) => { g.filter = `blur(${Math.max(0.3, w * k)}px)`; }, mid = (a, b) => [(pts[a].x + pts[b].x) / 2, (pts[a].y + pts[b].y) / 2];
  if (f.lips) { soft(0.007); g.fillStyle = f.lips; g.beginPath(); path(g, pts, LIPS); path(g, pts, MOUTH); g.fill('evenodd'); }
  for (const [i, e] of EYES.entries()) {
    const [x, y] = i ? mid(263, 362) : mid(33, 133);
    if (f.sockets) { soft(0.03); g.fillStyle = f.sockets; g.beginPath(); g.ellipse(x, y + w * 0.02, w * 0.15, w * 0.1, 0, 0, 7); path(g, pts, e); g.fill('evenodd'); }
    if (f.lids) { soft(0.018); g.fillStyle = f.lids; g.beginPath(); g.ellipse(x, y - w * 0.03, w * 0.13, w * 0.07, 0, 0, 7); path(g, pts, e); g.fill('evenodd'); }
  }
  if (f.iris && pts.length > 477) for (const [i, e] of EYES.entries()) { // l'iride si colora solo dentro l'occhio aperto
    const c = pts[i ? 473 : 468], r = w * 0.043; g.save(); g.beginPath(); path(g, pts, e); g.clip(); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; const q = g.createRadialGradient(c.x, c.y, r * 0.25, c.x, c.y, r); q.addColorStop(0, 'rgba(0,0,0,.9)'); q.addColorStop(0.32, 'rgba(0,0,0,.75)'); q.addColorStop(0.42, f.iris); q.addColorStop(0.85, f.iris); q.addColorStop(1, 'rgba(0,0,0,.0)');
    g.globalAlpha = 0.85; g.fillStyle = q; g.beginPath(); g.arc(c.x, c.y, r, 0, 7); g.fill(); g.globalAlpha = 0.8; g.fillStyle = '#fff'; g.beginPath(); g.arc(c.x - r * 0.3, c.y - r * 0.35, r * 0.17, 0, 7); g.fill(); g.restore();
  }
  g.restore();
}

function blush(g, pts, w, k) {
  g.save(); g.globalCompositeOperation = 'multiply'; for (const i of [50, 280]) { const p = pts[i], q = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, w * 0.17); q.addColorStop(0, `rgba(255,110,120,${k})`); q.addColorStop(1, 'rgba(255,110,120,0)'); g.fillStyle = q; g.beginPath(); g.arc(p.x, p.y, w * 0.17, 0, 7); g.fill(); } g.restore();
}
// Ombre sotto gli zigomi e luce su naso, zigomi e arco di Cupido
function contour(g, pts, w) {
  g.save(); g.lineCap = 'round'; const line = (ids, c, k, b, op) => { g.globalCompositeOperation = op; g.filter = `blur(${w * b}px)`; g.strokeStyle = c; g.lineWidth = w * k; g.beginPath(); ids.forEach((i, j) => g[j ? 'lineTo' : 'moveTo'](pts[i].x, pts[i].y)); g.stroke(); };
  for (const s of [[123, 147, 187], [352, 376, 411], [21, 54, 103], [251, 284, 332], [136, 149, 176], [365, 378, 400]]) line(s, 'rgba(120,70,45,.5)', 0.05, 0.03, 'multiply');
  for (const s of [[193, 236, 198], [417, 456, 420]]) line(s, 'rgba(120,70,45,.4)', 0.02, 0.012, 'multiply');
  for (const s of [[168, 197, 5, 4], [117, 118, 101], [346, 347, 330], [37, 0, 267], [151, 9]]) line(s, 'rgba(255,240,220,.5)', 0.03, 0.016, 'soft-light');
  g.restore();
}
function makeup(g, pts, w) {
  g.save(); g.lineCap = g.lineJoin = 'round';
  const soft = (k) => { g.filter = `blur(${Math.max(0.3, w * k)}px)`; };
  g.globalCompositeOperation = 'multiply'; soft(0.006); g.fillStyle = 'rgba(200,30,62,.62)'; g.beginPath(); path(g, pts, LIPS); path(g, pts, MOUTH); g.fill('evenodd');
  soft(0.05); for (const i of [50, 280]) { g.fillStyle = 'rgba(240,110,120,.32)'; g.beginPath(); g.arc(pts[i].x, pts[i].y, w * 0.1, 0, 7); g.fill(); }
  soft(0.02); g.strokeStyle = 'rgba(120,70,60,.45)'; g.lineWidth = w * 0.04; const lids = [[246, 161, 160, 159, 158, 157, 173], [466, 388, 387, 386, 385, 384, 398]];
  for (const l of lids) { g.beginPath(); l.forEach((k, i) => g[i ? 'lineTo' : 'moveTo'](pts[k].x, pts[k].y - w * 0.02)); g.stroke(); }
  soft(0.003); g.strokeStyle = 'rgba(15,10,12,.85)'; g.lineWidth = w * 0.011;
  for (const [l, o] of [[[33, ...lids[0]], 133], [[263, ...lids[1]], 362]]) { const a = pts[l[0]], b = pts[o], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; g.beginPath(); g.moveTo(a.x + ((a.x - b.x) / d) * w * 0.035, a.y + ((a.y - b.y) / d) * w * 0.035 - w * 0.022); l.forEach((k) => g.lineTo(pts[k].x, pts[k].y)); g.stroke(); }
  g.restore();
}

// Ogni viso prende il posto del successivo. tris: triangoli della maglia del viso.
export function swapFaces(g, faces, tris, still) {
  if (faces.length < 2 || !tris) return; start();
  const parts = faces.map(({ pts, w }) => {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, side = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.1, c = crop(g, cx, cy, side, still ? 1200 : 420);
    const s = canvas(8, 8), q = s.getContext('2d', { willReadFrequently: true }), k = c.width; q.drawImage(c, k * 0.3, k * 0.35, k * 0.4, k * 0.4, 0, 0, 8, 8); const d = q.getImageData(0, 0, 8, 8).data, mean = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) mean[i % 4] += d[i] / 64;
    return { cx, cy, side, c, mean, uv: pts.map((p) => [(p.x - cx) / side + 0.5, (p.y - cy) / side + 0.5]) };
  });
  parts.forEach((to, i) => {
    const from = parts[(i + 1) % parts.length], n = Math.round(Math.min(to.side, still ? 1200 : 420)), deep = to.uv.map((p, j) => HAIR.includes(j) ? 0 : Math.min(...[...OVAL, ...HAIR].map((k) => Math.hypot(p[0] - to.uv[k][0], p[1] - to.uv[k][1]))) / 0.17), P = [], T = [], A = [];
    for (const t of tris) for (const k of t) { P.push(...to.uv[k]); T.push(...from.uv[k]); A.push(Math.min(1, deep[k])); }
    begin(swap, n, n); const tex = texture(0, from.c); gl.uniform1i(gl.getUniformLocation(swap, 'img'), 0);
    gl.uniform3fv(gl.getUniformLocation(swap, 'gain'), to.mean.map((v, j) => Math.min(1.8, Math.max(0.55, v / Math.max(8, from.mean[j])))));
    const off = [attribute(swap, 'p', 2, P), attribute(swap, 't', 2, T), attribute(swap, 'a', 1, A)]; gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, A.length);
    g.drawImage(box, to.cx - to.side / 2, to.cy - to.side / 2, to.side, to.side); off.forEach((f) => f()); gl.deleteTexture(tex);
  });
}

// ---------- cose che cadono davanti a tutti ----------
const SNOW = [0, 1].map((k) => { const c = canvas(64, 64), g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.98)'); r.addColorStop(k ? 0.2 : 0.55, k ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; });
const PAPER = ['#d4213d', '#e8b230', '#2a7fd4', '#2fa35a', '#e2e4ea', '#d64a9c'];
export const FALLS = { nevicata: { n: 220, v: 0.13, size: 0.009, far: 0.03 }, cuoricini: { n: 26, v: 0.1, size: 0.035, far: 0.05, pic: ['cuore'], up: true }, petali: { n: 34, v: 0.12, size: 0.025, far: 0.035, pic: ['petalo'], turn: true }, coriandoli: { n: 170, v: 0.26, size: 0.013, far: 0.012, turn: true }, stelledoro: { n: 34, v: 0.12, size: 0.018, far: 0.03, pic: ['stella'], turn: true }, fuochi: {}, bollicine: { n: 26, v: 0.09, size: 0.03, far: 0.055, up: true, draw: 'bolla' }, lucciole: { n: 60, v: 0.03, size: 0.012, far: 0.022, up: true, draw: 'luce' }, palloncini: { n: 16, v: 0.11, size: 0.05, far: 0.06, up: true, draw: 'palla' }, foglie: { n: 34, v: 0.13, size: 0.022, far: 0.034, turn: true, draw: 'foglia' } };
// disegni pronti, fatti una volta sola
const made = {};
function sprite(kind, i) {
  const k = kind + (kind === 'palla' || kind === 'foglia' ? i % 5 : 0); if (made[k]) return made[k]; const c = canvas(256, 256), g = c.getContext('2d'), rad = (x, y, r0, r1, st) => { const q = g.createRadialGradient(x, y, r0, 128, 128, r1); st.forEach(([p, a]) => q.addColorStop(p, a)); return q; };
  if (kind === 'bolla') { g.fillStyle = rad(128, 128, 60, 120, [[0, 'rgba(255,255,255,.02)'], [0.6, 'rgba(180,225,255,.10)'], [0.85, 'rgba(255,170,235,.38)'], [0.94, 'rgba(150,255,235,.6)'], [1, 'rgba(255,255,255,.75)']]); g.beginPath(); g.arc(128, 128, 119, 0, 7); g.fill(); g.filter = 'blur(3px)'; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(84, 74, 26, 13, -0.75, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(176, 190, 30, 9, -0.75, 0, 7); g.fill(); }
  else if (kind === 'luce') { g.fillStyle = rad(128, 128, 0, 124, [[0, 'rgba(255,255,235,1)'], [0.1, 'rgba(255,236,150,.95)'], [0.32, 'rgba(255,196,70,.32)'], [1, 'rgba(255,170,40,0)']]); g.fillRect(0, 0, 256, 256); }
  else if (kind === 'palla') { const col = [['#ff6b7a', '#d4102c', '#7c0416'], ['#ffe08a', '#e8a91c', '#8f5c06'], ['#8fc4ff', '#1f6fe0', '#0a2f78'], ['#ff9fd6', '#e0409c', '#7d0f52'], ['#9ff0b4', '#22a852', '#0a5426']][i % 5]; g.strokeStyle = 'rgba(240,240,240,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 196); g.bezierCurveTo(112, 216, 146, 232, 128, 255); g.stroke(); g.fillStyle = rad(96, 66, 6, 128, [[0, col[0]], [0.45, col[1]], [1, col[2]]]); g.beginPath(); g.moveTo(128, 194); g.bezierCurveTo(56, 168, 44, 100, 62, 62); g.bezierCurveTo(80, 12, 176, 12, 194, 62); g.bezierCurveTo(212, 100, 200, 168, 128, 194); g.fill(); g.beginPath(); g.moveTo(128, 190); g.lineTo(117, 204); g.lineTo(139, 204); g.fill(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(93, 66, 12, 26, 0.45, 0, 7); g.fill(); }
  else { const col = [['#e8902a', '#a8440e'], ['#d23a1c', '#7c120a'], ['#f0b832', '#b8701a'], ['#a85a22', '#5a2a10'], ['#e06a1a', '#9a2a0c']][i % 5], q = g.createLinearGradient(60, 30, 200, 230); q.addColorStop(0, col[0]); q.addColorStop(1, col[1]); g.fillStyle = q; g.beginPath(); for (let a = 0; a < 200; a++) { const t = a / 200 * Math.PI * 2, r = 96 * (0.55 + 0.3 * Math.abs(Math.cos(t * 2.5)) ** 1.3 + 0.10 * Math.abs(Math.sin(t * 12))) * (Math.abs(t - Math.PI) < 0.35 ? 0.75 : 1); g.lineTo(128 + Math.sin(t) * r, 118 - Math.cos(t) * r); } g.fill(); g.strokeStyle = 'rgba(70,25,5,.6)'; g.lineWidth = 3; for (const t of [0, 1.25, -1.25, 2.4, -2.4]) { g.beginPath(); g.moveTo(128, 150); g.lineTo(128 + Math.sin(t) * 72, 118 - Math.cos(t) * 72); g.stroke(); } g.lineWidth = 5; g.beginPath(); g.moveTo(128, 150); g.lineTo(124, 246); g.stroke(); }
  return (made[k] = c);
}
function fireworks(g, W, H, faces) {
  const t = performance.now() / 1000; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const T = 2.6, z = t / T + i / 7, n = Math.floor(z), p = z - n, a = rand(n + i * 13, 1), x = (0.08 + 0.84 * a) * W, y = (0.10 + 0.34 * rand(n + i * 13, 2)) * H, hue = Math.floor(rand(n + i * 13, 3) * 6) * 60, R = W * (0.10 + 0.09 * rand(n + i * 13, 4));
    if (faces.some((f) => Math.hypot(f.x - x, f.y - y) < f.w * 0.9)) continue;
    if (p < 0.22) { const q = p / 0.22, yy = H - (H - y) * (1 - (1 - q) ** 2); g.strokeStyle = 'rgba(255,220,150,.8)'; g.lineWidth = W * 0.003; g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + H * 0.05 * (1 - q)); g.stroke(); continue; }
    const q = (p - 0.22) / 0.78, r = 1 - (1 - q) ** 3, fade = Math.max(0, 1 - q ** 2.2);
    if (q < 0.12) { const s = g.createRadialGradient(x, y, 0, x, y, R); s.addColorStop(0, `hsla(${hue},100%,85%,${0.9 * (1 - q / 0.12)})`); s.addColorStop(1, 'transparent'); g.fillStyle = s; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    for (let k = 0; k < 64; k++) { const an = k * 2.39996, l = Math.sqrt((k + 0.5) / 64) ** 0.6 * R * (0.85 + 0.3 * rand(k, i)), px = (e) => [x + Math.cos(an) * l * e, y + Math.sin(an) * l * e + H * 0.10 * q * q * e], [x1, y1] = px(r), [x0, y0] = px(Math.max(0, r - 0.16 * (1 - q * 0.6))); const s = g.createLinearGradient(x0, y0, x1, y1), h = hue + (k % 3 === 0 ? 40 : 0); s.addColorStop(0, `hsla(${h},100%,55%,0)`); s.addColorStop(1, `hsla(${h},100%,${70 + 15 * (1 - q)}%,${fade * (q > 0.6 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 20 + k)) : 1)})`); g.strokeStyle = s; g.lineWidth = W * 0.0026; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  }
  g.restore();
}
const rand = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function fall(g, W, H, id, faces, pic) {
  if (id === 'fuochi') return fireworks(g, W, H, faces);
  const f = FALLS[id], t = performance.now() / 1000;
  g.save();
  for (let i = 0; i < f.n; i++) {
    const near = rand(i, 1) ** 2.2, size = (f.size + f.far * near) * W, sp = f.v * (0.6 + rand(i, 2) * 0.5 + near * 0.7), y0 = (rand(i, 3) * 1.2 + t * sp) % 1.2, y = (f.up ? 1.1 - y0 : y0 - 0.1) * H, x = (((rand(i, 4) + Math.sin(t * (0.4 + rand(i, 5) * 0.6) + i) * 0.025) * 1.1) - 0.05) * W;
    const face = faces.reduce((a, q) => Math.min(a, Math.hypot(x - q.x, (y - q.y) * 0.8) / q.w), 9); // i visi restano liberi
    const a = Math.min(1, Math.max(0, (face - 0.5) * 3)) * (id === 'nevicata' ? 0.9 - near * 0.25 : 1); if (a < 0.02) continue;
    const spin = t * (0.8 + rand(i, 6) * 1.8) + i, flip = f.turn ? Math.cos(spin * 1.3) : 1; g.save(); g.globalAlpha = a; g.translate(x, y);
    if (f.draw) { const im = sprite(f.draw, i); if (f.draw === 'luce') { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + rand(i, 7)) + i * 2))); } g.rotate(f.turn ? spin * 0.7 : f.draw === 'palla' ? Math.sin(spin * 0.5) * 0.12 : 0); g.scale(f.turn ? Math.max(0.2, Math.abs(flip)) : 1, 1); g.drawImage(im, -size, -size, size * 2, size * 2); }
    else if (f.pic) { const im = pic(f.pic[i % f.pic.length]); g.rotate(f.turn ? spin * 0.7 : Math.sin(spin * 0.6) * 0.25); g.scale(Math.max(0.18, Math.abs(flip)), 1); if (im.naturalWidth) g.drawImage(im, -size, -size, size * 2, size * 2); }
    else if (id === 'coriandoli') { g.rotate(spin); g.scale(1, Math.max(0.12, Math.abs(flip))); g.fillStyle = PAPER[i % 6]; g.fillRect(-size / 2, -size * 0.32, size, size * 0.64); g.fillStyle = flip > 0 ? `rgba(255,255,255,${flip * 0.35})` : `rgba(0,0,0,${-flip * 0.35})`; g.fillRect(-size / 2, -size * 0.32, size, size * 0.64); }
    else g.drawImage(SNOW[near > 0.45 ? 1 : 0], -size / 2, -size / 2, size, size);
    g.restore();
  }
  g.restore();
}

// Attrezzi WebGL per gli altri file dei filtri
export const tools = () => { start(); return { gl, program, texture, attribute, begin, crop, average, box }; };
