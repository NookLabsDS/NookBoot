// Controllo della reflex tramite il server web locale di digiCamControl.
const net = require('net');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, execFile } = require('child_process');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const EXE_PATHS = [
  'C:\\Program Files (x86)\\digiCamControl\\CameraControl.exe',
  'C:\\Program Files\\digiCamControl\\CameraControl.exe',
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'digiCamControl', 'CameraControl.exe'),
];

function unchunk(b) {
  const parts = [];
  let i = 0;
  for (;;) {
    const e = b.indexOf('\r\n', i);
    const n = e < 0 ? NaN : parseInt(b.toString('latin1', i, e), 16);
    if (n === 0) return { body: Buffer.concat(parts), end: true };
    if (!(n > 0) || b.length < e + 2 + n) return { body: Buffer.concat(parts), end: false };
    parts.push(b.subarray(e + 2, e + 2 + n));
    i = e + 4 + n;
  }
}

// Programmi che si prendono la reflex e la nascondono a digiCamControl
const RIVALS = 'dslr|lumabooth|eos ?utility|eos ?webcam|sparkbooth|darkroom ?booth';
function powershell(script) {
  if (process.platform !== 'win32') return Promise.resolve(process.env.NOOKBOOTH_TEST ? process.env.NOOKBOOTH_USB || '' : '');
  return new Promise((res) => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')],
    { timeout: 15000, windowsHide: true }, (e, out) => res(e ? '' : out)));
}
// Cosa vede Windows: macchine sul cavo USB e programmi che possono tenerle occupate
async function diagnose() {
  const out = await powershell(`$ProgressPreference='SilentlyContinue'; [Console]::OutputEncoding=[Text.Encoding]::UTF8
Get-PnpDevice -PresentOnly -ErrorAction Stop | Where-Object { $_.InstanceId -match '^USB\\\\VID_04(A9|B0)' } | ForEach-Object { 'D|' + $_.Class + '|' + $_.FriendlyName }
Get-Process | Where-Object { $_.Name -match '${RIVALS}' } | ForEach-Object { 'P|' + $_.Name }
'FINE'`);
  if (!/FINE/.test(out)) return null;
  const rows = out.split(/\r?\n/).map((l) => l.trim().split('|'));
  const cams = rows.filter((r) => r[0] === 'D' && (/^(WPD|Image|Camera)$/i.test(r[1]) || /EOS|Nikon|Camera/i.test(r[2]))).map((r) => r[2] || 'la macchina');
  return { cam: cams[0], rivals: [...new Set(rows.filter((r) => r[0] === 'P').map((r) => r[1]))] };
}

class DccCamera {
  constructor({ onFrame, onStatus, open }) {
    this.open = open; // apre un programma come farebbe un doppio tocco sull'icona; restituisce l'errore, se c'è
    this.onFrame = onFrame;
    this.onStatus = onStatus;
    this.port = 5513;
    this.live = false;
    this.capturing = false;
    this.loopId = 0;
    this.method = 'auto';
    this.autoMethod = null; // metodo che ha funzionato l'ultima volta
    this.lastFrame = null;
    this.downSince = 0;
    this.lastRetry = 0;
    this.status = '';
  }

  setStatus(state, text) {
    const key = state + text;
    if (key === this.status) return;
    this.status = key;
    this.onStatus({ state, text });
  }

