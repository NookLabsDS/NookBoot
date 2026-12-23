const {_electron}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');const {spawn,execFileSync}=require('child_process');
const T=process.env.T,home=T+'/data',S=T+'/shots';fs.rmSync(home,{recursive:true,force:true});fs.mkdirSync(S,{recursive:true});
const get=(u,h={})=>new Promise((a,b)=>http.get(u,{headers:h},r=>{const p=[];r.on('data',d=>p.push(d));r.on('end',()=>a({s:r.statusCode,h:r.headers,b:Buffer.concat(p)}))}).on('error',b));
(async()=>{
 const app=await _electron.launch({executablePath:process.env.T+'/dist/NookBooth-linux-x64/NookBooth',args:['--no-sandbox','--use-fake-device-for-media-stream'],env:{...process.env,NOOKBOOTH_DIR:home,NOOKBOOTH_TEST:'1'}});
 const w=await app.firstWindow();w.on('console',m=>console.log('  [c]',m.type(),m.text()));w.on('pageerror',e=>console.log('  [ERR]',e.message));
 await w.waitForSelector('#camStatus.ok',{timeout:20000});
 const shot=n=>w.screenshot({path:`${S}/${n}.png`});const tab=async t=>{await w.click(`#tabs button:has-text("${t}")`);await w.waitForTimeout(900)};
 await w.waitForTimeout(600);await shot('01-evento');
 for(const f of ['Conto alla rovescia','Tra uno scatto','Durata video'])  await w.locator('.f',{hasText:f}).locator('input').fill(f=='Durata video'?'3':'1').then(()=>w.keyboard.press('Tab'));
 for(const [t,n] of [['Fotocamera','02-camera'],['Grafica','03-grafica'],['Stampa','05-stampa'],['QR','06-qr']]){await tab(t);await shot(n)}
 await tab('Sfondo verde');await w.locator('.f',{hasText:'Attivo'}).locator('input').check();await w.waitForTimeout(700);await shot('04-verde');
 await w.click('#start');await w.waitForTimeout(700);await shot('10-home');
 await w.click('#screen button:text-is("Foto")');await w.waitForSelector('text=Scegli il formato');await shot('11-formato');
 await w.click('.cards button >> nth=0');await w.waitForSelector('text=Dove vuoi');await shot('12-sfondo');
 await w.click('.cards button >> nth=0');await w.waitForTimeout(500);await shot('13-conto');
 await w.waitForSelector('.review',{timeout:40000});await w.waitForTimeout(500);await shot('14-review');
 const url=await w.getAttribute('.qrs','data-url');console.log('url',url);
 let p=await get(url);console.log('pagina',p.s,(p.b.toString().match(/<article>/g)||[]).length,'file');
 const f=await get(url.replace('/s/','/f/')+'/0?d=1');console.log('file',f.s,f.h['content-type'],f.h['content-disposition'],f.b.length);
 for (const bad of ['/s/xxx','/f/xxx/0','/../../etc/passwd','/f/'+url.split('/s/')[1]+'/99'])console.log('negato',(await get(new URL(url).origin+bad)).s);
 await w.click('text=Bianco e nero');await w.waitForTimeout(1500);await shot('15-bn');
 await w.click('.doprint');await w.waitForTimeout(1200);await shot('16-stampa');
 await w.click('text=Rifai');await w.waitForSelector('text=Scegli il formato');await w.click('text=Annulla');
 for(const m of ['GIF','Boomerang','Video']){await w.click(`.big button:has-text("${m}")`);await w.waitForSelector('text=Dove vuoi');await w.click('.cards button >> nth=1');await w.waitForSelector('.review',{timeout:60000});await w.waitForTimeout(900);await shot('20-'+m);
  const u=await w.getAttribute('.qrs','data-url');const x=await get(u.replace('/s/','/f/')+'/0',{Range:'bytes=0-1'});console.log(m,x.s,x.h['content-type'],x.h['content-range']);
  if(m=='Video'){await w.click('text=Fine');await w.waitForSelector('.home',{timeout:9000})}else{await w.click('text=Fine');await w.waitForSelector('.home',{timeout:9000})}}
 await w.click('text=Guarda gli scatti');await w.waitForTimeout(900);await shot('21-galleria');await w.click('text=Indietro');
 for(let i=0;i<5;i++)await w.click('#corner');await w.waitForSelector('.pad');for(const k of '1234')await w.click(`.pad button:text-is("${k}")`);
 await w.waitForSelector('#operator:not([hidden])');console.log('uscita con PIN ok');await tab('Scatti');await shot('22-scatti');
 // tutti i formati + PDF
 const pdf=await w.evaluate(async()=>{const R=await import('./render.js');const C=(await booth.info()).cfg;const im=await R.backdrop('mare');const o={};for(const k in R.LAYOUTS){const c=(await R.compose(k,[im],C)).print;o[k]=c.toDataURL('image/jpeg',.8)}const c=(await R.compose('griglia',[im],C)).print;return{o,pdf:Array.from(new Uint8Array(await booth.printPdf(await R.jpg(R.toPortrait(c)))))}});
 for(const k in pdf.o)fs.writeFileSync(`${S}/l-${k}.jpg`,Buffer.from(pdf.o[k].split(',')[1],'base64'));fs.writeFileSync(S+'/print.pdf',Buffer.from(pdf.pdf));
 // reflex simulata
 for(const mode of ['ok','nolive']){
  const d=spawn('node',['test/fakedcc.js',T+'/dcc',mode],{stdio:'inherit'});await new Promise(r=>setTimeout(r,3500));
  await tab('Sfondo verde');await w.locator('.f',{hasText:'Attivo'}).locator('input').uncheck();
  await tab('Fotocamera');await w.locator('.f',{hasText:'Sorgente'}).locator('select').selectOption('demo');await w.waitForTimeout(400);await w.locator('.f',{hasText:'Sorgente'}).locator('select').selectOption('dslr');
  await w.waitForSelector('#camStatus.ok:has-text("Macchina collegata")',{timeout:15000});await w.waitForTimeout(1200);await shot('30-dslr-'+mode);
  await w.click('#start');await w.click('#screen button:text-is("Foto")');await w.click('.cards button >> nth=0');const t=Date.now();await w.waitForSelector('.review',{timeout:90000});console.log(mode,'3 foto reflex in',Date.now()-t,'ms');await w.waitForTimeout(400);await shot('31-dslr-'+mode);
  console.log((await get('http://127.0.0.1:5513/log')).b.toString());
  await w.keyboard.press('Escape');await w.keyboard.type('1234');await w.waitForSelector('#operator:not([hidden])');d.kill();
  if(mode=='nolive'){await w.waitForTimeout(500);await w.click('#start');await w.click('#screen button:text-is("Foto")');await w.click('.cards button >> nth=1');await w.waitForSelector('.review, h2:has-text("Lo scatto non")',{timeout:60000}).catch(()=>{});await shot('32-staccata');console.log('macchina staccata:',await w.textContent('#toast'))}
 }
 await app.close();
})().catch(e=>{console.error('FAIL',e.message);require('child_process').execSync('pkill -f fakedcc; pkill -f dist/electron; true');process.exit(1)});
