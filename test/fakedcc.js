// Finto digiCamControl per le prove: stessi indirizzi, foto JPG vere scritte su disco.
const http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const dir=process.argv[2]; const mode=process.argv[3]||'ok';
if(!fs.existsSync(dir+'/l0.jpg')){fs.mkdirSync(dir,{recursive:true});
execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i','testsrc2=s=1056x704:r=12:d=2','-start_number','0',dir+'/l%d.jpg']);
execFileSync('ffmpeg',['-loglevel','error','-f','lavfi','-i','testsrc2=s=5184x3456:r=1:d=1','-frames:v','1',dir+'/big.jpg']);}
let folder='',live=false,n=0,i=0;const log=[];
http.createServer((q,r)=>{const u=new URL(q.url,'http://x');const cmd=u.searchParams.get('CMD'),slc=u.searchParams.get('slc');
 // come quello vero: Content-Length scritto due volte
 const ok=(b='OK')=>{b=Buffer.from(b);q.socket.end(Buffer.concat([Buffer.from(`HTTP/1.1 ${r.statusCode} OK\r\nContent-Length: ${b.length}\r\nContent-Type: x\r\nContent-Length: ${b.length}\r\n\r\n`),b]))};
 const shoot=()=>{const f=path.join(folder,`IMG_${++n}.JPG`);const b=fs.readFileSync(dir+'/big.jpg');setTimeout(()=>{fs.writeFileSync(f,b.subarray(0,b.length/2|0));setTimeout(()=>fs.appendFileSync(f,b.subarray(b.length/2|0)),300)},700)};
 if(u.pathname==='/log')return ok(JSON.stringify(log));
 if(cmd||slc)log.push(cmd||slc+' '+u.searchParams.get('param1'));
 if(u.pathname==='/session.json')return ok('{}');
 if(u.pathname==='/liveview.jpg'){if(!live){r.statusCode=404;return ok('')}return ok(fs.readFileSync(`${dir}/l${(i++)%24}.jpg`))}
 if(cmd==='LiveViewWnd_Show')live=true; if(cmd==='LiveViewWnd_Hide')live=false;
 if(cmd==='LiveView_Capture'&&mode==='ok')shoot();
 if(slc==='set'&&u.searchParams.get('param1')==='session.folder')folder=u.searchParams.get('param2');
 if(slc==='list')return ok(fs.existsSync(dir+'/nocam')?'OK':fs.existsSync(dir+'/noweb')?'<html>':'\n'); if(/^capture/i.test(slc||''))shoot();
 ok();}).listen(5513);
