// Rifà le immagini della pagina di GitHub (docs/) con schermate vere del programma e le persone finte delle anteprime.
// Uso: bash scripts/pack.sh linux $T/u && T=$T xvfb-run -a -s "-screen 0 1366x768x24" node scripts/vetrina.js   (servono playwright e imagemagick)
const { _electron, chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const T = process.env.T, ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'docs'), V = T + '/vetrina', D = V + '/dati', S = V + '/foto';
const ONLY = process.argv[2] === 'tavole'; // rifà solo l'impaginazione, con le foto già pronte
if (!ONLY) prepare();
function prepare() {
fs.rmSync(V, { recursive: true, force: true }); for (const d of [D, S]) fs.mkdirSync(d, { recursive: true });
fs.cpSync(T + '/u/build/NookBooth-linux-x64', V + '/app', { recursive: true });
const R = V + '/app/resources'; execFileSync('npx', ['asar', 'extract', R + '/app.asar', R + '/app'], { cwd: ROOT }); fs.rmSync(R + '/app.asar');
const P = R + '/app/ui/persone/'; for (const i of [1, 2, 3, 4]) { fs.copyFileSync(P + i + '.webp', P + 'g' + i + '.webp'); fs.copyFileSync(P + 's' + i + '.webp', P + i + '.webp'); } // dal vivo le persone su fondo da studio
fs.writeFileSync(D + '/impostazioni.json', JSON.stringify({ look: 9, theme: 'natale', background: 'stock:sfondi/velluto', decor: 'nessuna', eventName: 'Buon Natale', source: 'demo', sharePort: 8171, countdown: 5, pin: '', fxGuest: false, chroma: true, bdGuest: false, bdFixed: 'f:stock:scene/mercatino', layouts: ['singola', 'strisce', 'griglia'], hello: false, attract: false, bgMusic: '', gallery: false }));
}
const save = (name, url) => fs.writeFileSync(`${S}/${name}`, Buffer.from(url.split(',')[1], 'base64'));
// Tavole finali: solo impaginazione
async function tables() {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--allow-file-access-from-files'] }), { pathToFileURL } = require('url'), u = (f) => pathToFileURL(f).href, stock = fs.readFileSync(ROOT + '/ui/stock.js', 'utf8');
  const label = (k, kind) => new RegExp(`${kind}: \\{[\\s\\S]*?\\b${k}: \\{ label: '((?:\\\\'|[^'])*)'`).exec(stock)[1].replace("\\'", "'");
  const css = `@font-face{font-family:P;src:url(${u(ROOT + '/ui/fonts/pacifico.woff2')})}@font-face{font-family:B;src:url(${u(ROOT + '/ui/fonts/bricolage.woff2')});font-weight:200 800}*{box-sizing:border-box;margin:0}body{background:#6d1019;font-family:B;color:#fff1cf}`;
  const page = async (name, w, h, html, extra = '') => {
    const p = await b.newPage({ viewport: { width: w, height: h } }), f = `${V}/${name}.html`; fs.writeFileSync(f, `<meta charset="utf-8"><style>${css}${extra}</style>${html}`); await p.goto(u(f)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 86, fullPage: !h || h < 300 }); await p.close();
  };
  const grid = (cols, items) => [`<div class="g">${items.map(([src, t]) => `<figure><img src="${u(src)}">${t ? `<figcaption>${t}</figcaption>` : ''}</figure>`).join('')}</div>`, `.g{display:grid;grid-template-columns:repeat(${cols},1fr);gap:18px;padding:22px}figure{border-radius:10px;overflow:hidden;background:#4c0a11}img{display:block;width:100%}figcaption{padding:9px 14px 11px;font-size:21px;font-weight:600;text-align:center}`];
  await page('copertina', 1600, 800, `<img class="bg" src="${u(ROOT + '/ui/stock/sfondi/velluto-o.webp')}"><h1>NookBooth</h1><p>Il photobooth per le tue feste, tutto con un dito</p>${[['matrimonio', 250, 400, -9, 460], ['compleanno', 1350, 400, 9, 460], ['halloween', 510, 520, -4, 480], ['strisce', 1085, 525, 6, 165], ['natale', 800, 535, 0, 560]].map(([k, x, y, a, w]) => `<img class="s" style="left:${x}px;top:${y}px;width:${w}px;transform:translate(-50%,-50%) rotate(${a}deg)" src="${u(`${S}/stampa-${k}.jpg`)}">`).join('')}`,
    'body{height:800px;overflow:hidden;position:relative;text-align:center}.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}h1{position:relative;font:400 104px/1.3 P;padding-top:26px;text-shadow:0 4px 18px #2a0408}p{position:relative;font-size:31px;font-weight:600;text-shadow:0 2px 10px #2a0408}.s{position:absolute;border:7px solid #fffaf0;border-radius:4px;box-shadow:0 14px 34px rgba(0,0,0,.55)}');
  await page('schermate', 1500, 200, ...grid(3, [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [`${S}/${n}.png`])));
  await page('luoghi', 1500, 200, ...grid(4, ['slitta', 'baita', 'zenzero', 'laboratorio', 'terrazza', 'matrimonio', 'amore', 'halloween', 'carnevale', 'estate', 'pasqua', 'festa'].map((k) => [`${S}/scena-${k}.jpg`, label(k, 'scene')])));
  await page('cornici', 1500, 200, ...grid(3, ['fiocchi', 'palline', 'biscotti', 'argento', 'lucine', 'fuochi'].map((k) => [`${S}/cornice-${k}.jpg`, label(k, 'cornici')])));
  await b.close();
}
(async () => {
  if (ONLY) return tables();
  const app = await _electron.launch({ executablePath: V + '/app/NookBooth', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], env: { ...process.env, NOOKBOOTH_DIR: D, NOOKBOOTH_TEST: '1', NOOKBOOTH_USERDATA: V + '/ud', NOOKBOOTH_UPDATE_URL: 'http://127.0.0.1:5998' } });
  const w = await app.firstWindow(); w.setDefaultTimeout(60000); await w.waitForSelector('#camStatus.ok'); const wait = (n) => w.waitForTimeout(n), shot = (n) => w.screenshot({ path: `${S}/${n}.png` });
  await w.addStyleTag({ content: '#toast{display:none!important}#exit{visibility:hidden}' });
  // Persone nei luoghi e cornici, fatte con le stesse funzioni del programma
  const pics = await w.evaluate(async () => {
    const R = await import('./render.js'), B = await import('./vestiti.js'), { STOCK } = await import('./stock.js'), { READYMADE } = await import('./occasioni.js'), cfg = (await booth.info()).cfg, out = {}; await B.loadBody(); await document.fonts.ready;
    const people = []; for (const i of [1, 2, 3, 4]) { const im = await R.image(new URL(`persone/g${i}.webp`, location.href).href), c = R.canvas(1200, 800); R.cover(c.getContext('2d'), im, { x: 0, y: 0, w: 1200, h: 800 }); people.push(B.cutout(c, 2, undefined, true)); }
    const inside = async (i, scene) => { const c = R.canvas(1200, 800), g = c.getContext('2d'), all = { x: 0, y: 0, w: 1200, h: 800 }; R.cover(g, await R.backdrop('f:stock:scene/' + scene), all); R.cover(g, people[i % 4], all); return c; };
    let n = 0; for (const k of Object.keys(STOCK.scene)) out['scena-' + k + '.jpg'] = (await inside(n++, k)).toDataURL('image/jpeg', 0.92);
    const print = async (name, o, layout, shots) => { const c = { ...cfg, ...o }; const r = await R.compose(layout, shots, c); out[name] = r.share.toDataURL('image/jpeg', 0.92); };
    n = 0; for (const k of Object.keys(STOCK.cornici)) await print('cornice-' + k + '.jpg', { background: 'stock:cornici/' + k, decor: 'nessuna', bg: STOCK.cornici[k].bg, ...(k === 'fuochi' ? { eventName: 'Buon Anno' } : {}) }, 'singola', [await inside(n++, ['slitta', 'regali', 'zenzero', 'baita', 'mercatino', 'terrazza'][n - 1])]);
    const four = async (...s) => Promise.all(s.map((x, i) => inside(i, x)));
    await print('stampa-natale.jpg', {}, 'singola', [await inside(0, 'mercatino')]);
    await print('stampa-strisce.jpg', {}, 'strisce', await four('slitta', 'zenzero', 'baita'));
    const occ = async (k) => ({ ...READYMADE[k].look() }); await print('stampa-matrimonio.jpg', await occ('matrimonio'), 'singola', [await inside(3, 'matrimonio')]); await print('stampa-compleanno.jpg', await occ('compleanno'), 'singola', [await inside(1, 'compleanno')]); await print('stampa-halloween.jpg', await occ('halloween'), 'singola', [await inside(2, 'halloween')]);
    return out;
  });
  for (const [k, v] of Object.entries(pics)) save(k, v);
  // Schermate vere, una festa alla volta
  const start = async () => { await w.click('#start'); await wait(1500); }, leave = async () => { await w.evaluate(() => document.querySelector('#exit').click()); await w.waitForSelector('#operator:not([hidden])'); await wait(500); };
  const use = async (label) => { await w.click('#tabs button:has-text("Occasioni")'); await wait(1200); await w.locator(`.pick.occ:has-text("${label}")`).last().click(); await wait(2500); };
  const photo = async () => { await w.click('#screen button:text-is("Foto")'); await w.waitForSelector('#screen .cards'); await wait(1200); };
  const count = async (n) => { await photo(); await w.locator('.cards button:has-text("Foto singola")').first().click(); await w.waitForSelector('#count .num img'); await wait(1700); await shot(n); };
  const review = async (n) => { await photo(); await w.locator('.cards button:has-text("Foto singola")').first().click(); await w.waitForSelector('.review .qrs img'); await wait(1200); await shot(n); };
  await start(); await shot('1'); await review('2'); await leave();
  await use('Compleanno'); await start(); await shot('3'); await leave();
  await use('Matrimonio'); await start(); await shot('4'); await leave();
  await use('Halloween'); await start(); await count('5'); await leave();
  await use('Laurea'); await start(); await photo(); await shot('6'); await leave();
  await use('Estate'); await start(); await review('7'); await leave();
  await use('Carnevale'); await start(); await count('8'); await leave();
  await use('Epifania'); await start(); await shot('9'); await leave();
  await app.close().catch(() => {}); await tables();
})().then(() => { console.log('foto pronte'); process.exit(); }).catch((e) => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
