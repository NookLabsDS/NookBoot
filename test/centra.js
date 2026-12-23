// Centratura di foto e scritta nei modelli: tasti e aggancio durante il trascinamento.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d15';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.mkdirSync(T+'/l',{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:2,fx:false,sharePort:8143,pin:''}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud15',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v,x)=>{console.log(v?'ok':'NO',n,v?'':JSON.stringify(x));if(!v)bad++};
const w=await app.firstWindow();w.setDefaultTimeout(8000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');
const wait=n=>w.waitForTimeout(n||600),cfg=()=>JSON.parse(fs.readFileSync(D+'/impostazioni.json')),M=id=>cfg().custom.find(x=>x.id===id);
const row=t=>w.locator('.f').filter({has:w.locator(`label:text-is("${t}")`)});
const drag=async(i,dx,dy,stop)=>{await w.locator('.board').scrollIntoViewIfNeeded();const b=await w.locator('.box').nth(i).boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;await w.mouse.move(x,y);await w.mouse.down();await w.mouse.move(x+dx,y+dy,{steps:6});if(stop)await stop();await w.mouse.up();await wait(200)};
const apri=async n=>{await w.click('#tabs button:has-text("Grafica")');await wait(800);await w.click(`.model:has(.pick:has-text("${n}")) .btn`);await wait()},salva=async()=>{await w.click('text=Salva modello');await wait(900)};
const g=L=>{const x=Math.min(...L.photos.map(b=>b.x)),y=Math.min(...L.photos.map(b=>b.y));return{x,y,r:Math.max(...L.photos.map(b=>b.x+b.w)),b:Math.max(...L.photos.map(b=>b.y+b.h))}};
await apri('Quattro foto');const n=await w.locator('.box').count();for(let i=0;i<n-1;i++)await drag(i,-25,-12);await drag(n-1,40,10);await row('Centra').locator('text=Tutto').click();await wait();await w.screenshot({path:T+'/l/e1.png'});await salva();
let L=M('griglia'),q=g(L);ok('foto al centro',Math.abs(q.x+q.r-L.w)<=2,q);ok('foto fra bordo e scritta',Math.abs(q.y+q.b-(L.text.y))<=L.h*.12,[q,L.text]);ok('scritta al centro e sotto le foto',Math.abs(2*L.text.x+L.text.w-L.w)<=2&&L.text.y>=q.b-1,L.text);
await apri('Foto singola');await row('Cornice').locator('.btn').first().click();await wait(300);await w.click('#picker .pick:has-text("Fiocchi")');await wait(1000);await w.locator('.box.txt').click({position:{x:20,y:20}});await row('Quante foto').locator('.pm').nth(1).click();await wait();
await row('Centra').locator('text=Le foto').click();await wait();await salva();L=M('singola');q=g(L);ok('con la cornice: centro dell\'apertura',Math.abs(q.x+q.r-2*L.hole.x-L.hole.w)<=2,[q,L.hole]);
await apri('Verticale');await row('Quante foto').locator('.pm').nth(1).click();await wait();const bw=await w.locator('.board').boundingBox();
await drag(0,-60,0);let vista=false;const bb=await w.locator('.box').nth(0).boundingBox();await drag(0,bw.x+bw.width/2-(bb.x+bb.width/2)+4,0,async()=>{vista=await w.locator('.guide.x').isVisible();await w.screenshot({path:T+'/l/e2.png'})});await salva();L=M('verticale');ok('aggancio al centro con la linea',vista&&Math.abs(2*L.photos[0].x+L.photos[0].w-L.w)<=1,L.photos[0]);
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
