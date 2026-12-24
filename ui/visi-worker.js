// Cerca i visi in un filo a parte, così lo schermo non si ferma mentre si fanno i conti.
// Se c'è una scheda grafica vera prova anche quella, e la tiene solo se trova gli stessi visi e fa prima del processore.
let net = null;
const here = (f) => new URL('viso/' + f, self.location.href).href;
async function open(delegate) {
  const v = await import('./viso/vision.mjs'), r = await fetch(here('motore.wasm.gz'));
  const wasm = URL.createObjectURL(new Blob([await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()], { type: 'application/wasm' }));
  try {
    return await v.FaceLandmarker.createFromOptions({ wasmLoaderPath: here('motore.js'), wasmBinaryPath: wasm },
      { baseOptions: { modelAssetPath: here('viso.task'), delegate }, runningMode: 'IMAGE', numFaces: 6, minFaceDetectionConfidence: 0.45, minFacePresenceConfidence: 0.45 });
  } finally { URL.revokeObjectURL(wasm); }
}
function card() { // nome della scheda grafica, vuoto se i conti li fa comunque il processore
  const g = new OffscreenCanvas(8, 8).getContext('webgl'), x = g?.getExtension('WEBGL_debug_renderer_info'), n = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '';
  g?.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|llvmpipe|basic render|software/i.test(n) ? '' : n;
}
const find = (n, im) => n.detect(im).faceLandmarks;
function time(n, im) { find(n, im); find(n, im); const t = performance.now(); let l; for (let i = 0; i < 4; i++) l = find(n, im); return [(performance.now() - t) / 4, l]; }
const same = (a, b) => a.length === b.length && a.length > 0 && a.every((f) => b.some((q) => [1, 33, 263, 61, 291, 152].every((i) => Math.hypot(f[i].x - q[i].x, f[i].y - q[i].y) < 0.02)));
async function start({ gpu, force }) {
  net = await open('CPU');
  const im = await createImageBitmap(await (await fetch(new URL('persone/1.webp', self.location.href))).blob(), { resizeWidth: 640, resizeHeight: 427 }), [ms, list] = time(net, im);
  const info = { ms: Math.round(ms), on: 'CPU', faces: list.length };
  if (gpu && (force || card())) {
    self.postMessage({ trying: true }); // se il driver si blocca proprio qui, al prossimo avvio non si riprova
    let g = null;
    try { g = await open('GPU'); const [t, l] = time(g, im); info.gpuMs = Math.round(t); info.same = same(l, list); if (info.same && t < ms * 0.8) { net.close(); net = g; g = null; info.on = 'GPU'; } } catch (e) { info.error = String(e.message || e).slice(0, 200); }
    try { g?.close(); } catch { /* già chiuso */ }
  }
  im.close(); self.postMessage({ ready: info });
}
self.onmessage = async ({ data }) => {
  if (data.start) { try { await start(data.start); } catch (e) { self.postMessage({ dead: String(e.message || e) }); } return; }
  try {
    const l = find(net, data.im), out = new Float32Array(l.reduce((n, f) => n + f.length * 3, 0)); let k = 0;
    for (const f of l) for (const p of f) { out[k++] = p.x; out[k++] = p.y; out[k++] = p.z; }
    self.postMessage({ n: l.length, out }, [out.buffer]);
  } catch (e) { self.postMessage({ failed: String(e.message || e) }); } finally { data.im.close(); }
};
