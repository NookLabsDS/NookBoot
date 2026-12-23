// Versione portatile: un tocco scarica il programma di installazione, lo controlla, lo avvia e chiude NookBooth.
const {_electron}=require('playwright');const fs=require('fs'),http=require('http'),crypto=require('crypto');
const T=process.env.T,U=T+'/ud13',D=T+'/d13',OUT=T+'/installa.out';for(const f of [U,D,OUT])fs.rmSync(f,{recursive:true,force:true});
const V=require('../package.json').version,setup=Buffer.from(`#!/bin/sh\necho "$1|$NOOKBOOTH_BACK|$PWD" > ${OUT}\n`),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
let man={version:V,sha256:'0'.repeat(64),electron:'45',setup:'1'.repeat(64)},asked='';
const srv=http.createServer((q,r)=>{if(q.url.endsWith('update.json'))return r.end(JSON.stringify(man));if(q.url.endsWith('NookBooth-Installa.exe')){asked=q.url;r.setHeader('content-length',setup.length);return r.end(setup)}r.statusCode=404;r.end()}).listen(5997);
const open=async p=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_PORTABLE:p,NOOKBOOTH_USERDATA:U,NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5997'}});const w=await app.firstWindow();w.setDefaultTimeout(8000);await w.waitForSelector('#camStatus.ok');await w.waitForTimeout(700);return{app,w}};
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
(async()=>{let o=await open('');ok('installato: niente proposta',(await o.w.textContent('#update'))==='Cerca aggiornamenti');
man.electron='46';man.version='9.0.0';await o.w.click('#update');await o.w.waitForSelector('#update.new');ok('motore nuovo: passa dall\'installazione',(await o.w.textContent('#update'))==='Installa la 9.0.0');await o.app.close();
man={...man,version:V,electron:'45'};o=await open('1');ok('portatile: propone di installare',(await o.w.textContent('#update'))==='Installa sul PC');await o.w.screenshot({path:T+'/l/i1.png'});
await o.w.click('#update');await o.w.waitForTimeout(1200);ok('file alterato rifiutato',!fs.existsSync(OUT)&&(await o.w.textContent('#toast')).includes('alterato'));
man.setup=sha(setup);await o.w.waitForTimeout(500);await o.w.click('#update');await o.w.waitForTimeout(400);if(!asked.includes('v'+V)||!fs.existsSync(OUT))await o.w.click('#update').catch(()=>{});
await new Promise(r=>o.app.on('close',r));const x=fs.readFileSync(OUT,'utf8');ok('avviato in silenzio, poi si chiude',x.startsWith('/S|')&&x.includes('/NookBooth|'));
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)});
