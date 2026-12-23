// Colore delle scritte per modello (anche sopra le foto) e frase in anticipo sullo scatto.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d14';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.mkdirSync(T+'/l',{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:2,fx:false,sharePort:8141,countdown:5,pin:'',layouts:['singola']}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud14',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const w=await app.firstWindow();w.setDefaultTimeout(8000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');
const S=n=>w.screenshot({path:`${T}/l/${n}.png`}),wait=n=>w.waitForTimeout(n||700),cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json'));
const row=t=>w.locator('.f').filter({has:w.locator(`label:text-is("${t}")`)});
// quanti punti del foglio hanno quel colore
const conta=(r,g,b)=>w.evaluate(([r,g,b])=>{const c=document.querySelector('#sheet canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-r)+Math.abs(d[i+1]-g)+Math.abs(d[i+2]-b)<24)n++;return n},[r,g,b]);
await w.click('#tabs button:has-text("Grafica")');await wait(900);await w.click('.model:has(.pick:has-text("Foto singola")) .btn');await wait();
await row('Cornice').locator('.btn').first().click();await wait(300);await w.click('#picker .pick:has-text("Argento")');await wait(1200);
const a=await conta(0xef,0x8f,0xb0),b=await conta(0x1f,0x4e,0x8c);
await row('Colore del titolo').locator('[aria-label="#ef8fb0"]').click();await row('Colore seconda riga e data').locator('[aria-label="#1f4e8c"]').click();await wait(900);
ok('titolo rosa sopra la foto',await conta(0xef,0x8f,0xb0)>a+500);ok('seconda riga blu',await conta(0x1f,0x4e,0x8c)>b+100);await S('c1');
await w.click('text=Salva modello');await wait(900);const m=cfg().custom.find(x=>x.id==='singola');ok('salvato solo nel modello',m.style.titleColor==='#ef8fb0'&&m.style.subColor==='#1f4e8c'&&!cfg().titleColor);
await w.click('#tabs button:has-text("Suoni")');await wait();await S('c2');
const suona=await w.evaluate(async()=>{const m=await import('./sounds.js'),c={sounds:true,voice:true,volume:80},out=[];for(const v of Object.keys(m.VOICES))for(const t of [...m.PHRASES,'Guardate l\'obiettivo!','Che bella foto!','Cambia posa!','Pronti a muovervi!','Pronti per il video!']){const f=m.recorded(t);const a=new Audio(`voci/${v}-${f}.mp3`);const d=await new Promise(r=>{a.onloadedmetadata=()=>r(a.duration);a.onerror=()=>r(0)});out.push(!!f&&d>0.8&&d<2.5)}return out});ok('24 frasi registrate',suona.length===24&&suona.every(Boolean));
const reg=await w.evaluate(async()=>{const m=await import('./sounds.js'),f=await m.loaded;const lev=b=>{let x=0;for(const v of b.getChannelData(0))x=Math.max(x,Math.abs(v));return x};return Object.entries(f).map(([n,b])=>[n,b.duration,lev(b)])});ok('suoni registrati: '+reg.length,reg.length===24&&reg.every(([n,d,l])=>l>0.25&&d<(n.startsWith('musica')?13:1.8)));
await row('Frase prima dello scatto').locator('select').selectOption('+');await wait();await row('La tua frase').locator('input').fill('Evviva!');await wait();ok('frase mia',cfg().cheeseText==='Evviva!');
for(const b of await w.locator('.hear .btn').all()){await b.click();await wait(150)}
await w.click('#start');await wait(300);await w.click('#screen button:text-is("Foto")');
const t0=Date.now();await w.waitForSelector('#count .say:not(:empty)');const t1=Date.now();ok('la frase compare con il numero 3',(await w.textContent('#count'))==='3Evviva!');await S('c3');
await w.waitForSelector('.review',{timeout:20000});ok('circa 3 secondi prima dello scatto',t1-t0>1500);
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
