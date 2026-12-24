// Mini sito locale: il telefono dell'ospite apre il QR e scarica i propri file.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const TYPES = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const FONTS = { Pacifico: 'pacifico', Berkshire: 'berkshire', Mountains: 'mountains', Playfair: 'playfair' };
const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c) ? c : d);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function addresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) out.push({ name, address: a.address });
    }
  }
  // Le schede virtuali vanno in fondo
  const virt = (n) => (/virtual|vEthernet|vmware|docker|wsl|tailscale|vpn/i.test(n) ? 1 : 0);
  return out.sort((a, b) => virt(a.name) - virt(b.name));
}

// Oggetti della festa in uso, gli stessi delle schermate
const FESTA = require('../ui/feste.json');
const ornaments = (c) => (c.ornaments === false ? [] : FESTA.feste[c.festa] || FESTA.feste[FESTA.temi[c.theme] || c.theme] || FESTA.feste.semplice).pics || [];

class ShareServer {
  constructor(getLook) {
    this.items = new Map();
    this.getLook = getLook;
    this.port = 0;
    this.error = '';
  }

  add(files) {
    const token = crypto.randomBytes(9).toString('base64url');
    this.items.set(token, files);
    return token;
  }

  restore(token, files) { this.items.set(token, files); }

  stop() { return new Promise((r) => { if (!this.server) return r(); this.server.close(() => r()); this.server.closeAllConnections(); this.server = null; }); }

  async start(port) {
    await this.stop();
    this.error = '';
    return new Promise((resolve) => {
      const s = http.createServer((q, r) => this.handle(q, r));
      s.on('error', (e) => { this.error = e.code === 'EADDRINUSE' ? `La porta ${port} è già usata da un altro programma` : e.message; this.port = 0; resolve(false); });
      s.listen(port, '0.0.0.0', () => { this.port = port; this.server = s; resolve(true); });
    });
  }

  handle(req, res) {
    const deny = () => { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Pagina non trovata'); };
    if (req.method !== 'GET' && req.method !== 'HEAD') return deny();
    const [, kind, token, n] = req.url.split('?')[0].split('/');
    if (kind === 'o') { const o = ornaments(this.getLook())[+token]; return o ? this.file(req, res, path.join(__dirname, '..', 'ui', o + '.webp')) : deny(); }
    if (kind === 'font') { const n = FONTS[this.getLook().font]; return n ? this.file(req, res, path.join(__dirname, '..', 'ui', 'fonts', n + '.woff2')) : deny(); }
    const files = this.items.get(token);
    if (!files) return deny();
    if (kind === 's') return this.page(res, token, files);
    if (kind === 'f' && /^\d+$/.test(n || '') && files[+n]) return this.file(req, res, files[+n]);
    deny();
  }

  page(res, token, files) {
    const orn = ornaments(this.getLook()).slice(0, 3).map((_, i) => `<img src="/o/${i}" alt="">`).join('');
    const look = this.getLook(), title = esc(look.eventName), bg = hex(look.bg, '#7d1522'), ink = hex(look.ink, '#ffffff');
    const cards = files.map((f, i) => {
      const src = `/f/${token}/${i}`;
      const media = /\.(mp4|webm)$/.test(f) ? `<video src="${src}" controls playsinline preload="metadata"></video>` : `<img src="${src}" alt="Il tuo scatto">`;
      return `<article>${media}<a href="${src}?d=1" download="${esc(path.basename(f))}">Scarica</a></article>`;
    }).join('');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
    res.end(`<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>${FONTS[look.font] ? '@font-face{font-family:T;src:url(/font)}' : ''}body{margin:0;background:${bg};color:${ink};font:17px/1.45 system-ui,sans-serif;padding:24px 16px 48px}main{max-width:560px;margin:auto}h1{font:700 38px/1.3 T,system-ui,sans-serif;text-align:center;margin:0 0 6px}p{margin:0 0 22px;text-align:center}article{margin:0 0 28px}img,video{display:block;width:100%;max-height:78vh;object-fit:contain;border-radius:10px}a{display:block;margin-top:10px;padding:15px;border-radius:10px;background:${ink};color:${bg};font-weight:700;text-align:center;text-decoration:none}.o{display:flex;justify-content:center;gap:14px;margin:0 0 10px}.o img{width:76px;height:76px;border-radius:0}</style>
<main><div class="o">${orn}</div><h1>${title}</h1><p>Tocca Scarica. Su iPhone puoi anche tenere premuta la foto e scegliere Salva in Foto.</p>${cards}</main></html>`);
  }

  file(req, res, file) {
    let stat;
    try { stat = fs.statSync(file); } catch { res.writeHead(404); return res.end(); }
    const head = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' };
    if (req.url.includes('d=1')) head['Content-Disposition'] = `attachment; filename="${path.basename(file)}"`;
    let start = 0, end = stat.size - 1, code = 200;
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) { // Safari chiede i video a pezzi
      if (m[1]) { start = +m[1]; if (m[2]) end = Math.min(+m[2], end); } else start = Math.max(0, stat.size - +m[2]);
      if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end(); }
      code = 206;
      head['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    }
    head['Content-Length'] = end - start + 1;
    res.writeHead(code, head);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
  }
}

module.exports = { ShareServer, addresses };
