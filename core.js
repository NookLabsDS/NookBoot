const { app, BrowserWindow, ipcMain, dialog, shell, session, protocol, powerSaveBlocker, net } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const QRCode = require('qrcode');
const { DccCamera } = require('./lib/camera');
const { ShareServer, addresses } = require('./lib/share');
const updater = require('./lib/updater');
const { execFile } = require('child_process');
const { printWindows, papers } = require('./lib/print');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// Senza scheda video utilizzabile, sfondo verde ed effetti usano il processore (qui si aprono solo pagine del programma)
app.commandLine.appendSwitch('enable-unsafe-swiftshader');
// Accelerazione grafica. "prudente": la scheda ha già fatto cadere il programma, si torna alle scelte normali di Chromium
const gpuFile = path.join(app.getPath('userData'), 'grafica.json');
const gpu = (() => { try { return JSON.parse(fs.readFileSync(gpuFile, 'utf8')); } catch { return {}; } })();
const saveGpu = () => { try { fs.mkdirSync(path.dirname(gpuFile), { recursive: true }); fs.writeFileSync(gpuFile, JSON.stringify(gpu)); } catch { /* vale fino alla chiusura */ } };
if (gpu.mode === 'off') app.disableHardwareAcceleration();
else {
  app.commandLine.appendSwitch('force_high_performance_gpu'); // con due schede sceglie la più veloce
  if (!gpu.prudente) for (const s of ['ignore-gpu-blocklist', 'enable-gpu-rasterization']) app.commandLine.appendSwitch(s); // anche le schede vecchie che Chromium scarta
}
app.on('child-process-gone', (e, d) => { if (d.type === 'GPU' && !['clean-exit', 'killed'].includes(d.reason) && !gpu.prudente) { gpu.prudente = true; saveGpu(); } });
protocol.registerSchemesAsPrivileged([{ scheme: 'booth', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }]);