  // Lettura HTTP fatta a mano: digiCamControl manda intestazioni irregolari (Content-Length ripetuto) che il lettore di Node rifiuta.
  request(p, timeout = 4000) {
    return new Promise((resolve, reject) => {
      const sock = net.connect({ host: '127.0.0.1', port: this.port });
      let buf = Buffer.alloc(0), head = null, idle, over = false;
      const timer = setTimeout(() => fail(new Error('timeout')), timeout);
      const close = () => { over = true; clearTimeout(timer); clearTimeout(idle); sock.destroy(); };
      const fail = (e) => { if (!over) { close(); reject(e); } };
      const done = (body) => { if (!over) { close(); resolve({ code: head.code, body }); } };
      const finish = () => {
        if (!head) return fail(new Error('risposta vuota'));
        done(head.chunked ? unchunk(buf).body : buf);
      };
      sock.on('connect', () => sock.write(`GET ${p} HTTP/1.1\r\nHost: 127.0.0.1:${this.port}\r\nAccept: */*\r\nConnection: close\r\n\r\n`));
      sock.on('data', (d) => {
        buf = Buffer.concat([buf, d]);
        if (!head) {
          const i = buf.indexOf('\r\n\r\n');
          if (i < 0) return;
          const text = buf.toString('latin1', 0, i);
          const m = /^HTTP\/\d\.\d (\d{3})/.exec(text);
          if (!m) return fail(new Error('risposta non riconosciuta'));
          const sizes = [...text.matchAll(/^content-length:([\d ,]+)\r?$/gim)].flatMap((x) => x[1].split(',')).map((x) => parseInt(x, 10)).filter((x) => x >= 0);
          head = { code: +m[1], chunked: /^transfer-encoding:.*chunked/im.test(text), size: sizes.length ? Math.max(...sizes) : null, sure: new Set(sizes).size === 1 };
          buf = buf.subarray(i + 4);
        }
        if (head.chunked) { if (unchunk(buf).end) finish(); return; }
        if (head.size !== null && buf.length >= head.size) return done(buf.subarray(0, head.size));
        // Lunghezza assente o contraddittoria: si chiude quando non arriva più nulla
        if (!head.sure) { clearTimeout(idle); idle = setTimeout(finish, 400); }
      });
      sock.on('end', finish);
      sock.on('close', finish);
      sock.on('error', (e) => (head && buf.length ? finish() : fail(e)));
    });
  }

  cmd(name, timeout) { return this.request('/?CMD=' + encodeURIComponent(name), timeout); }
  async slc(verb, p1 = '', p2 = '', timeout = 4000) {
    const r = await this.request(`/?slc=${verb}&param1=${encodeURIComponent(p1)}&param2=${encodeURIComponent(p2)}`, timeout);
    return r.body.toString('utf8').trim();
  }

  async reachable() {
    try { await this.request('/session.json', 1500); return true; } catch { return false; }
  }

  findExe(custom) {
    return [custom, ...EXE_PATHS].filter(Boolean).find((p) => fs.existsSync(p)) || null;
  }

  async answers(seconds) {
    for (let i = 0; i < seconds; i++) { await sleep(1000); if (await this.reachable()) return true; }
    return false;
  }
  // true, false oppure null se non si riesce a sapere
  async running() {
    const out = await powershell(`'N' + @(Get-Process CameraControl -ErrorAction SilentlyContinue).Count`);
    const m = /N(\d+)/.exec(out);
    return m ? +m[1] > 0 : null;
  }
  kill() { return powershell('Get-Process CameraControl -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue'); }
  // Prima come programma figlio; se Windows lo rifiuta (per esempio perché chiede l'amministratore) come dall'icona, così compare la richiesta di conferma
  async launch(exe) {
    const env = { ...process.env };
    for (const k of Object.keys(env)) if (/^(__COMPAT_LAYER|NOOKBOOTH_BACK|ELECTRON_.*|NODE_OPTIONS)$/i.test(k)) delete env[k]; // restano dall'installazione
    const error = await new Promise((res) => {
      try {
        const child = spawn(exe, [], { detached: true, stdio: 'ignore', cwd: path.dirname(exe), env });
        child.once('error', res);
        child.once('spawn', () => { child.unref(); res(null); });
      } catch (e) { res(e); }
    });
    if (!error) return '';
    return this.open ? this.open(exe) : error.message;
  }

