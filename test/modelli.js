// Ogni modello ha sfondo, cornice, logo e numero di foto suoi.
const {_electron}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');const T=process.env.T,D=T+'/d10';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D+'/Grafica',{recursive:true});
const G=D+'/Grafica';
execSync(`convert -size 1800x1200 gradient:'#224488'-'#88ccee' ${G}/sfondo.jpg; convert -size 1800x1200 xc:'#0a5a3a' -alpha set -region 760x800+80+80 -channel A -evaluate set 0 +channel +region -region 760x800+960+80 -channel A -evaluate set 0 +channel +region ${G}/cornice.png; convert -size 600x1800 xc:'#7a1040' -alpha set -region 500x400+50+50 -channel A -evaluate set 0 +channel +region -region 500x400+50+500 -channel A -evaluate set 0 +channel +region -region 500x400+50+950 -channel A -evaluate set 0 +channel +region ${G}/striscia.png; convert -size 300x200 xc:none -fill white -draw 'circle 150,100 150,10' ${G}/logo.png`);
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:1,decor:'ghirlanda',sharePort:8133,countdown:1,nextCountdown:1,pin:''}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud10',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const w=await app.firstWindow();w.setDefaultTimeout(8000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');
const S=n=>w.screenshot({path:`${T}/l/${n}.png`});fs.mkdirSync(T+'/l',{recursive:true});
const cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json')),M=id=>cfg().custom.find(x=>x.id===id);
let next;await app.evaluate(({dialog})=>{dialog.showOpenDialog=async()=>({canceled:false,filePaths:[global.__f]})});const usa=f=>app.evaluate((e,p)=>{global.__f=p},G+'/'+f);
const row=t=>w.locator('.f').filter({has:w.locator(`label:text-is("${t}")`)}),wait=n=>w.waitForTimeout(n||500);
const dalPC=async t=>{await row(t).locator('text=Scegli immagine').click();await w.click('#picker >> text=immagine del PC')};const grafica=()=>w.click('#tabs button:has-text("Grafica")').then(()=>w.waitForSelector('.model')).then(()=>wait(600)),apri=n=>w.click(`.model:has(.pick:has-text("${n}")) .btn`);
await grafica();await S('m1');await apri('Foto singola');await wait();
for(let i=0;i<4;i++)await row('Quante foto').locator('.pm').last().click();ok('cinque riquadri',await w.locator('.box:has-text("Foto")').count()===5);
await usa('sfondo.jpg');await dalPC('Immagine di sfondo');await wait();
await usa('logo.png');await row('Logo').locator('text=Scegli immagine').click();await wait();ok('logo da spostare',await w.locator('.box:has-text("Logo")').count()===1);await S('m2');
await w.click('text=Salva modello');await wait(900);let s=M('singola');ok('salvato: 5 foto, sfondo e logo solo suoi',s.photos.length===5&&/sfondo/.test(s.style.background)&&/logo/.test(s.style.logo)&&!!s.logoBox&&!cfg().background&&!cfg().logo);
ok('dentro il foglio',s.photos.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=s.w&&b.y+b.h<=s.text.y));
await apri('Quattro foto');await usa('cornice.png');await dalPC('Cornice');await wait(800);ok('cornice: 2 foto nei buchi',await w.locator('.box:has-text("Foto")').count()===2);await S('m3');
await grafica();s=M('griglia');ok('salvato anche cambiando scheda',s&&s.photos.length===2&&Math.abs(s.photos[0].x-80)<16&&Math.abs(s.photos[1].w-760)<24);
await apri('Strisce');await usa('striscia.png');await dalPC('Cornice');await wait(800);await S('m4');await w.click('text=Salva modello');await wait(800);s=M('strisce');ok('striscia: 3 buchi',s.strip&&s.photos.length===3&&s.photos[2].y>900);
await apri('Verticale');for(let i=0;i<2;i++)await row('Quante foto').locator('.pm').last().click();await row('Tema').locator('select').selectOption('bosco');await row('Titolo').locator('input').fill('Solo qui');await wait();await row('Mostra la seconda riga').locator('input').uncheck();await row('Mostra la data').locator('input').uncheck();await wait();ok('campo nascosto',await row('Seconda riga').count()===0);await S('m5');await w.click('text=Salva modello');await wait(800);ok('tema e titolo suoi',M('verticale').style.theme==='bosco'&&M('verticale').style.eventName==='Solo qui'&&M('verticale').style.subOn===false&&M('verticale').style.date===false&&cfg().subOn!==false&&cfg().date!==false&&cfg().decor==='ghirlanda'&&cfg().eventName==='Buon Natale');
await apri('Una grande');await row('Nome').locator('input').fill('xx');await w.click('text=Annulla');await wait(800);ok('annulla non salva',!M('collage'));
await S('m6');await w.click('#start');await w.click('#screen button:text-is("Foto")');await w.waitForSelector('.cards button');await S('m7');await w.click('.cards button:has-text("Foto singola")');await w.waitForSelector('.review .qrs img',{timeout:40000});await wait();await S('m8');ok('scatto con 5 foto',true);
await w.click('#exit');await grafica();await apri('Foto singola');await w.click('text=Torna all');await wait(900);ok('torna all\'originale',!M('singola')&&cfg().layouts.includes('singola'));
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
