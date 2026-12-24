// Aggiornamenti dalle "release" di GitHub: update.json dice la versione, app.asar è il programma.
const { net, app, shell } = require('electron');
const { spawn } = require('child_process');
const fs = require('original-fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { dir, valid, newer, readState, writeState } = require('./update-state');

const VERSION = require('../package.json').version;
const ENGINE = process.versions.electron.split('.')[0];
const MAX = 250 * 1024 * 1024;

// Avviato da una cartella qualsiasi (lo zip di prima) invece che installato: si propone l'installazione
const TEST = process.env.NOOKBOOTH_TEST;
const HOME = path.join(process.env.LOCALAPPDATA || '', 'Programs', 'NookBooth').toLowerCase();
const portable = () => (TEST ? !!process.env.NOOKBOOTH_PORTABLE : process.platform === 'win32' && app.isPackaged && path.dirname(process.execPath).toLowerCase() !== HOME);

// Installato: se l'icona sul desktop manca la rimette, una volta sola (chi la toglie apposta non se la ritrova)
function desktopIcon(force) {
  if (process.platform !== 'win32' || !app.isPackaged || portable()) return false;
  const mark = path.join(app.getPath('userData'), 'icona.txt'), link = path.join(app.getPath('desktop'), 'NookBooth.lnk');
  try {
    if (!force && fs.existsSync(mark)) return true;
    const ok = fs.existsSync(link) || shell.writeShortcutLink(link, { target: process.execPath, cwd: path.dirname(process.execPath), description: 'NookBooth' });
    if (ok) fs.writeFileSync(mark, '1');
    return ok;
  } catch { return false; }
}

// Apertura insieme a Windows: lo stesso collegamento in Esecuzione automatica che crea l'installazione (e che la disinstallazione toglie)
function autoStart(on) {
  if (TEST ? !process.env.NOOKBOOTH_STARTUP : process.platform !== 'win32' || !app.isPackaged || portable()) return false;
  const link = path.join(TEST ? process.env.NOOKBOOTH_STARTUP : path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup'), 'NookBooth.lnk');
  try {
    if (!on) { fs.rmSync(link, { force: true }); return true; }
    if (fs.existsSync(link)) return true;
    if (TEST) { fs.writeFileSync(link, process.execPath); return true; }
    return shell.writeShortcutLink(link, { target: process.execPath, cwd: path.dirname(process.execPath), description: 'NookBooth' });
  } catch { return false; }
}

const validRepo = (r) => /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(r || '');
const root = (repo) => (process.env.NOOKBOOTH_TEST && process.env.NOOKBOOTH_UPDATE_URL) || `https://github.com/${repo}/releases`;

// Appena esce una versione, "latest" può indicare ancora la precedente per qualche minuto: si chiede anche all'elenco di GitHub
async function newest(repo) {
  const api = TEST ? process.env.NOOKBOOTH_API_URL : `https://api.github.com/repos/${repo}/releases?per_page=5`;
  if (!api) return '';
  try {
    const r = await net.fetch(api, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const l = r.ok ? await r.json() : [];
    return l.filter((x) => !x.draft && !x.prerelease && x.assets?.some((a) => a.name === 'update.json')).map((x) => String(x.tag_name).slice(1)).filter(valid).reduce((a, b) => (!a || newer(b, a) ? b : a), '');
  } catch { return ''; }
}

async function check(repo) {
  if (!validRepo(repo)) return { error: 'Indirizzo GitHub non valido: scrivilo come nome/progetto' };
  let r;
  try { r = await net.fetch(`${root(repo)}/latest/download/update.json`, { cache: 'no-store', signal: AbortSignal.timeout(15000) }); } catch { return { error: 'Non riesco a raggiungere GitHub: controlla internet' }; }
  if (r.status === 404) return { error: 'Nessun aggiornamento pubblicato su ' + repo };
  if (!r.ok) return { error: 'GitHub ha risposto con errore ' + r.status };
  let m;
  try { m = await r.json(); } catch { return { error: 'Aggiornamento non leggibile' }; }
  const last = await newest(repo);
  if (newer(last, m.version)) {
    try {
      const q = await net.fetch(`${root(repo)}/download/v${last}/update.json`, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      if (q.ok) m = await q.json();
    } catch { /* resta quella già trovata */ }
  }
  if (!valid(m.version) || !/^[0-9a-f]{64}$/.test(m.sha256 || '')) return { error: 'Aggiornamento non valido' };
  const fresh = newer(m.version, VERSION), full = String(m.electron) !== ENGINE;
  const setup = /^[0-9a-f]{64}$/.test(m.setup || '') && (full || portable()) ? m.setup : '';
  if (!fresh && !(setup && m.version === VERSION)) return { current: true };
  if (setup) return { version: m.version, setup, same: !fresh };
  return { version: m.version, sha256: m.sha256, full, bad: readState().bad === m.version };
}

async function install(repo, m, onProgress) {
  const r = await net.fetch(`${root(repo)}/download/v${m.version}/app.asar`, { cache: 'no-store' });
  if (!r.ok) throw new Error('Scaricamento non riuscito: errore ' + r.status);
  const total = +r.headers.get('content-length') || 0;
  const parts = [];
  let got = 0;
  for await (const c of r.body) {
    parts.push(Buffer.from(c)); got += c.length;
    if (got > MAX) throw new Error('File troppo grande');
    if (total) onProgress(Math.min(100, Math.round((got / total) * 100)));
  }
  const data = Buffer.concat(parts);
  if (crypto.createHash('sha256').update(data).digest('hex') !== m.sha256) throw new Error('Il file scaricato è incompleto o alterato, riprova');
  fs.mkdirSync(dir(), { recursive: true });
  const f = path.join(dir(), `${m.version}.asar`);
  fs.writeFileSync(f + '.tmp', data);
  fs.renameSync(f + '.tmp', f);
  writeState({ version: m.version, tries: 0 });
}

// Scarica da GitHub il programma di installazione, lo controlla e lo avvia: chiude NookBooth, installa e lo riapre.
async function installSetup(repo, m, onProgress) {
  const r = await net.fetch(`${root(repo)}/download/v${m.version}/NookBooth-Installa.exe`, { cache: 'no-store' });
  if (!r.ok) throw new Error('Scaricamento non riuscito: errore ' + r.status);
  const total = +r.headers.get('content-length') || 0, hash = crypto.createHash('sha256');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'nookbooth-')), f = path.join(folder, 'NookBooth-Installa.exe');
  const out = fs.openSync(f, 'w', 0o755);
  let got = 0;
  try {
    for await (const c of r.body) {
      const b = Buffer.from(c); fs.writeSync(out, b); hash.update(b); got += b.length;
      if (got > 600 * 1024 * 1024) throw new Error('File troppo grande');
      if (total) onProgress(Math.min(100, Math.round((got / total) * 100)));
    }
    fs.closeSync(out);
    if (hash.digest('hex') !== m.setup) throw new Error('Il file scaricato è incompleto o alterato, riprova');
    await new Promise((ok, no) => {
      // NOOKBOOTH_BACK: che cosa riaprire se l'installazione non riesce
      const p = spawn(f, ['/S'], { cwd: folder, detached: true, stdio: 'ignore', env: { ...process.env, NOOKBOOTH_BACK: process.execPath } });
      p.once('error', (e) => no(new Error('Installazione non avviata: ' + e.message))); p.once('spawn', () => { p.unref(); ok(); });
    });
  } catch (e) { try { fs.closeSync(out); } catch { /* già chiuso */ } fs.rmSync(folder, { recursive: true, force: true }); throw e; }
}

// La finestra si è aperta: l'aggiornamento è buono, si tolgono i vecchi.
function confirm() {
  const s = readState();
  if (s.version === VERSION && s.tries) writeState({ version: s.version, tries: 0 });
  try {
    for (const f of fs.readdirSync(dir())) if (/\.asar(\.tmp)?$/.test(f) && f !== `${s.version}.asar`) fs.rmSync(path.join(dir(), f), { force: true });
  } catch { /* nessun aggiornamento scaricato */ }
}
module.exports = { portable, desktopIcon, autoStart, check, install, installSetup, confirm, VERSION };
