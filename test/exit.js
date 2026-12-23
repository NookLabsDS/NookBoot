const {_electron}=require('playwright');const fs=require('fs');const D=process.env.T+'/d4';fs.rmSync(D,{recursive:true,force:true});
(async()=>{const app=await _electron.launch({executablePath:process.env.T+'/dist/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D}});
const w=await app.firstWindow();w.on('pageerror',e=>console.log('ERR',e.message));await w.waitForSelector('#camStatus.ok');console.log(await w.textContent('#exitHint'));
const out=async()=>{await w.waitForSelector('#operator:not([hidden])',{timeout:5000});console.log('uscito, tutto schermo:',await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isKiosk()))};
const pin=async()=>{for(const k of '1234')await w.click(`.pad button:text-is("${k}")`)};
await w.click('#start');await w.waitForTimeout(500);await w.screenshot({path:process.env.T+'/shots/e1.png'});await w.click('#exit');await w.waitForTimeout(200);await w.screenshot({path:process.env.T+'/shots/e2.png'});await pin();await out();
await w.click('#start');await w.click('#screen button:text-is("Foto")');await w.waitForSelector('text=Scegli il formato');await w.click('#exit');await pin();await out();
await w.click('#start');await w.click('#screen button:text-is("GIF")');await w.waitForTimeout(700);await w.keyboard.press('Escape');await w.keyboard.type('1234');await out();await w.waitForTimeout(6000);console.log('resta fuori:',await w.isVisible('#operator'));
await app.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