const FILTERS = ['cagnolino', 'gattino', 'coniglietto', 'rennina', 'santa', 'occhioni', 'boccona', 'nasone', 'faccione', 'alieno', 'scambio', 'liscia', 'trucco']; // filtri stile Snapchat
const FILTERS2 = ['testina', 'boccuccia', 'guanciotte', 'faccialunga', 'faccialarga', 'specchio', 'specchio2', 'boccocchi', 'pupazzo', 'ghiaccio', 'vampiretto', 'zombi', 'stregaverde', 'diavoletto', 'angioletto', 'piratone', 'sposina', 'signore', 'laureato', 'nevicata', 'cuoricini', 'petali', 'coriandoli', 'stelledoro'];
const FILTERS3 = ['arcobaleno', 'drago', 'laser', 'innamorato', 'piantone', 'sorrisone', 'musone', 'arrabbiato', 'bebe', 'glamour', 'nonno', 'nonna', 'orsetto', 'volpina', 'topino', 'maialino', 'leoncino', 'unicornino', 'sciatore', 'messicano', 'gamer', 'trtigre', 'trleopardo', 'trfarfalla', 'trteschio', 'trclown', 'trpanda', 'trzebra', 'trtricolore', 'trragnatela', 'trbrina', 'trglitter', 'trzucca', 'trcuciture', 'trmimo', 'trlentiggini', 'arancia', 'patata', 'biscotto', 'pallina', 'toast', 'girasole', 'avocado', 'luna', 'fumetto', 'matita', 'acquerello', 'popart', 'vhs', 'glitch', 'neon', 'termica', 'pixelato', 'caleidoscopio', 'meta', 'quattro', 'nove', 'bolla', 'onde', 'sogno', 'tridi', 'notturna', 'pellicola', 'scintille', 'vortice', 'fantasma', 'unicorno', 'orso', 'topo', 'volpe', 'maiale', 'leone', 'sombrero', 'vichingo', 'cuffie', 'farfalle', 'regalo', 'palladineve', 'astronauta', 'anno', 'sci', 'monocolo', 'musomaiale', 'luci'];
const FILTERS4 = ['occhiazzurri', 'occhiverdi', 'occhiviola', 'occhidoro', 'quattrocchi', 'sottosopra', 'trcerbiatto', 'trsirena', 'trdorato', 'trmarmo', 'trrobot', 'trcranio', 'trgalassia', 'trmicetta', 'trmaschera', 'trinnamorata', 'v_babbo', 'v_elfo', 'v_renna', 'v_maglione', 'v_smoking', 'v_sposo', 'v_pizzo', 'v_principe', 'v_oro', 'v_argento', 'v_fucsia', 'v_marinaio', 'v_pirata', 'v_scheletro', 'v_supereroe', 'v_chef', 'v_dottore', 'v_azzurri', 'v_hawaii', 'v_jeans', 'v_pelle', 'v_scozzese', 'v_righe', 'v_leopardo', 'v_tigre', 'v_mucca', 'v_mimetica', 'v_arcobaleno', 'v_galassia', 'v_neon', 'c_biondo', 'c_platino', 'c_rame', 'c_rosso', 'c_rosa', 'c_viola', 'c_blu', 'c_turchese', 'c_verde', 'c_nero', 'c_argento', 'c_arcobaleno', 'panettone', 'ciambella', 'pizza', 'anguria', 'uovo', 'fragola', 'limone', 'formaggio', 'zuccona', 'cactus', 'pallone', 'basket', 'vetrata', 'banconota', 'raggix', 'ologramma', 'mosaico', 'giornale', 'manifesto', 'pioggia', 'sole70', 'ghiacciato', 'fuochi', 'bollicine', 'lucciole', 'palloncini', 'foglie', 'tiara', 'capodanno', 'afro', 'clownparrucca', 'mago', 'romano', 'faraone', 'bombetta', 'basco', 'rana', 'antenne', 'antennecuore', 'mucca', 'aviatore', 'tridocchi', 'sub', 'groucho', 'trombetta', 'leccalecca', 'ciuccio', 'cravatta', 'medaglia', 'hawaii', 'perle'];
const SCENES = 'compleanno diciotto matrimonio anniversario amore laurea battesimo comunione nascita halloween carnevale pasqua epifania estate festa'.split(' ').flatMap((k) => [`f:stock:scene/${k}`, `f:stock:sfondi/${k}`]); // sfondi delle altre feste: agli ospiti si mostrano solo se accesi
const DEFAULTS = {
  eventName: 'Buon Natale', eventSub: 'Natale 2026', titleOn: true, subOn: true, date: true,
  modes: { photo: true, gif: true, boomerang: true, video: true, scan: true },
  source: 'demo', dccPort: 5513, dccExe: '', dccMethod: 'auto', noAf: true, webcamId: '', micId: '', mirror: true,
  countdown: 5, nextCountdown: 3, videoSeconds: 10, reviewSeconds: 60, sounds: true, volume: 80, voice: true, voiceName: 'sara', cheeseText: 'Sorridi! Cheese!', cheeseAt: 3, startText: 'Guardate l\'obiettivo!', readyText: 'Che bella foto!', countSound: 'bip', shotSound: 'otturatore', readyMusic: 'jingle', filters: true, gallery: true, pin: '1234', osk: true,
  autoLight: true, // foto scure o giallastre corrette da sole
  festa: '', ornaments: true, liveDeco: true, // tema delle schermate: vuoto = segue il tema della grafica
  hello: true, helloText: '', helloFx: true, // saluto a chi si avvicina
  attract: true, attractAfter: 60, attractSecs: 6, attractPhotos: true, attractText: 'Tocca per iniziare', bgMusic: 'carillon', bgVol: 50, bgOwn: [], // schermo d'attesa
  fx: true, fxGuest: true, fxFixed: [], fxList: [...FILTERS, ...FILTERS2, ...FILTERS3, ...FILTERS4, 'babbo', 'elfo', 'renna', 'albero', 'aureola', 'corona', 'sole', 'tondi', 'neve', 'alberiocchi', 'stelleocchi', 'nasorosso', 'carota', 'barbababbo', 'folti', 'manubrio', 'sciarpa', 'stelline'], // effetti sul viso
  custom: [], xmas: true, occasions: [], occasion: '',
  layouts: ['strisce', 'singola', 'griglia'],
  theme: 'natale', bg: '#7d1522', ink: '#fff6e6', accent: '#e9b44c', deco: '#2f7a4f', titleColor: '', subColor: '', font: 'Pacifico', titleSize: 100, decor: 'ghirlanda', border: 6, round: false,
  homeText: 'Scegli, sorridi e porta la foto sul telefono', qrText: 'Inquadra e scarica', thanksText: 'Grazie!',
  // Schermata iniziale: vuoto = come il resto della grafica
  homeTitle: '', homeTitleOn: true, homeFont: '', homeTitleSize: 100, homeBg: '', homeInk: '', homeBtn: '', homeBtnInk: '', homeBtnSize: 100, homeShape: 'morbidi',
  homeDecor: '', homeImage: '', homeShade: 62, homePos: 'basso', homeLogo: '', homeNames: {}, galleryText: '',
  logo: '', background: '', overlayL: '', overlayP: '',
  chroma: false, keyMode: 'auto', keyAuto: true, bdGuest: true, bdFixed: 'bosco', bdOff: [...SCENES], keyColor: '#2fae4a', keyTol: 32, keySoft: 14, backdrops: [],
  printOn: true, printer: '', paper: '10x15', printV: 2, autoPrint: false, maxCopies: 3, zoom: 100,
  repo: 'NookLabsDS/NookBoot', autoStart: true,
  shareOn: true, sharePort: 8095, shareIp: '', wifiName: '', wifiPass: '',
};

