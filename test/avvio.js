// Avvio di digiCamControl con programmi finti: normale, rifiutato da Windows, copia bloccata, chiusura immediata.
const fs=require('fs'),os=require('os'),path=require('path'),net=require('net');const {DccCamera}=require('../lib/camera.js');
const D=fs.mkdtempSync(path.join(os.tmpdir(),'avvio-')),PORT=5599;let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const mk=(n,x,mode)=>{const f=path.join(D,n);fs.writeFileSync(f,x,{mode});return f};
let srv;const serve=()=>{srv=net.createServer(s=>s.on('data',()=>s.end('HTTP/1.1 200 OK\r\nContent-Length: 9\r\n\r\nOK\r\nCanon'))).listen(PORT,'127.0.0.1')};
const cam=(o={})=>{const st=[];const c=new DccCamera({onFrame(){},onStatus:s=>st.push(s),open:o.open});c.last=()=>st.at(-1);c.running=async()=>o.run?o.run():false;c.kill=async()=>{o.killed=true};c.answers=async()=>{await new Promise(r=>setTimeout(r,300));return c.reachable()};c.cmd=async()=>{};return c};
const go=(c,exe)=>c.connect({port:PORT,folder:D+'/o',exe});
(async()=>{
const good=mk('good.sh','#!/bin/sh\necho "$NOOKBOOTH_BACK|$__COMPAT_LAYER" > '+D+'/env\n',0o755),deny=mk('deny.exe','x',0o644);
process.env.NOOKBOOTH_BACK='x';process.env.__COMPAT_LAYER='y';
let c=cam();const r=c.launch(good);await r;await new Promise(r=>setTimeout(r,300));ok('ambiente pulito',fs.readFileSync(D+'/env','utf8').trim()==='|');
c=cam();ok('chiusura immediata spiegata',!(await go(c,good))&&/richiude subito/.test(c.last().text));
c=cam({open:async()=>'Accesso negato'});ok('rifiuto spiegato',!(await go(c,deny))&&/Accesso negato/.test(c.last().text));
const o={run:()=>!o.killed,open:async()=>{serve();return ''}};c=cam(o);ok('copia bloccata chiusa, riaperto come dall\'icona',await go(c,deny)&&o.killed&&c.last().state==='ok');
srv.close();fs.rmSync(D,{recursive:true,force:true});console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})();
