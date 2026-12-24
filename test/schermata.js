// Schermata iniziale: modifiche con anteprima vera, salvataggio, uso con gli ospiti e ripristino.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d17';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.mkdirSync(T+'/l',{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:2,fx:false,sharePort:8146,countdown:1,nextCountdown:1,cheeseAt:1,pin:'',layouts:['singola'],gallery:true}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud17',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};const cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json'));
const w=await app.firstWindow();w.setDefaultTimeout(9000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');const wait=n=>w.waitForTimeout(n||600);
const row=t=>w.locator('.f').filter({has:w.locator(`label:text-is("${t}")`)});const fatto=async()=>{await wait(300);if(await w.locator('#osk').isVisible())await w.click('#osk button:text-is("Fatto")');await wait(300)};const css=(s,p)=>w.locator(s).evaluate((e,p)=>getComputedStyle(e)[p],p);
await w.click('#tabs button:has-text("Schermate")');await wait();
ok('anteprima vera',await w.locator('#peek h1').textContent()==='Buon Natale'&&await w.locator('#peek').evaluate(e=>{const a=e.getBoundingClientRect(),b=e.querySelector('#guest').getBoundingClientRect();return Math.abs(a.width-b.width)<2&&Math.abs(a.height-b.height)<3&&a.width>300}));await w.screenshot({path:T+'/l/s1.png'});
await row('Titolo').locator('input').fill('Festa da Bet');await fatto();await row('Colore dei pulsanti').locator('[aria-label="#f0c869"]').click();await row('Forma dei pulsanti').locator('select').selectOption('tondi');await row('Posizione').locator('select').selectOption('centro');
await row('Pulsante Foto').locator('input[type=text]').fill('Scatta!');await fatto();await row('Pulsante Video').locator('input[type=checkbox]').click();await wait();
ok('titolo',await w.locator('#peek h1').textContent()==='Festa da Bet');ok('pulsanti',await w.locator('#peek .big button').count()===4&&await css('#peek .big button >> nth=0','backgroundColor')==='rgb(240, 200, 105)');
await row('Sfondo').locator('button').click();await w.click('#picker .pick:has-text("Villaggio")');await wait(900);ok('immagine di sfondo',/villaggio/.test(await css('#guest','backgroundImage'))&&await css('#stage','visibility')==='hidden');
await row('Decorazione').locator('select').selectOption('luci');await wait();ok('grafica delle foto intatta',cfg().decor==='nessuna'&&cfg().background==='stock:sfondi/velluto'&&cfg().homeDecor==='luci'&&cfg().eventName==='Buon Natale');await w.screenshot({path:T+'/l/s2.png'});
await w.click('#start');await wait(900);ok('schermo intero',await w.locator('#guest').evaluate(e=>e.parentNode===document.body&&e.getBoundingClientRect().width===innerWidth));await w.screenshot({path:T+'/l/s3.png'});
await w.click('#screen button:text-is("Scatta!")');await wait(400);ok('le altre schermate hanno lo stesso stile',await w.locator('#guest').evaluate(e=>e.style.getPropertyValue('--btn')==='#f0c869')&&await css('#stage','visibility')==='visible');await w.waitForSelector('.review .qrs img',{timeout:20000});await w.click('#screen button:text-is("Fine")');await wait();
await w.click('#exit');await wait(900);ok('torna l\'anteprima',await w.locator('#peek h1').isVisible());
await w.click('#tabs button:has-text("Suoni")');await wait();ok('altre schede libere',await w.locator('#guest').isHidden());
await w.click('#tabs button:has-text("Schermate")');await wait();await w.click('button:has-text("Rimetti tutto")');await wait(900);ok('ripristino',await w.locator('#peek h1').textContent()==='Buon Natale'&&cfg().homeImage===''&&cfg().homePos==='basso');
await row('Sfondo').scrollIntoViewIfNeeded();
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)})
