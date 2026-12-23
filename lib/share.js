// Mini sito locale: il telefono dell'ospite apre il QR e scarica i propri file.
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const TYPES = { '.jpg': 'image/jpeg', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm' };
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

class ShareServer {
  constructor(getEventName) {
    this.items = new Map();
    this.getEventName = getEventName;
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
    const files = this.items.get(token);
    if (!files) return deny();
    if (kind === 's') return this.page(res, token, files);
    if (kind === 'f' && /^\d+$/.test(n || '') && files[+n]) return this.file(req, res, files[+n]);
    deny();
  }

  page(res, token, files) {
    const title = esc(this.getEventName());
    const cards = files.map((f, i) => {
      const src = `/f/${token}/${i}`;
      const media = /\.(mp4|webm)$/.test(f) ? `<video src="${src}" controls playsinline preload="metadata"></video>` : `<img src="${src}" alt="Il tuo scatto">`;
      return `<article>${media}<a href="${src}?d=1" download="${esc(path.basename(f))}">Scarica</a></article>`;
    }).join('');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' });
    res.end(`<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{margin:0;background:#0b1730;color:#fff;font:17px/1.45 system-ui,sans-serif;padding:24px 16px 48px}main{max-width:560px;margin:auto}h1{font-size:28px;line-height:1.15;margin:0 0 6px}p{margin:0 0 22px;color:#c3cde0}article{margin:0 0 28px}img,video{display:block;width:100%;max-height:78vh;object-fit:contain;border-radius:10px;background:#060d1d}a{display:block;margin-top:10px;padding:15px;border-radius:10px;background:#3cc199;color:#06231a;font-weight:700;text-align:center;text-decoration:none}</style>
<main><h1>${title}</h1><p>Tocca Scarica. Su iPhone puoi anche tenere premuta la foto e scegliere Salva in Foto.</p>${cards}</main></html>`);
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
