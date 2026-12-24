// Macchina assente, occupata, comandi spenti: messaggio giusto e collegamento da solo quando compare.
const fs=require('fs'),{spawn}=require('child_process');const T=process.env.T,D=T+'/dcc';process.env.NOOKBOOTH_TEST='1';const {DccCamera}=require('../lib/camera.js');
const sl=ms=>new Promise(r=>setTimeout(r,ms));(async()=>{fs.mkdirSync(D,{recursive:true});fs.writeFileSync(D+'/nocam','');const p=spawn('node',['test/fakedcc.js',D,'ok']);await sl(4000);let n=0;
const c=new DccCamera({onFrame:()=>n++,onStatus:s=>console.log(s.state,'|',s.text)});const o={port:5513,folder:T+'/orig'};
for(const u of ['','FINE','P|dslrBooth\nFINE','D|USBPrint|Canon SELPHY\nFINE','D|WPD|Canon EOS 1200D\nP|dslrBooth\nFINE','D|WPD|Canon EOS 1200D\nFINE']){process.env.NOOKBOOTH_USB=u;await c.start(o);await c.stop()}
fs.rmSync(D+'/nocam');fs.writeFileSync(D+'/noweb','');await c.start(o);await c.stop();fs.rmSync(D+'/noweb');fs.writeFileSync(D+'/nocam','');
console.log('primo collegamento:',await c.start(o));fs.rmSync(D+'/nocam');await sl(9500);console.log('da sola: live',c.live,'fotogrammi',n>10);const f=await c.capture({noAf:true});console.log('scatto',f.data.length>1000);const l=JSON.parse((await c.request('/log')).body),v=l.lastIndexOf('LiveView_NoProcess');
console.log('immagine originale, senza riquadro verde:',v>l.indexOf('LiveViewWnd_Show')&&v>0?'ok':'FAIL');await c.stop();p.kill();process.exit()})().catch(e=>{console.log('FAIL',e);process.exit(1)})
