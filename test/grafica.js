// Grafica modificabile: temi, scritte, colori, decorazioni e passaggio dalle impostazioni vecchie.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d9';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({eventName:'Festa mia',theme:'natale',decor:true,printOn:true,printV:2,reviewSeconds:40,sharePort:8131}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud9',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const w=await app.firstWindow();w.setDefaultTimeout(8000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');
const cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json')),pic=()=>w.waitForTimeout(700).then(()=>w.evaluate(()=>document.querySelector('#sheet canvas').toDataURL()));
await w.click('#tabs button:has-text("Grafica")');await w.waitForSelector('.pick:has-text("Bosco")');let a=await pic(),b;
const row=t=>w.locator('.f').filter({has:w.locator(`label:text-is("${t}")`)});
const cambia=async(n,fn)=>{await fn();b=await pic();for(let i=0;i<4&&a===b;i++)b=await pic();ok(n,a!==b);a=b};
await cambia('titolo',()=>row('Titolo').locator('input').fill('Auguri a tutti'));
await cambia('carattere',async()=>{await row('Carattere del titolo').locator('.btn').click();await w.waitForTimeout(500);ok('diciassette caratteri',await w.locator('#picker .pick').count()===17);await w.screenshot({path:T+'/l/f1.png'});ok('tutti caricati',await w.evaluate(()=>[...document.fonts].every(f=>f.status!=='error')&&[...document.fonts].filter(f=>f.status==='loaded').length>=17));await w.click('#picker .pick:has-text("Corsivo elegante")')});
await cambia('grandezza',()=>row('Grandezza del titolo').locator('input').fill('60'));
for(const d of ['maglione','bosco','luci','fuochi','fiocchi','coriandoli','nessuna','ghirlanda'])await cambia('decorazione '+d,()=>row('Decorazione').locator('select').selectOption(d));
for(const [t,v] of [['Colore sfondo','#204080'],['Colore scritte','#ffee00'],['Colore dettagli','#ff00aa'],['Colore rami e abeti','#884400']])await cambia(t,()=>row(t).locator('input').fill(v));
await cambia('bordo',()=>row('Bordo delle foto').locator('input').fill('20'));await cambia('angoli',()=>row('Angoli tondi').locator('input').check());
await row('Frase iniziale').locator('input').fill('Ciao!');await w.waitForTimeout(600);
let c=cfg();ok('salvato',c.eventName==='Auguri a tutti'&&c.bg==='#204080'&&c.homeText==='Ciao!'&&c.border===20&&c.round===true);
ok('stampa insieme al QR',c.look===9&&c.printOn===true&&c.shareOn===true&&c.reviewSeconds===60);
await w.click('#tabs button:has-text("Stampa")');await row('Permetti la stampa').locator('input').uncheck();await w.waitForTimeout(600);ok('la stampa si spegne',cfg().printOn===false);
await w.click('#start');await w.waitForTimeout(400);ok('frase iniziale',(await w.textContent('#screen')).includes('Ciao!'));
await w.evaluate(()=>location.reload());await w.waitForTimeout(1500);ok('resta spenta',await w.evaluate(async()=>true)&&cfg().printOn===false);
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,300));process.exit(1)})