let win, cfg, blocker;
const base = () => process.env.NOOKBOOTH_DIR || path.join(app.getPath('documents'), 'NookBooth');
const cfgFile = () => path.join(base(), 'impostazioni.json');
const assets = () => path.join(base(), 'Grafica');
const safe = (s) => (String(s).normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().replace(/\.+$/, '').slice(0, 60) || 'Evento');
const eventDir = () => path.join(base(), 'Eventi', safe(cfg.eventName));
const dbFile = () => path.join(eventDir(), 'scatti.json');

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 1));
  fs.renameSync(file + '.tmp', file);
}
function readJson(file, def) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return def; } }
function loadCfg() {
  const c = readJson(cfgFile(), {});
  cfg = { ...DEFAULTS, ...c, modes: { ...DEFAULTS.modes, ...(c.modes || {}) } };
  // Dalla 1.3.0 la decorazione si sceglie per nome e le foto si consegnano con il QR
  if (!c.look) {
    cfg.look = 1; cfg.shareOn = true;
    if (!c.reviewSeconds || c.reviewSeconds === 40) cfg.reviewSeconds = 60;
    if (typeof c.decor === 'boolean') cfg.decor = !c.decor ? 'nessuna' : { natale: 'ghirlanda', festa: 'coriandoli' }[c.theme] || 'fiocchi';
    if (c.theme && c.theme !== 'natale') cfg.border = 0;
  }
  if (cfg.look < 2) { cfg.look = 2; cfg.printOn = true; } // dalla 1.5.2 la stampa torna, insieme al QR
  // Filtri nuovi: si aggiungono anche a chi aveva già scelto gli effetti (1.11.0, 1.12.0, 1.13.0 e 1.14.0)
  for (const [step, news] of [[3, FILTERS], [4, FILTERS2], [5, FILTERS3], [6, FILTERS4]]) if (cfg.look < step) {
    cfg.look = step; const add = (l) => (Array.isArray(l) ? [...l, ...news.filter((k) => !l.includes(k))] : l);
    cfg.fxList = add(cfg.fxList); cfg.occasions = (cfg.occasions || []).map((o) => (o.look?.fxList ? { ...o, look: { ...o.look, fxList: add(o.look.fxList) } } : o));
  }
  if (cfg.look < 7) { // 1.15.0: i nuovi sfondi non compaiono da soli in una festa che non è la loro
    cfg.look = 7; const hide = (o) => ({ ...o, bdOff: [...new Set([...(o.bdOff || []), ...SCENES.filter((x) => !x.endsWith('/' + o.theme))])] });
    cfg.bdOff = hide(cfg).bdOff; cfg.occasions = (cfg.occasions || []).map((o) => (o.look ? { ...o, look: hide(o.look) } : o));
  }
  if (cfg.look < 8) { // 1.16.0: il Natale con la ghirlanda disegnata passa alla cornice fotografica; i modelli con un aspetto proprio non cambiano
    cfg.look = 8; const photo = (o) => { if (o.theme !== 'natale' || o.decor !== 'ghirlanda' || o.background) return o; return { ...o, background: 'stock:sfondi/velluto', decor: 'nessuna', custom: (o.custom || []).map((m) => (m.style && (m.style.theme || m.style.decor) && m.style.background === undefined ? { ...m, style: { ...m.style, background: '' } } : m)) }; };
    const p = photo(cfg); cfg.background = p.background; cfg.decor = p.decor; cfg.custom = p.custom; cfg.occasions = (cfg.occasions || []).map((o) => (o.look ? { ...o, look: photo({ theme: 'natale', decor: 'ghirlanda', ...o.look }) } : o));
  }
  if (cfg.look < 9) { cfg.look = 9; cfg.keyMode = 'auto'; } // 1.17.5: telo o niente telo lo capisce il programma
  if (!c.printV) cfg.paper = '10x15'; // dalla 1.2.3 la carta giusta si trova da sola
}

