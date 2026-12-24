// Sfondo verde: teli chiari e scuri, scheda grafica e senza, scelta dello sfondo con un tocco, stampa insieme al QR.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d12';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.mkdirSync(T+'/l',{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:1,fx:false,printOn:false,sharePort:8139,countdown:1,nextCountdown:1,pin:'',layouts:['singola']}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud12',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const w=await app.firstWindow();w.setDefaultTimeout(8000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');
const S=n=>w.screenshot({path:`${T}/l/${n}.png`}),wait=n=>w.waitForTimeout(n||600),cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json'));
const row=t=>w.locator('.f').filter({has:w.locator(`label:text-is("${t}")`)});
const r=await w.evaluate(async()=>{const {Chroma,findKey}=await import('./render.js');const o={};
for(const [nome,telo] of [['chiaro',[47,174,74]],['scuro e caldo',[58,87,39]],['blu',[35,70,165]]])for(const gpu of [true,false]){
 const c=new OffscreenCanvas(600,400),g=c.getContext('2d');
 for(let x=0;x<600;x+=20){const k=.55+.45*Math.abs(Math.sin(x/70));g.fillStyle=`rgb(${telo.map(v=>v*k|0)})`;g.fillRect(x,0,20,400)}
 const P=[['pelle','#d9a27c'],['pelle scura','#6b4330'],['bianco','#f2f0ea'],['grigio','#808080'],['nero','#1b1a1c'],['rosso','#b3242c']];P.forEach(([,f],i)=>{g.fillStyle=f;g.fillRect(150+i*50,150,50,250)});
 const ch=new Chroma(gpu),out=ch.key(c,{keyAuto:true,keyColor:'#2fae4a',keyTol:32,keySoft:14},true),q=new OffscreenCanvas(600,400),h=q.getContext('2d');h.drawImage(out,0,0);
 const a=(x,y)=>h.getImageData(x,y,1,1).data[3];let resto=0;for(let x=5;x<600;x+=20)resto=Math.max(resto,a(x,40));
 o[nome+(gpu?' gpu':' cpu')]={usaGpu:!!ch.g,trovato:findKey(c),resto,persone:P.map(([n],i)=>[n,a(175+i*50,300)])}}
return o});
for(const [n,v] of Object.entries(r)){ok(n,v.resto<20&&v.persone.every(p=>p[1]>235)&&v.usaGpu===n.endsWith('gpu'));console.log('   ',JSON.stringify(v))}
await w.click('#tabs button:has-text("Sfondo verde")');await wait();
const mini=()=>w.evaluate(()=>[...document.querySelector('#miniLive').getContext('2d').getImageData(12,12,1,1).data].slice(0,3)),verde=p=>p[1]>p[0]*1.6&&p[1]>p[2]*1.6;
ok('prima si vede il telo',verde(await mini()));const pk=w.locator('#panel .pick');ok('quarantanove sfondi e nessuno',await pk.count()===50);
await w.click('#panel .pick:has-text("Slitta")');await wait();ok('stampa riaccesa con il QR',cfg().printOn===true);ok('un tocco accende e sceglie',cfg().chroma===true&&cfg().bdFixed&&!verde(await mini())&&await w.locator('#panel .pick.on').count()===1);await S('v1');
await w.click('#panel .pick:has-text("Mercatino")');await wait(1200);ok('raccolta gia dentro',cfg().bdFixed==='f:stock:scene/mercatino'&&await w.locator('#panel .pick.on').count()===1);await S('v2');
await w.click('.model:has(.pick:has-text("Notte stellata")) .btn');await wait(1200);ok('nascosto agli ospiti',cfg().bdOff.includes('stelle'));
await w.click('#start');await w.click('#screen button:text-is("Foto")');await w.waitForSelector('.cards button');await wait();ok('diciotto sfondi e nessuno per gli ospiti',await w.locator('.cards button').count()===19);
ok('ci stanno tutti',await w.evaluate(()=>[...document.querySelectorAll('.cards button,#screen .link')].every(b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth})));await S('v4');await w.click('.cards button:has-text("Nessuno sfondo")');await wait(600);ok('nessuno: resta il telo',verde(await w.evaluate(()=>{const c=document.querySelector('#stage');return [...c.getContext('2d').getImageData(20,20,1,1).data].slice(0,3)})));await S('v5');await w.waitForSelector('.review .qrs img',{timeout:20000});await w.click('#screen button:text-is("Fine")');await w.waitForSelector('.home');await wait(500);await w.click('#exit').catch(()=>{});await wait(3000);
await S('v6');await w.click('label:text-is("Gli ospiti scelgono lo sfondo")');for(let i=0;i<20&&cfg().bdGuest;i++)await wait(400);ok('anche la scritta si tocca',cfg().bdGuest===false);
await w.click('#panel .pick:has-text("Nessuno sfondo")');await wait(1200);ok('nessuno anche fisso',cfg().bdFixed==='nessuno'&&verde(await mini()));await w.click('#panel .pick:has-text("Mercatino")');await wait(900);
await w.click('#start');await w.click('#screen button:text-is("Foto")');await w.waitForSelector('.review .qrs img',{timeout:20000});await wait();ok('tasto Stampa e QR',await w.locator('.review .doprint').count()===1);await S('v3');
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