  // Avvia digiCamControl se serve e aspetta che risponda.
  async connect({ port, folder, exe, method }, quiet = false) {
    this.port = port || 5513;
    if (!quiet) this.status = '';
    this.autoMethod = null;
    this.method = method || 'auto';
    this.folder = folder;
    this.opts = { port, folder, exe, method };
    fs.mkdirSync(folder, { recursive: true });
    let fresh = false;
    if (!(await this.reachable())) {
      if (quiet) return false;
      fresh = true;
      const found = this.findExe(exe);
      if (!found) {
        this.setStatus('error', 'digiCamControl non è installato su questo PC');
        return false;
      }
      this.setStatus('wait', 'Avvio digiCamControl…');
      let ok = false;
      // Una copia rimasta aperta ma bloccata impedisce alla nuova di partire: le si dà tempo, poi la si chiude
      if (await this.running()) {
        ok = await this.answers(10);
        if (!ok) { await this.kill(); await sleep(1500); }
      }
      if (!ok) {
        const why = await this.launch(found);
        if (why) { this.setStatus('error', `Windows non apre digiCamControl: ${why}`); return false; }
        ok = await this.answers(40);
      }
      if (!ok) {
        this.setStatus('error', await this.running() === false ? 'digiCamControl si apre e si richiude subito: aprilo dalla sua icona per leggere l\'errore'
          : 'digiCamControl è aperto ma non risponde: attiva il server web nelle sue impostazioni e riavvialo');
        return false;
      }
    }
    try {
      // Appena aperto, digiCamControl ci mette qualche secondo a trovare la macchina
      let found = await this.findCamera();
      if (fresh) await this.cmd('All_Minimize').catch(() => {});
      for (let i = fresh ? 12 : quiet ? 0 : 3; i > 0 && found === 'no'; i--) { this.setStatus('wait', 'Cerco la macchina…'); await sleep(1000); found = await this.findCamera(); }
      if (found === 'web') {
        this.setStatus('error', 'digiCamControl non accetta comandi: in File, Settings, Webserver attiva "Allow interaction via webserver", poi chiudilo e riaprilo');
        return false;
      }
      if (found === 'no') {
        const d = await diagnose();
        this.setStatus('error', !d ? 'digiCamControl non vede la macchina: controlla cavo USB, accensione e batteria'
          : !d.cam ? 'Il PC non vede nessuna macchina sul cavo USB: controlla che sia accesa e carica, poi prova un altro cavo o un\'altra porta USB'
            : d.rivals.length ? `${d.cam} è collegata, ma può tenerla occupata ${d.rivals.join(', ')}: tocca "Libera la macchina" nella scheda Fotocamera`
              : `${d.cam} è collegata al PC, ma digiCamControl non la vede: tocca "Libera la macchina" nella scheda Fotocamera`);
        return false;
      }
      await this.slc('set', 'session.folder', folder);
      await this.slc('set', 'transfer', 'Save_to_PC_only').catch(() => {});
    } catch (e) {
      this.setStatus('error', 'Comunicazione con digiCamControl fallita: ' + e.message);
      return false;
    }
    this.downSince = 0;
    this.setStatus('ok', 'Macchina collegata');
    return true;
  }

  // 'si', 'no' oppure 'web' se il server web non esegue i comandi
  async findCamera() {
    const r = await this.request('/?slc=list&param1=cameras&param2=');
    const t = r.body.toString('utf8');
    if (r.code >= 400 || !t || /<\w/.test(t)) return 'web';
    return /^OK\s*$/i.test(t) ? 'no' : 'si'; // una riga vuota è una macchina senza numero di serie
  }

  // Collega e, se non riesce, riprova da solo finché la macchina non compare.
  async start(opts) {
    clearTimeout(this.retry);
    const id = this.startId = (this.startId || 0) + 1;
    const go = async (quiet) => {
      const ok = await this.connect(opts, quiet);
      if (id !== this.startId) return false;
      if (ok) await this.startLive(); else this.retry = setTimeout(() => go(true), 6000);
      return ok;
    };
    return go(false);
  }

  async stop() {
    clearTimeout(this.retry);
    this.startId = (this.startId || 0) + 1;
    if (this.live) await this.stopLive();
  }

  // Chiude digiCamControl e i programmi che tengono la reflex: al prossimo collegamento digiCamControl riparte pulito.
  async release() {
    await this.stop();
    await powershell(`Get-Process | Where-Object { $_.Name -eq 'CameraControl' -or $_.Name -match '${RIVALS}' } | Stop-Process -Force -ErrorAction SilentlyContinue`);
    await sleep(1500);
  }

  async showLive() {
    await this.cmd('LiveViewWnd_Show').catch(() => {});
    await sleep(700);
    // La finestra di digiCamControl non deve coprire il photobooth
    await this.cmd('All_Minimize').catch(() => {});
    // Immagine originale della macchina: senza, digiCamControl ci disegna il riquadro verde della messa a fuoco e la ricomprime a qualità 50
    await this.cmd('LiveView_NoProcess').catch(() => {});
  }

  async startLive() {
    if (this.live) return;
    this.live = true;
    const id = ++this.loopId;
    await this.showLive();
    this.loop(id);
  }

  async stopLive() {
    this.live = false;
    this.loopId++;
    await this.cmd('LiveViewWnd_Hide').catch(() => {});
  }

