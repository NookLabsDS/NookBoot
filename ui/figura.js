// Sfondo senza telo, dal vivo: la figura rapida (vestiti.js) si rifinisce sui bordi dell'immagine e si ritaglia, tutto sulla scheda grafica.
// Due passaggi: il contorno si calcola a metà misura, poi si applica all'immagine intera. Nessuna copia inutile tra processore e scheda.
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const EDGE = `precision mediump float;varying vec2 v;uniform sampler2D img,mask;uniform vec2 px;void main(){float m=texture2D(mask,v).r;
if(m<.02||m>.98){vec2 e=px*2.8;float q=texture2D(mask,v+e).r+texture2D(mask,v-e).r+texture2D(mask,v+vec2(e.x,-e.y)).r+texture2D(mask,v+vec2(-e.x,e.y)).r;if(q<.05||q>3.95){gl_FragColor=vec4(m);return;}}
vec3 c=texture2D(img,v).rgb;float s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 f=vec2(float(i),float(j)),o=f*px*1.4;vec3 d=texture2D(img,v+o).rgb-c;float k=exp(-dot(d,d)*38.-dot(f,f)*.10);s+=texture2D(mask,v+o).r*k;w+=k;}
gl_FragColor=vec4(mix(s/w,m,.25));}`;
// Il live view è piccolo e lo schermo grande: mentre lo si ingrandisce si ravvivano i dettagli, senza aloni (il risultato resta vicino ai colori attorno)
const CUT = `precision highp float;varying vec2 v;uniform sampler2D img,mask;uniform vec2 px;void main(){float a=smoothstep(.62,.90,texture2D(mask,vec2(v.x,1.-v.y)).r);if(a<=0.){gl_FragColor=vec4(0.);return;}
vec3 c=texture2D(img,v).rgb,n=texture2D(img,v+vec2(0.,px.y)).rgb,s=texture2D(img,v-vec2(0.,px.y)).rgb,e=texture2D(img,v+vec2(px.x,0.)).rgb,w=texture2D(img,v-vec2(px.x,0.)).rgb;
vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));c=clamp(c+(c-(n+s+e+w)*.25)*.85,lo-.03,hi+.03);gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`;
export class Figure {
  constructor() {
    this.c = document.createElement('canvas'); this.c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.g = null; }); this.c.addEventListener('webglcontextrestored', () => { try { this.init(); } catch { this.g = null; } });
    try { this.init(); } catch (e) { console.warn('figura', e.message); this.g = null; }
  }
  init() {
    const g = this.c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, depth: false }); if (!g) return;
    const prog = (fs) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); g.useProgram(p); g.uniform1i(g.getUniformLocation(p, 'img'), 0); g.uniform1i(g.getUniformLocation(p, 'mask'), 1); return p; };
    const tex = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, x); return t; };
    this.edge = prog(EDGE); this.px = g.getUniformLocation(this.edge, 'px'); this.cut = prog(CUT); this.dot = g.getUniformLocation(this.cut, 'px'); this.img = tex(); this.mask = tex(); this.half = tex(); this.fb = g.createFramebuffer(); this.hw = 0;
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); this.g = g;
  }
  // w per h: misura dell'immagine; big: larghezza del risultato; m: figura in byte (0 = sfondo, 255 = persona), mw per mh
  draw(src, w, h, m, mw, mh, big = w) {
    const g = this.g; if (!g || g.isContextLost()) return null; const hw = w >> 1, hh = h >> 1, W = big, H = Math.round((h * big) / w);
    if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.img); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src);
    g.activeTexture(g.TEXTURE1);
    if (this.hw !== hw || this.hh !== hh) { g.bindTexture(g.TEXTURE_2D, this.half); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, hw, hh, 0, g.RGBA, g.UNSIGNED_BYTE, null); this.hw = hw; this.hh = hh; }
    g.bindTexture(g.TEXTURE_2D, this.mask); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, mw, mh, 0, g.LUMINANCE, g.UNSIGNED_BYTE, m);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.half, 0); g.viewport(0, 0, hw, hh); g.useProgram(this.edge); g.uniform2f(this.px, 0.9 / 384, 0.9 / 256); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindTexture(g.TEXTURE_2D, this.half); g.viewport(0, 0, W, H); g.useProgram(this.cut); g.uniform2f(this.dot, 1 / w, 1 / h); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return this.c;
  }
}
