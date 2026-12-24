// Sfondo con il telo, tutto da solo: capisce se il telo c'è, ne misura il colore zona per zona (pieghe, ombre, luce più forte da un lato)
// e lo toglie con bordi morbidi. La figura della persona (vestiti.js) dice dove non toccare e dove finisce il telo.
import { Gl } from './figura.js';
export const MW = 64, MH = 36;
const N = MW * MH;
// px: immagine RGBA 256x144; m: figura 256x144 (0-255). was: c'era il telo un attimo fa. Ritorna { on, share, blue, map }
export function readCloth(px, m, was = false) {
  const sum = [new Float32Array(N * 4), new Float32Array(N * 4)], free = new Uint8Array(N), hits = [0, 0]; let seen = 0;
  for (let y = 0; y < 144; y++) for (let x = 0; x < 256; x++) {
    const i = y * 256 + x; if (m[i] > 100) continue; const k = i * 4, r = px[k], g = px[k + 1], b = px[k + 2], c = (y >> 2) * MW + (x >> 2); free[c]++; seen++;
    const t = g > 28 && g - Math.max(r, b) > g * 0.16 ? 0 : b > 40 && b - Math.max(r, g) > b * 0.25 ? 1 : -1; if (t < 0) continue;
    hits[t]++; const s = sum[t], j = c * 4; s[j] += r; s[j + 1] += g; s[j + 2] += b; s[j + 3]++;
  }
  const t = hits[1] > hits[0] ? 1 : 0, s = sum[t], share = seen ? hits[t] / seen : 0;
  if (seen < 256 * 144 * 0.06) return { on: was, share, few: true }; // persone dappertutto: resta com'era
  const on = share > (was ? 0.26 : 0.4); if (!on) return { on, share };
  // Quello che non è telo e tocca il bordo dell'immagine è la stanza, il resto sono oggetti tenuti in mano
  const cloth = (c) => s[c * 4 + 3] >= Math.max(2, free[c] * 0.5), room = new Uint8Array(N), todo = [], go = (c) => { if (!room[c] && free[c] > 11 && !cloth(c)) { room[c] = 1; todo.push(c); } };
  for (let x = 0; x < MW; x++) { go(x); go(N - 1 - x); } for (let y = 0; y < MH; y++) { go(y * MW); go(y * MW + MW - 1); }
  while (todo.length) { const c = todo.pop(), x = c % MW; if (x) go(c - 1); if (x < MW - 1) go(c + 1); if (c >= MW) go(c - MW); if (c < N - MW) go(c + MW); }
  // Colore del telo anche dietro alle persone: i buchi si riempiono da quello che c'è attorno
  let lv = { w: MW, h: MH, d: new Float32Array(N * 5) };
  for (let c = 0; c < N; c++) { const k = c * 4, n = s[k + 3], j = c * 5; if (cloth(c)) { lv.d[j] = s[k] / n; lv.d[j + 1] = s[k + 1] / n; lv.d[j + 2] = s[k + 2] / n; lv.d[j + 3] = 1; lv.d[j + 4] = 1; } }
  const all = [lv];
  while (lv.w > 1 || lv.h > 1) {
    const w = (lv.w + 1) >> 1, h = (lv.h + 1) >> 1, d = new Float32Array(w * h * 5);
    for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) { const a = (y * lv.w + x) * 5, b = ((y >> 1) * w + (x >> 1)) * 5, q = lv.d[a + 3]; for (let i = 0; i < 3; i++) d[b + i] += lv.d[a + i] * q; d[b + 3] += q; }
    for (let i = 0; i < d.length; i += 5) if (d[i + 3]) { for (let j = 0; j < 3; j++) d[i + j] /= d[i + 3]; d[i + 3] = Math.min(1, d[i + 3]); }
    lv = { w, h, d }; all.push(lv);
  }
  for (let l = all.length - 2; l >= 0; l--) { const a = all[l], b = all[l + 1]; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
    const i = (y * a.w + x) * 5, q = a.d[i + 3]; if (q >= 1) continue; const fx = Math.max(0, Math.min(b.w - 1, (x - 0.5) / 2)), fy = Math.max(0, Math.min(b.h - 1, (y - 0.5) / 2)), x0 = fx | 0, y0 = fy | 0, x1 = Math.min(b.w - 1, x0 + 1), y1 = Math.min(b.h - 1, y0 + 1), u = fx - x0, v = fy - y0;
    for (let j = 0; j < 3; j++) { const p = (X, Y) => b.d[(Y * b.w + X) * 5 + j]; a.d[i + j] = a.d[i + j] * q + (1 - q) * ((p(x0, y0) * (1 - u) + p(x1, y0) * u) * (1 - v) + (p(x0, y1) * (1 - u) + p(x1, y1) * u) * v); }
  } }
  const map = new Uint8Array(N * 4), d = all[0].d; for (let c = 0; c < N; c++) { for (let j = 0; j < 3; j++) map[c * 4 + j] = d[c * 5 + j]; map[c * 4 + 3] = room[c] ? 0 : 255; }
  return { on, share, blue: t === 1, map };
}
const DOM = 'uniform float blue;float dom(vec3 c){return blue>.5?c.b-max(c.r,c.g):c.g-max(c.r,c.b);}';
// Quanto telo c'è in ogni punto, rispetto al telo di quella zona. Risultato: rosso = persona, verde = interno sicuro
const KEY = `precision highp float;varying vec2 v;uniform sampler2D img,mask,map;uniform vec2 px,mx;${DOM}
void main(){vec4 K=texture2D(map,v);float dk=max(dom(K.rgb),.05),t=0.;vec3 s=vec3(0.);
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(i==0?.5:.25)*(j==0?.5:.25);vec3 c=texture2D(img,v+vec2(float(i),float(j))*px).rgb;s+=c*w;t+=dom(c)*w;}
float m=texture2D(mask,v).r,lo=m,hi=m;for(int i=0;i<8;i++){float r=float(i)*.7854;vec2 o=vec2(cos(r),sin(r))*mx;lo=min(lo,texture2D(mask,v+o*2.5).r);hi=max(hi,texture2D(mask,v+o*4.).r);}
float a=1.-clamp((t/dk-.10)/.62,0.,1.);
float n=(t/(dot(s,vec3(.33))+.03))/(dk/(dot(K.rgb,vec3(.33))+.03));a=min(a,mix(1.-clamp((n-.12)/.45,0.,1.),1.,smoothstep(.04,.3,hi)));
float far=smoothstep(.10,.28,distance(s,K.rgb)/(length(K.rgb)+.05)),core=smoothstep(.80,.97,lo)*far;a=max(a,core);
a=mix(smoothstep(.5,.85,m)*(1.-smoothstep(.45,.75,t/dk)),a,smoothstep(.3,.7,K.a));gl_FragColor=vec4(a,core,0.,1.);}`;
const CUT = `precision highp float;varying vec2 v;uniform sampler2D img,mask,map;uniform vec2 px;${DOM}
void main(){vec2 u=vec2(v.x,1.-v.y),h=px*.5;vec2 A=(texture2D(mask,u+h).rg+texture2D(mask,u-h).rg+texture2D(mask,u+vec2(h.x,-h.y)).rg+texture2D(mask,u+vec2(-h.x,h.y)).rg)*.25;float a=smoothstep(.06,.96,A.r);if(a<=0.){gl_FragColor=vec4(0.);return;}
vec3 K=texture2D(map,v).rgb,c=texture2D(img,v).rgb,n=texture2D(img,v+vec2(0.,px.y)).rgb,s=texture2D(img,v-vec2(0.,px.y)).rgb,e=texture2D(img,v+vec2(px.x,0.)).rgb,w=texture2D(img,v-vec2(px.x,0.)).rgb;
vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w)));c=clamp(c+(c-(n+s+e+w)*.25)*SHARP,lo-.03,hi+.03);
c=clamp((c-(1.-A.r)*K)/max(A.r,.3),0.,1.);
float d=dom(c)+(1.-A.g)*.22*abs(c.r-(blue>.5?c.g:c.b)),k=mix(1.,1.-smoothstep(.25,.5,d/max(dom(K),.05)),A.g);d=max(0.,d)*k;if(blue>.5)c.b-=d;else c.g-=d;
gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`;
export class Telo extends Gl {
  build(g) { this.key = this.prog(KEY); this.cut = this.prog(CUT.replace('SHARP', '.85')); this.cutStill = this.prog(CUT.replace('SHARP', '0.')); this.map = this.tex(); }
  // m: figura in byte, mw per mh; cloth: da readCloth; big: larghezza del risultato
  draw(src, w, h, m, mw, mh, cloth, big = w, still = false) {
    const g = this.start(src, w, h, big); if (!g) return null;
    this.bytes(this.mask, 1, g.LUMINANCE, mw, mh, m); this.bytes(this.map, 2, g.RGBA, MW, MH, cloth.map); this.target(w, h);
    const set = (p) => { g.useProgram(p); g.uniform1f(this.at(p, 'blue'), cloth.blue ? 1 : 0); g.uniform2f(this.at(p, 'px'), 1 / w, 1 / h); };
    set(this.key); g.uniform2f(this.at(this.key, 'mx'), 1 / 256, 1 / 144); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    this.screen(); set(still ? this.cutStill : this.cut); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return this.c;
  }
}
