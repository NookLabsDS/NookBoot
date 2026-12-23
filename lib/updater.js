// Aggiornamenti dalle "release" di GitHub: update.json dice la versione, app.asar è il programma.
const { net } = require('electron');
const fs = require('original-fs');
const path = require('path');
const crypto = require('crypto');
const { dir, valid, newer, readState, writeState } = require('./update-state');

const VERSION = require('../package.json').version;
const ENGINE = process.versions.electron.split('.')[0];
const MAX = 80 * 1024 * 1024;

const validRepo = (r) => /^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}$/.test(r || '');
const root = (repo) => (process.env.NOOKBOOTH_TEST && process.env.NOOKBOOTH_UPDATE_URL) || `https://github.com/${repo}/releases`;

async function check(repo) {
  if (!validRepo(repo)) return { error: 'Indirizzo GitHub non valido: scrivilo come nome/progetto' };
  let r;
  try { r = await net.fetch(`${root(repo)}/latest/download/update.json`, { cache: 'no-store', signal: AbortSignal.timeout(15000) }); } catch { return { error: 'Non riesco a raggiungere GitHub: controlla internet' }; }
  if (r.status === 404) return { error: 'Nessun aggiornamento pubblicato su ' + repo };
  if (!r.ok) return { error: 'GitHub ha risposto con errore ' + r.status };
  let m;
  try { m = await r.json(); } catch { return { error: 'Aggiornamento non leggibile' }; }
  if (!valid(m.version) || !/^[0-9a-f]{64}$/.test(m.sha256 || '')) return { error: 'Aggiornamento non valido' };
  if (!newer(m.version, VERSION)) return { current: true };
  const full = String(m.electron) !== ENGINE;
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

// La finestra si è aperta: l'aggiornamento è buono, si tolgono i vecchi.
function confirm() {
  const s = readState();
  if (s.version === VERSION && s.tries) writeState({ version: s.version, tries: 0 });
  try {
    for (const f of fs.readdirSync(dir())) if (/\.asar(\.tmp)?$/.test(f) && f !== `${s.version}.asar`) fs.rmSync(path.join(dir(), f), { force: true });
  } catch { /* nessun aggiornamento scaricato */ }
}
module.exports = { check, install, confirm, VERSION };