  async loop(id) {
    let hash = '';
    let lastNew = Date.now();
    let lastWake = Date.now();
    while (this.live && id === this.loopId) {
      const t = Date.now();
      if (!this.capturing) {
        try {
          const r = await this.request('/liveview.jpg', 2000);
          if (this.downSince) { this.downSince = 1; throw new Error('ripartito'); } // va riconfigurato da capo
          const b = r.body;
          if (r.code === 200 && b.length > 500 && b[0] === 0xff && b[1] === 0xd8) {
            const h = crypto.createHash('md5').update(b).digest('hex');
            if (h !== hash) {
              hash = h;
              lastNew = Date.now();
              this.lastFrame = b;
              this.onFrame(b);
              this.setStatus('ok', 'Macchina collegata');
            }
          }
        } catch (e) { if (e.code === 'ECONNREFUSED') this.downSince ||= Date.now(); }
        // digiCamControl si è chiuso durante l'evento: lo si riapre
        if (this.downSince && Date.now() - this.downSince > 3000 && (this.downSince === 1 || Date.now() - this.lastRetry > 15000)) {
          if (this.downSince === 1) this.downSince = Date.now();
          this.lastRetry = Date.now();
          if ((await this.connect(this.opts)) && this.live && id === this.loopId) { this.downSince = 0; await this.showLive(); }
          lastNew = lastWake = Date.now();
          continue;
        }
        // Immagine ferma: la macchina è andata in standby o il live view si è chiuso
        if (Date.now() - lastNew > 4000 && Date.now() - lastWake > 6000 && !this.capturing) {
          lastWake = Date.now();
          this.setStatus('wait', 'Riattivo la macchina…');
          await this.showLive();
        }
      } else {
        lastNew = Date.now();
        lastWake = Date.now();
      }
      await sleep(Math.max(5, 40 - (Date.now() - t)));
    }
  }

  list() {
    const m = new Map();
    try { for (const f of fs.readdirSync(this.folder)) m.set(f, fs.statSync(path.join(this.folder, f)).mtimeMs); } catch { /* cartella non pronta */ }
    return m;
  }

  // Aspetta un JPG nuovo nella cartella e che sia stato scritto tutto.
  async waitFile(before, ms) {
    const end = Date.now() + ms;
    let raw = false;
    while (Date.now() < end) {
      const fresh = [...this.list()].filter(([f, t]) => before.get(f) !== t).map(([f]) => f);
      const jpg = fresh.find((f) => /\.jpe?g$/i.test(f));
      if (jpg) {
        const full = path.join(this.folder, jpg);
        let size = -1;
        while (Date.now() < end + 5000) {
          let s = 0;
          try { s = fs.statSync(full).size; } catch {}
          if (s > 0 && s === size) {
            try {
              const b = fs.readFileSync(full);
              if (b[0] === 0xff && b[1] === 0xd8 && b.lastIndexOf(Buffer.from([0xff, 0xd9])) > 0) return { path: full, data: b };
            } catch { /* file ancora in uso */ }
          }
          size = s;
          await sleep(120);
        }
      }
      if (fresh.some((f) => /\.cr[23w]$/i.test(f))) raw = true;
      await sleep(80);
    }
    if (raw) throw new Error('La macchina salva solo in RAW: impostala su JPG');
    return null;
  }

  async shootWith(method, noAf) {
    const before = this.list();
    if (method === 'live') {
      await this.cmd('LiveView_Capture', 15000);
      return this.waitFile(before, 9000);
    }
    await this.cmd('LiveViewWnd_Hide').catch(() => {});
    await sleep(500);
    const answer = await this.slc(noAf ? 'CaptureNoAf' : 'capture', '', '', 20000).catch((e) => e.message);
    const file = await this.waitFile(before, 10000);
    if (!file && answer && !/^ok$/i.test(answer)) throw new Error(answer.slice(0, 140));
    return file;
  }

  async capture({ noAf } = {}) {
    if (this.capturing) throw new Error('Scatto già in corso');
    this.capturing = true;
    let error = null;
    try {
      const order = this.method === 'auto'
        ? (this.autoMethod === 'stop' ? ['stop'] : ['live', 'stop'])
        : [this.method];
      for (const m of order) {
        try {
          const f = await this.shootWith(m, noAf);
          if (f) { this.autoMethod = m; return f; }
        } catch (e) { error = e; }
      }
      if (error && /ECONNREFUSED|ECONNRESET|timeout|socket hang up/.test(error.code || error.message)) error = new Error('digiCamControl non risponde');
      throw error || new Error('Nessuna foto ricevuta dalla macchina');
    } finally {
      this.capturing = false;
      if (this.live) this.showLive();
    }
  }
}

module.exports = { DccCamera };
