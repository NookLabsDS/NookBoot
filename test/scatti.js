// Scheda Scatti: la foto si apre, si passa alle altre, si cestina con due tocchi.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d16';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.mkdirSync(T+'/l',{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:2,fx:false,sharePort:8145,countdown:1,nextCountdown:1,cheeseAt:1,pin:'',layouts:['singola'],reviewSeconds:10}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud16',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};
const w=await app.firstWindow();w.setDefaultTimeout(9000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');const wait=n=>w.waitForTimeout(n||500);
await w.click('#start');for(let i=0;i<2;i++){await w.click('#screen button:text-is("Foto")');await w.waitForSelector('.review .qrs img',{timeout:20000});await w.click('#screen button:text-is("Fine")');await w.waitForSelector('#screen button:text-is("Foto")')}
await w.click('#exit');await wait();await w.click('#tabs button:has-text("Scatti")');await wait();ok('due scatti',await w.locator('.shots .open').count()===2);
await w.locator('.shots .open').first().click();await w.waitForSelector('.qr1 img');ok('si apre grande con QR e stampa',await w.locator('.big1 img').evaluate(x=>x.clientWidth>500)&&await w.locator('.side1 button:text-is("Stampa")').count()===1);await w.screenshot({path:T+'/l/g1.png'});
const src=()=>w.locator('.big1 img').getAttribute('src');const a=await src();await w.click('.side1 button:has-text("Dopo")');await wait();ok('passa alla foto dopo',a!==await src());
await w.click('.side1 button:has-text("Cestina")');await wait();ok('il primo tocco non cestina',JSON.parse(fs.readFileSync(D+'/Eventi/'+fs.readdirSync(D+'/Eventi')[0]+'/scatti.json')).length===2);
await wait(9000);ok('resta aperta',await w.locator('.big1 img').isVisible()&&await w.locator('#guest').isHidden());
await w.click('.side1 .shut');ok('si chiude',await w.locator('#picker').isHidden());
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})
