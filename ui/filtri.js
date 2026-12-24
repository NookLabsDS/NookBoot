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
  warp = program('attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}', `precision highp float;varying vec2 v;uniform sampler2D img,mask;uniform vec4 lens[${MAX}];uniform float smoothK,texel;
    void main(){
      vec2 p=v;
      for(int i=0;i<${MAX};i++){vec4 l=lens[i];if(l.z>0.){vec2 d=p-l.xy;float q=dot(d,d)/(l.z*l.z);if(q<1.){p=l.xy+d*(1.-l.w*(1.-q));}}}
      vec3 c=texture2D(img,p).rgb;
      if(smoothK>0.){float m=texture2D(mask,p).r*smoothK;if(m>.01){vec3 s=vec3(0.);float n=0.;
        for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++){vec3 t=texture2D(img,p+vec2(float(x),float(y))*texel).rgb;vec3 e=t-c;float w=exp(-dot(e,e)*55.-float(x*x+y*y)*.06);s+=t*w;n+=w;}
        s/=n;c=mix(c,s+(1.-s)*.03,m);}}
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
const path = (g, pts, ids) => { ids.forEach((k, i) => (i ? g.lineTo(pts[k].x, pts[k].y) : g.moveTo(pts[k].x, pts[k].y))); g.closePath(); };

export function reshape(g, pts, w, id, still) {
  const f = WARPS[id]; start();
  const xs = OVAL.map((i) => pts[i].x), ys = OVAL.map((i) => pts[i].y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, side = w * 2.6;
  if (f.makeup) makeup(g, pts, w);
  const src = crop(g, cx, cy, side, still ? 1600 : 520), n = src.width, u = (p) => [(p.x - cx) / side + 0.5, (p.y - cy) / side + 0.5];
  begin(warp, n, n); const used = [texture(0, src)];
  gl.uniform1i(gl.getUniformLocation(warp, 'img'), 0); gl.uniform1i(gl.getUniformLocation(warp, 'mask'), 1);
  const m = canvas(192, 192), q = m.getContext('2d');
  if (f.smooth) { // pelle sì, occhi e bocca no
    q.fillStyle = '#000'; q.fillRect(0, 0, 192, 192); const s = pts.map((p) => { const [x, y] = u(p); return { x: x * 192, y: y * 192 }; });
    q.filter = 'blur(4px)'; q.fillStyle = '#fff'; q.beginPath(); path(q, s, OVAL); q.fill(); q.filter = 'blur(1.5px)'; q.fillStyle = '#000'; for (const e of [...EYES, LIPS]) { q.beginPath(); path(q, s, e); q.fill(); }
  }
  used.push(texture(1, m)); gl.uniform1f(gl.getUniformLocation(warp, 'smoothK'), f.smooth || 0); gl.uniform1f(gl.getUniformLocation(warp, 'texel'), 0.0032);
  const lens = new Float32Array(MAX * 4);
  (f.lens || []).forEach(([ids, r, k], i) => { const c = ids.map((j) => u(pts[j])); lens.set([c.reduce((a, b) => a + b[0], 0) / c.length, c.reduce((a, b) => a + b[1], 0) / c.length, r / 2.6, k], i * 4); });
  gl.uniform4fv(gl.getUniformLocation(warp, 'lens'), lens);
  const off = attribute(warp, 'p', 2, [-1, -1, 1, -1, -1, 1, 1, 1]); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  g.drawImage(box, cx - side / 2, cy - side / 2, side, side); off(); used.forEach((t) => gl.deleteTexture(t));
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
