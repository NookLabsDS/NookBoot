// Sfondo senza telo, dal vivo: la figura rapida (vestiti.js) si rifinisce sui bordi dell'immagine e si ritaglia, tutto sulla scheda grafica.
// Due passaggi: il contorno si calcola a metà misura, poi si applica all'immagine intera. Nessuna copia inutile tra processore e scheda.
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
// Il contorno segue i colori dell'immagine, ma prima se ne toglie la grana e i quadretti del JPEG: altrimenti il bordo diventa seghettato
const EDGE = `precision highp float;varying vec2 v;uniform sampler2D img,mask;uniform vec2 px,one;
vec3 I(vec2 p){return (texture2D(img,p+one).rgb+texture2D(img,p-one).rgb+texture2D(img,p+vec2(one.x,-one.y)).rgb+texture2D(img,p+vec2(-one.x,one.y)).rgb)*.25;}
void main(){float m=texture2D(mask,v).r;
if(m<.02||m>.98){vec2 e=px*2.8;float q=texture2D(mask,v+e).r+texture2D(mask,v-e).r+texture2D(mask,v+vec2(e.x,-e.y)).r+texture2D(mask,v+vec2(-e.x,e.y)).r;if(q<.05||q>3.95){gl_FragColor=vec4(m);return;}}
vec3 c=I(v);float s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 f=vec2(float(i),float(j)),o=f*px*1.4;vec3 d=I(v+o)-c;float k=exp(-dot(d,d)*38.-dot(f,f)*.10);s+=texture2D(mask,v+o).r*k;w+=k;}
gl_FragColor=vec4(mix(s/w,m,.25));}`;
// Il live view è piccolo e lo schermo grande: mentre lo si ingrandisce si ravvivano i dettagli, senza aloni (il risultato resta vicino ai colori attorno).
// Sul bordo il colore si prende un po' più dentro la persona: così non resta il filo di colore della parete
const CUT = `precision highp float;varying vec2 v;uniform sampler2D img,mask;uniform vec2 px,hp;
float M(vec2 p){return texture2D(mask,vec2(p.x,1.-p.y)).r;}
void main(){float r=M(v+vec2(hp.x,0.)),l=M(v-vec2(hp.x,0.)),b=M(v+vec2(0.,hp.y)),t=M(v-vec2(0.,hp.y)),q=M(v+hp)+M(v-hp)+M(v+vec2(hp.x,-hp.y))+M(v+vec2(-hp.x,hp.y));
float a=smoothstep(LOW,HIGH,(M(v)*4.+(r+l+b+t)*2.+q)/16.);if(a<=0.){gl_FragColor=vec4(0.);return;}
vec2 dir=vec2(r-l,b-t);float len=length(dir);vec2 p=v+(len>.001?dir/len:vec2(0.))*(1.-a)*px*PULL;
vec3 c=texture2D(img,p).rgb,n=texture2D(img,p+vec2(0.,px.y)).rgb,s=texture2D(img,p-vec2(0.,px.y)).rgb,e=texture2D(img,p+vec2(px.x,0.)).rgb,w=texture2D(img,p-vec2(px.x,0.)).rgb;
vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));c=clamp(c+(c-(n+s+e+w)*.25)*SHARP,lo-.03,hi+.03);gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`.replace('LOW', '.50').replace('HIGH', '.90').replace('PULL', '5.');
// Base comune dei ritagli su scheda grafica (qui e in telo.js)
export class Gl {
  constructor() {
    this.c = document.createElement('canvas'); this.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.g = null; }); this.c.addEventListener('webglcontextrestored', () => { try { this.init(); } catch { this.g = null; } });
    try { this.init(); } catch (e) { console.warn('ritaglio', e.message); this.g = null; }
  }
  init() {
    const g = this.c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, depth: false }); if (!g) return; this.gl = g; this.spots = new Map(); this.max = g.getParameter(g.MAX_TEXTURE_SIZE);
    this.img = this.tex(); this.mask = this.tex(); this.half = this.tex(); this.fb = g.createFramebuffer(); this.hw = 0; this.build(g);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); this.g = g;
  }
  prog(fs) { const g = this.gl, p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); g.useProgram(p); ['img', 'mask', 'map'].forEach((n, i) => g.uniform1i(g.getUniformLocation(p, n), i)); return p; }
  tex() { const g = this.gl, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x); return t; }
  at(p, n) { let m = this.spots.get(p); if (!m) this.spots.set(p, (m = {})); return n in m ? m[n] : (m[n] = this.gl.getUniformLocation(p, n)); }
  start(src, w, h, big) {
    const g = this.g; if (!g || g.isContextLost() || Math.max(w, h, big) > this.max) return null; const W = big, H = Math.round((h * big) / w);
    if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.img); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); return g;
  }
  bytes(t, unit, kind, w, h, d) { const g = this.g; g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, kind, w, h, 0, kind, g.UNSIGNED_BYTE, d); }
  // Primo passaggio: il contorno, su una tela d'appoggio
  target(w, h) {
    const g = this.g; if (this.hw !== w || this.hh !== h) { g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, this.half); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); this.hw = w; this.hh = h; }
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.half, 0); g.viewport(0, 0, w, h);
  }
  // Secondo passaggio: il ritaglio, con il contorno al posto della figura
  screen() { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, null); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.half); g.viewport(0, 0, this.c.width, this.c.height); }
}
export class Figure extends Gl {
  build() { this.edge = this.prog(EDGE); this.cut = this.prog(CUT.replace('SHARP', '.85')); this.cutStill = this.prog(CUT.replace('SHARP', '0.')); }
  // w per h: misura dell'immagine; big: larghezza del risultato; fine: figura precisa di una foto (contorno più stretto); m: figura in byte (0 = sfondo, 255 = persona), mw per mh
  draw(src, w, h, m, mw, mh, big = w, fine = 0) {
    const g = this.start(src, w, h, big); if (!g) return null; this.bytes(this.mask, 1, g.LUMINANCE, mw, mh, m); this.target(w >> 1, h >> 1);
    g.useProgram(this.edge); g.uniform2f(this.at(this.edge, 'px'), fine ? 1.2 / mw : 0.9 / 384, fine ? 1.2 / mh : 0.9 / 256); g.uniform2f(this.at(this.edge, 'one'), 0.75 / w, 0.75 / h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    this.screen(); const cut = fine ? this.cutStill : this.cut; g.useProgram(cut); g.uniform2f(this.at(cut, 'px'), 1 / w, 1 / h); g.uniform2f(this.at(cut, 'hp'), 2.4 / w, 2.4 / h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return this.c;
  }
}
