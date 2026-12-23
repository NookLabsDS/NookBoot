// Tutto con tocchi veri (niente mouse né tastiera): campi, PIN, uscita, chiusura.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d8';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(T+'/shots',{recursive:true});
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox','--touch-events=enabled'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud8',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
const w=global.W=await app.firstWindow();w.setDefaultTimeout(6000);w.on('pageerror',e=>console.log('ERR',e.message));await w.waitForSelector('#camStatus.ok');const c=await w.context().newCDPSession(w);
const S=n=>w.screenshot({path:`${T}/shots/${n}.png`});const cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json'));
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const tap=async(l,ms=40,slide=0)=>{if(typeof l==='string')l=w.locator(l);await l.scrollIntoViewIfNeeded();const b=await l.boundingBox();const p={x:b.x+b.width/2,y:b.y+b.height/2};await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});if(slide)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p.x+slide,y:p.y+slide}]});await w.waitForTimeout(ms);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await w.waitForTimeout(210)};
const key=k=>tap(w.locator('#osk button').filter({hasText:new RegExp('^'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}));
const f=t=>w.locator('.f',{hasText:t}).locator('input').first();const tab=t=>tap(`#tabs button:has-text("${t}")`).then(()=>w.waitForTimeout(500));
console.log(await w.evaluate(()=>innerWidth+'x'+innerHeight));await S('t0');
await tap(f('Nome evento'));ok('tastiera aperta',await w.isVisible('#osk'));await S('t1');
await tap(w.locator('#osk button:text-is("⌫")'),1900);ok('cancella tenendo premuto',await f('Nome evento').inputValue()==='');
await key('⇧');await key('F');for(const k of 'esta')await key(k);await key('Spazio');await key('!?#');await S('t2');await key('&');await key('abc');await key('è');await key('Fatto');
ok('tastiera chiusa',await w.isHidden('#osk'));await w.waitForTimeout(700);ok('nome salvato: '+cfg().eventName,cfg().eventName==='Festa &è');
await tap(f('Conto alla rovescia'));await S('t3');await key('2');await key('Fatto');await tap(w.locator('.f',{hasText:'Conto alla rovescia'}).locator('.pm').last());await w.waitForTimeout(700);ok('numero 2 poi +: '+cfg().countdown,cfg().countdown===3);
await tap(f('PIN per uscire'));for(let i=0;i<4;i++)await key('⌫');for(const k of '5678')await key(k);await key('Fatto');await w.waitForTimeout(700);ok('PIN '+cfg().pin,cfg().pin==='5678');
await tab('QR');await tap(f('Password Wi-Fi'));for(const k of 'ab1')await key(k);await key('!?#');await key('@');await key('\\');await key('Fatto');await w.waitForTimeout(700);ok('password '+cfg().wifiPass,cfg().wifiPass==='ab1@\\');
const pad=async(s,sl)=>{for(const k of s)await tap(`.pad button:text-is("${k}")`,40,sl)};const fuori=()=>w.waitForSelector('#operator:not([hidden])',{timeout:3000}).then(()=>w.waitForTimeout(800)).then(()=>true,()=>false);
await tap('#start');await w.waitForTimeout(400);await tap('#exit');await pad('5678',22);ok('PIN con dito che scivola',await fuori());
await tap('#start');await tap('#screen button:text-is("GIF")');await w.waitForTimeout(600);await S('t4');await tap('#exit');await S('t5');await pad('5678');ok('Esci durante lo scatto',await fuori());
await tap('#start');await tap('#exit');await tap('.hold',3000);ok('3 secondi non bastano',await w.isHidden('#operator'));await pad('9999');ok('PIN errato resta dentro',await w.isHidden('#operator'));await tap('.hold',8300);ok('PIN dimenticato, 8 secondi',await fuori());
await tab('Evento');await w.locator('.f',{hasText:'Tastiera a schermo'}).locator('input').uncheck();await tap(f('Seconda riga'));ok('tastiera spenta',await w.isHidden('#osk'));await w.locator('.f',{hasText:'Tastiera a schermo'}).locator('input').check();
const end=new Promise(r=>app.on('close',()=>r(true)));await tap('#quit');ok('un tocco non chiude',await w.textContent('#quit')==='Tocca ancora per chiudere');await S('t6');tap('#quit').catch(()=>{});ok('programma chiuso',await Promise.race([end,new Promise(r=>setTimeout(()=>r(false),5000))]));
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(async e=>{console.log('FAIL',e.message.slice(0,200));if(global.W)await W.screenshot({path:T+'/shots/fail.png'});process.exit(1)})
