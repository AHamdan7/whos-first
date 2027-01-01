const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname+'/site';const srv=http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url);fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.jpg')?'image/jpeg':'text/html; charset=utf-8'});r.end(b)})}).listen(0);
(async()=>{const u='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch();const errs=[];
const jobs=(process.argv[2]||'lounge-dark,lounge-light,gallery-dark,gallery-light,terrace-dark,terrace-light').split(',');
await Promise.all(jobs.map(async j=>{const [l,m]=j.split('-');const p=await b.newPage({viewport:{width:1860,height:1000},colorScheme:m});p.on('pageerror',e=>errs.push(j+': '+e.message));p.on('console',c=>c.type()==='error'&&errs.push(j+': '+c.text()));
 await p.goto(u);await p.addStyleTag({content:'.picks{display:none}'});await p.click(`.seg [data-k=${l}]`);await p.waitForTimeout(+(process.argv[3]||3200));
 await (await p.$('.reel')).screenshot({path:`r/s-${j}.png`});await p.close()}));
await b.close();srv.close();console.log(errs.length?[...new Set(errs)].join('\n'):'no errors')})();
