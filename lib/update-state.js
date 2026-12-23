const { app } = require('electron');
const fs = require('original-fs');
const path = require('path');

const dir = () => path.join(app.getPath('userData'), 'aggiornamenti');
const file = () => path.join(dir(), 'stato.json');
const valid = (v) => /^\d+\.\d+\.\d+$/.test(v || '');
function newer(a, b) {
  if (!valid(a) || !valid(b)) return false;
  const x = a.split('.').map(Number), y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}
function readState() { try { const s = JSON.parse(fs.readFileSync(file(), 'utf8')); return valid(s.version) || valid(s.bad) ? s : {}; } catch { return {}; } }
function writeState(s) {
  fs.mkdirSync(dir(), { recursive: true });
  fs.writeFileSync(file() + '.tmp', JSON.stringify(s));
  fs.renameSync(file() + '.tmp', file());
}
module.exports = { dir, valid, newer, readState, writeState };
