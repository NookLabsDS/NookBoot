// Schermata finale: "Scatta nuova foto" tiene lo scatto, "Rifai" lo cancella solo dopo la conferma.
const {_electron}=require('playwright');const fs=require('fs');const T=process.env.T,D=T+'/d27';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});fs.mkdirSync(T+'/l',{recursive:true});
fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({look:8,fx:false,sharePort:8157,countdown:1,pin:'',layouts:['singola'],printOn:true,wifiSsid:'Festa',theme:'natale',background:'stock:sfondi/legno',decor:'nessuna'}));
(async()=>{const app=await _electron.launch({executablePath:T+'/u/build/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D,NOOKBOOTH_TEST:'1',NOOKBOOTH_USERDATA:T+'/ud27',NOOKBOOTH_UPDATE_URL:'http://127.0.0.1:5998'}});
let bad=0;const ok=(n,v)=>{console.log(v?'ok':'NO',n);if(!v)bad++};const w=await app.firstWindow();w.setDefaultTimeout(20000);w.on('pageerror',e=>{bad++;console.log('ERR',e.message)});await w.waitForSelector('#camStatus.ok');
const n=()=>{try{return JSON.parse(fs.readFileSync(D+'/Eventi/Buon Natale/scatti.json')).length}catch{return 0}},B=t=>w.click(`#screen button:text-is("${t}")`),fine=()=>w.waitForSelector('.review .qrs img'),via=()=>w.waitForSelector('.review',{state:'detached'}),wait=t=>w.waitForTimeout(t||500);
await w.click('#start');await wait(900);await B('Foto');await fine();await wait();await w.screenshot({path:T+'/l/r1.png'});ok('uno scatto',n()===1);
await B('Scatta nuova foto');await via();await fine();await wait();ok('la prima resta',n()===2);
await B('Non ti piace? Rifai');await wait(300);await w.screenshot({path:T+'/l/r2.png'});ok('chiede conferma, niente cancellato',n()===2);
await B('No, tienila');await wait(300);ok('tenuta',n()===2&&await w.locator('.redo .link').count()===1);
await B('Non ti piace? Rifai');await B('Sì, cancella e rifai');await via();await wait(400);ok('cancellata',n()===1);await fine();await wait();ok('rifatta',n()===2);await B('Fine');
await w.waitForSelector('#screen button:text-is("Scansione")');await B('Boomerang');await fine();await wait();ok('boomerang',await w.locator('#screen button:text-is("Fai un altro boomerang")').count()===1);
console.log(bad?'FAIL '+bad:'TUTTO OK');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)})
