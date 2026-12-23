const {_electron}=require('playwright');const fs=require('fs');const {execSync}=require('child_process');
(async()=>{for(const gl of [['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'],[]]){const D=process.env.T+'/d3';fs.rmSync(D,{recursive:true,force:true});fs.mkdirSync(D);
for(const chroma of [false,true]){fs.writeFileSync(D+'/impostazioni.json',JSON.stringify({chroma,countdown:1,videoSeconds:5,gallery:false}));
const app=await _electron.launch({executablePath:'node_modules/electron/dist/electron',args:['.','--no-sandbox','--use-fake-device-for-media-stream',...gl],env:{...process.env,NOOKBOOTH_DIR:D}});
const w=await app.firstWindow();w.on('pageerror',e=>console.log(e.message));await w.waitForSelector('#camStatus.ok');await w.click('#start');await w.click('#screen button:text-is("Video")');if(chroma)await w.click('.cards button >> nth=0');
await w.waitForSelector('.review video',{timeout:30000});const f=execSync(`ls -t ${D}/Eventi/*/Video/*.mp4 | head -1`).toString().trim();const p=execSync(`ffprobe -v error -select_streams v -show_entries packet=pts_time -of csv=p=0 "${f}"`).toString().trim().split('\n');
console.log(gl.length?'gpu software':'default','verde',chroma,'fotogrammi',p.length,'ultimo',p.at(-1));await app.close()}}})().catch(e=>{console.log(e.message);process.exit(1)})