let db = [];
const share = new ShareServer(() => cfg);
function loadDb() {
  db = readJson(dbFile(), []);
  for (const s of db) share.restore(s.token, s.files.map((f) => path.join(eventDir(), f)));
}

const send = (ch, d) => { if (win && !win.isDestroyed()) win.webContents.send(ch, d); };
const cam = new DccCamera({ onFrame: (b) => send('frame', b), onStatus: (s) => send('cam-status', s), open: (f) => shell.openPath(f) });

const inside = (dir, f) => { const r = path.relative(dir, f); return r && !r.startsWith('..') && !path.isAbsolute(r); };

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 980, minHeight: 640, backgroundColor: '#0b1730', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'ui', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false },
  });
  win.removeMenu();
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.webContents.on('did-finish-load', () => win.webContents.setVisualZoomLevelLimits(1, 1)); // niente zoom con due dita
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadURL('booth://app/index.html');
}

app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
app.on('before-quit', () => { if (cam.live) cam.stopLive(); });

app.whenReady().then(async () => {
  loadCfg();
  loadDb();
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(perm === 'media'));
  protocol.handle('booth', (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname).slice(1);
    const root = { app: path.join(__dirname, 'ui'), event: eventDir(), asset: assets() }[u.host];
    const file = root && path.join(root, rel);
    if (!file || !inside(root, file)) return new Response('', { status: 404 });
    return net.fetch(pathToFileURL(file).toString(), { headers: req.headers }).catch(() => new Response('', { status: 404 }));
  });
  createWindow();
  if (cfg.shareOn) await share.start(cfg.sharePort);
});

// ---------- impostazioni ----------
const handle = (ch, fn) => ipcMain.handle(ch, (e, ...a) => fn(...a));

