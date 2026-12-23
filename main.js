// Avvio: carica la versione più recente tra quella installata e quella scaricata da GitHub.
// Se un aggiornamento non parte, si torna da soli alla versione installata.
const { app } = require('electron');
const path = require('path');
const { newer, readState, writeState, dir } = require('./lib/update-state');

if (process.env.NOOKBOOTH_TEST && process.env.NOOKBOOTH_USERDATA) app.setPath('userData', process.env.NOOKBOOTH_USERDATA);

if (!app.requestSingleInstanceLock()) app.quit();
else {
  const fs = require('original-fs');
  const base = require('./package.json').version;
  const s = readState();
  const file = s.version && path.join(dir(), `${s.version}.asar`);
  let started = false;
  if (file && newer(s.version, base) && fs.existsSync(file)) {
    if ((s.tries || 0) < 2) {
      writeState({ ...s, tries: (s.tries || 0) + 1 }); // azzerato da core.js quando la finestra è pronta
      try { require(path.join(file, 'core.js')); started = true; } catch (e) {
        console.error(e);
        writeState({ bad: s.version });
        app.relaunch(); app.exit(0); started = true;
      }
    } else writeState({ bad: s.version });
  }
  if (!started) require('./core.js');
}
