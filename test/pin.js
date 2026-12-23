const {_electron}=require('playwright');const fs=require('fs');const D=process.env.T+'/d5';fs.rmSync(D,{recursive:true,force:true});
(async()=>{const app=await _electron.launch({executablePath:process.env.T+'/dist/NookBooth-linux-x64/NookBooth',args:['--no-sandbox'],env:{...process.env,NOOKBOOTH_DIR:D}});
const w=await app.firstWindow();w.on('pageerror',e=>console.log('ERR',e.message));await w.waitForSelector('#camStatus.ok');
const tap=async(k,n=1)=>{for(let i=0;i<n;i++)await w.evaluate(k=>[...document.querySelectorAll('.pad button')].find(b=>b.textContent===k).click(),k);await w.waitForTimeout(230)};
const seq=async(s,n)=>{for(const k of s)await tap(k,n)};
const go=async(name,f)=>{await w.click('#start');await w.click('#exit');await f();await w.waitForSelector('#operator:not([hidden])',{timeout:4000});console.log('ok',name)};
await go('normale',()=>seq('1234'));await go('ogni tocco letto due volte',()=>seq('1234',2));await go('cifra di troppo',()=>seq('11234'));
await go('sbagliato e poi giusto',async()=>{await seq('9999');await w.waitForTimeout(1700);console.log(await w.textContent('#screen h2'));await seq('1234')});
await go('sbagliato e subito giusto',()=>seq('9871234'));await go('tasto C',async()=>{await seq('12');await tap('C');await seq('1234')});await go('tastiera',()=>w.keyboard.type('1234'));
await w.click('#start');await w.click('#exit');await seq('4321');console.log('PIN errato resta chiuso:',await w.isHidden('#operator'));await app.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)})