const info = () => ({ gpu: { mode: gpu.mode || 'auto' }, version: updater.VERSION, portable: updater.portable(), cfg, defaults: DEFAULTS, base: base(), eventDir: eventDir(), count: db.length, prints: db.reduce((n, s) => n + (s.prints || 0), 0), addresses: addresses(), shareError: share.error });
handle('info', info);
handle('gpu', (mode) => { gpu.mode = mode; delete gpu.prudente; saveGpu(); setTimeout(() => { app.relaunch(); app.quit(); }, 700); });
handle('save-cfg', async (patch) => {
  const before = { ...cfg };
  cfg = { ...cfg, ...patch };
  writeJson(cfgFile(), cfg);
  if (safe(before.eventName) !== safe(cfg.eventName)) loadDb();
  if (before.shareOn !== cfg.shareOn || before.sharePort !== cfg.sharePort) {
    if (cfg.shareOn) await share.start(cfg.sharePort); else await share.stop();
  }
  return info();
});
handle('printers', async () => (await win.webContents.getPrintersAsync()).map((p) => ({ name: p.name, label: p.displayName || p.name })));
handle('pick-image', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Scegli un\'immagine', filters: [{ name: 'Immagini', extensions: ['png', 'jpg', 'jpeg', 'webp'] }], properties: ['openFile'] });
  if (r.canceled) return '';
  fs.mkdirSync(assets(), { recursive: true });
  const src = r.filePaths[0];
  const name = `${Date.now()}-${safe(path.basename(src)).replace(/[#%?]/g, '_')}`;
  fs.copyFileSync(src, path.join(assets(), name));
  return name;
});
handle('pick-audio', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Scegli la musica', filters: [{ name: 'Musica', extensions: ['mp3', 'm4a', 'wav', 'ogg', 'flac'] }], properties: ['openFile', 'multiSelections'] });
  if (r.canceled) return [];
  const out = path.join(assets(), 'Musica'); fs.mkdirSync(out, { recursive: true });
  return r.filePaths.map((src) => { const name = safe(path.basename(src)).replace(/[#%?]/g, '_'); if (path.resolve(src) !== path.resolve(out, name)) fs.copyFileSync(src, path.join(out, name)); return name; });
});
handle('pick-exe', async () => {
  const r = await dialog.showOpenDialog(win, { title: 'Trova CameraControl.exe', filters: [{ name: 'digiCamControl', extensions: ['exe'] }], properties: ['openFile'] });
  return r.canceled ? '' : r.filePaths[0];
});
handle('open-folder', () => { fs.mkdirSync(eventDir(), { recursive: true }); return shell.openPath(eventDir()); });
handle('open-site', () => shell.openExternal('https://digicamcontrol.com/download'));
handle('quit', () => app.quit());

handle('kiosk', (on) => {
  win.setKiosk(on);
  win.setAlwaysOnTop(on, 'screen-saver');
  if (on) { win.focus(); if (!blocker) blocker = powerSaveBlocker.start('prevent-display-sleep'); }
  else if (blocker) { powerSaveBlocker.stop(blocker); blocker = null; }
});

// ---------- aggiornamenti ----------
let found = null;
handle('update-ready', () => { updater.confirm(); updater.desktopIcon(); updater.autoStart(cfg.autoStart); });
handle('auto-start', (on) => { cfg.autoStart = !!on; writeJson(cfgFile(), cfg); return updater.autoStart(cfg.autoStart); });
handle('desktop-icon', () => updater.desktopIcon(true));
handle('update-check', async () => { found = null; const r = await updater.check(cfg.repo); if (r.version) found = r; return r; });
handle('update-install', async () => {
  if (!found || found.full) return { ok: false, error: 'Nessun aggiornamento da installare' };
  try {
    if (found.setup) {
      await updater.installSetup(cfg.repo, found, (p) => send('update-progress', p));
      setTimeout(() => app.quit(), 1500); // se resta aperto lo chiude l'installazione
      return { ok: true, setup: true };
    }
    await updater.install(cfg.repo, found, (p) => send('update-progress', p));
    setTimeout(() => { app.relaunch(); app.quit(); }, 800);
    return { ok: true };
  } catch (e) { return { ok: false, error: e.message }; }
});
handle('open-release', () => shell.openExternal(`https://github.com/${cfg.repo}/releases/latest`));

// ---------- reflex ----------
handle('cam-start', async () => {
  const ok = await cam.start({ port: cfg.dccPort, exe: cfg.dccExe, method: cfg.dccMethod, folder: path.join(eventDir(), 'Originali') });
  win.focus();
  return ok;
});
handle('cam-stop', () => cam.stop());
handle('cam-release', () => cam.release());
handle('cam-capture', async () => {
  try {
    const f = await cam.capture({ noAf: cfg.noAf });
    if (win.isKiosk()) win.moveTop();
    return { ok: true, data: f.data };
  } catch (e) { return { ok: false, error: e.message }; }
});

// ---------- salvataggio, condivisione, stampa ----------
const FOLDERS = { photo: 'Foto', gif: 'GIF', boomerang: 'GIF', video: 'Video', film: 'Riepilogo' };
handle('save-session', async ({ id, type, files }) => {
  if (!FOLDERS[type]) throw new Error('tipo non valido');
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const old = id && db.find((s) => s.id === id);
  const stamp = old ? old.id : `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  const dir = path.join(eventDir(), FOLDERS[type]);
  fs.mkdirSync(dir, { recursive: true });
  const rel = files.map((f, i) => {
    if (!/^(jpg|gif|mp4|webm)$/.test(f.ext)) throw new Error('formato non valido');
    const name = `${stamp}${i ? '-' + i : ''}.${f.ext}`;
    fs.writeFileSync(path.join(dir, name), Buffer.from(f.data));
    return `${FOLDERS[type]}/${name}`;
  });
  let s = old;
  if (s) s.files = rel;
  else {
    s = { id: stamp, type, files: rel, token: share.add([]), prints: 0, at: d.toISOString() };
    db.push(s);
  }
  share.restore(s.token, rel.map((f) => path.join(eventDir(), f)));
  writeJson(dbFile(), db);
  return s;
});
handle('sessions', () => db.slice().reverse());
handle('delete-session', async (id) => {
  const s = db.find((x) => x.id === id);
  if (!s) return;
  for (const f of s.files) await shell.trashItem(path.join(eventDir(), f)).catch(() => {});
  share.items.delete(s.token);
  db = db.filter((x) => x !== s);
  writeJson(dbFile(), db);
});

const wifiEsc = (s) => s.replace(/([\\;,:"])/g, '\\$1');
handle('qr', async (token) => {
  if (!cfg.shareOn) return null;
  if (share.error) return { error: share.error };
  const ips = addresses();
  const ip = (ips.find((a) => a.address === cfg.shareIp) || ips[0] || {}).address;
  if (!ip) return { error: 'Il PC non è collegato a nessuna rete' };
  const opt = { margin: 2, width: 560, errorCorrectionLevel: 'M' };
  const url = `http://${ip}:${share.port}/s/${token}`;
  const out = { url, img: await QRCode.toDataURL(url, opt) };
  if (cfg.wifiName) out.wifi = await QRCode.toDataURL(`WIFI:T:${cfg.wifiPass ? 'WPA' : 'nopass'};S:${wifiEsc(cfg.wifiName)};P:${wifiEsc(cfg.wifiPass)};;`, opt);
  return out;
});

async function printWindow(data) {
  const tmp = path.join(app.getPath('temp'), `nookbooth-${Date.now()}`);
  fs.mkdirSync(tmp, { recursive: true });
  fs.writeFileSync(path.join(tmp, 'p.jpg'), Buffer.from(data));
  const page = cfg.paper === '10x15' ? '@page{size:4in 6in;margin:0}' : '@page{margin:0}';
  fs.writeFileSync(path.join(tmp, 'p.html'), `<!doctype html><style>${page}html,body{margin:0;height:100%;overflow:hidden}img{display:block;width:100vw;height:100vh;object-fit:contain;transform:scale(${Math.max(100, +cfg.zoom || 100) / 100})}</style><img src="p.jpg">`);
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  await w.loadFile(path.join(tmp, 'p.html'));
  return { w, done: () => { w.destroy(); fs.rmSync(tmp, { recursive: true, force: true }); } };
}
const win32 = process.platform === 'win32';
handle('papers', () => (win32 ? papers({ printer: cfg.printer, paper: cfg.paper }) : { ok: false }));
// Finestra di Windows con le preferenze del driver
handle('print-prefs', async () => {
  const name = cfg.printer || (win32 && (await papers({})).printer);
  if (!name) return false;
  execFile('rundll32.exe', ['printui.dll,PrintUIEntry', '/e', '/n', name]);
  return true;
});
handle('print-clear', async () => {
  const name = cfg.printer || (win32 && (await papers({})).printer);
  if (!name) return false;
  return new Promise((res) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', 'Get-PrintJob -PrinterName $env:NB_PRINTER | Remove-PrintJob'],
    { windowsHide: true, timeout: 20000, env: { ...process.env, NB_PRINTER: name } }, (e) => res(!e)));
});
handle('print', async ({ id, data, copies, test }) => {
  if (win32) {
    const n = Math.max(1, Math.min(20, copies | 0));
    const file = path.join(app.getPath('temp'), `nookbooth-${Date.now()}.jpg`);
    try {
      fs.writeFileSync(file, Buffer.from(data));
      const r = await printWindows(file, { printer: cfg.printer, copies: n, paper: cfg.paper, zoom: Math.max(100, +cfg.zoom || 100), clear: !!test });
      const s = db.find((x) => x.id === id);
      if (r.ok && s) { s.prints = (s.prints || 0) + n; writeJson(dbFile(), db); }
      return r;
    } catch (e) { return { ok: false, error: e.message }; } finally { fs.rmSync(file, { force: true }); }
  }
  const { w, done } = await printWindow(data);
  const opt = { silent: true, printBackground: true, margins: { marginType: 'none' }, copies: Math.max(1, Math.min(20, copies | 0)) };
  if (cfg.printer) opt.deviceName = cfg.printer;
  if (cfg.paper === '10x15') opt.pageSize = { width: 101600, height: 152400 };
  try {
    const list = await w.webContents.getPrintersAsync();
    if (!list.length) return { ok: false, error: 'Nessuna stampante installata su questo PC' };
    if (cfg.printer && !list.some((p) => p.name === cfg.printer)) return { ok: false, error: `Stampante "${cfg.printer}" non trovata` };
    const r = await new Promise((res) => w.webContents.print(opt, (ok, why) => res({ ok, error: why })));
    const s = db.find((x) => x.id === id);
    if (r.ok && s) { s.prints = (s.prints || 0) + opt.copies; writeJson(dbFile(), db); }
    return r;
  } catch (e) { return { ok: false, error: e.message }; } finally { done(); }
});
if (process.env.NOOKBOOTH_TEST) {
  handle('print-pdf', async (data) => {
    const { w, done } = await printWindow(data);
    const b = await w.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true });
    done();
    return b;
  });
}
