// Raccolta di sfondi e cornici: scelta con un tocco, più foto nella cornice, cambio di formato.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d11';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.mkdirSync(T+'/l',{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:1,fx:false,decor:'ghirlanda',sharePort:8137,countdown:1,nextCountdown:1,pin:''}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud11',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const w=await app.firstWindow();w.setDefaultTimeout(8000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});w.on('requestfailed',r=>{bad++;console.log('ERR',r.url())});await w.waitForSelector('#camStatus.ok');
const S=n=>w.screenshot({path:`${T}/l/${n}.png`}),wait=n=>w.waitForTimeout(n||500),cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json')),M=id=>cfg().custom.find(x=>x.id===id);
const row=t=>w.locator('.f').filter({has:w.locator(`label:text-is("${t}")`)});
const apri=n=>w.click(`.model:has(.pick:has-text("${n}")) .btn`).then(()=>wait()),scegli=async(r,n)=>{await row(r).locator('.btn').first().click();await wait(300);await w.click(`#picker .pick:has-text("${n}")`);await wait(900)};
const top=()=>w.evaluate(()=>{document.querySelector('#panel').scrollTop=0}),dentro=(L)=>{const h=L.hole;return L.photos.every(b=>b.x>=h.x-1&&b.y>=h.y-1&&b.x+b.w<=h.x+h.w+1&&b.y+b.h<=h.y+h.h+1)};
await w.click('#tabs button:has-text("Grafica")');await wait(900);
await apri('Foto singola');await row('Cornice').locator('.btn').first().click();await wait();ok('sei cornici',await w.locator('#picker .pick').count()===6);await S('s1');await w.click('#picker .pick:has-text("Fiocchi rossi")');await wait(900);await top();await S('s2');
await w.click('text=Salva modello');await wait(900);let s=M('singola');ok('foto nella cornice',s.photos.length===1&&s.hole&&s.hole.w>1300&&s.shade);
await apri('Quattro foto');await scegli('Cornice','Pan di zenzero');ok('restano quattro foto',await w.locator('.box:has-text("Foto")').count()===4);await scegli('Immagine di sfondo','Legno');await S('s3');
await row('Formato').locator('select').selectOption('v');await wait(900);await S('s4');await w.click('text=Salva modello');await wait(900);s=M('griglia');ok('verticale, 4 foto dentro',s.h===1800&&s.photos.length===4&&dentro(s)&&s.style.overlay==='stock:cornici/biscotti');
await apri('Strisce');await row('Immagine di sfondo').locator('.btn').first().click();await wait();ok('ventidue sfondi',await w.locator('#picker .pick').count()===22);await S('s5');await w.click('#picker .pick:has-text("Villaggio")');await wait(900);await S('s6');await w.click('text=Salva modello');await wait(900);
await apri('Verticale');await scegli('Cornice','Argento');await row('Cornice').locator('text=Togli').click();await wait();await w.click('text=Salva modello');await wait(900);s=M('verticale');ok('cornice tolta',!s.hole&&!s.style.overlay&&s.photos.length===1&&s.photos[0].x>=60);
await row('Immagine di sfondo').locator('.btn').first().click();await wait(300);await w.click('#picker .pick:has-text("Bosco")');await wait(1200);ok('sfondo generale',cfg().background==='stock:sfondi/bosco'&&cfg().decor==='nessuna');await S('s7');
await w.click('#start');await w.click('#screen button:text-is("Foto")');await w.waitForSelector('.cards button');await wait();await S('s8');await w.click('.cards button:has-text("Foto singola")');await w.waitForSelector('.review .qrs img',{timeout:20000});await wait();await S('s9');await w.click('#screen button:text-is("Fine")');await wait(2900);await S('s10');
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
