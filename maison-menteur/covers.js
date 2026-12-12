const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const R=__dirname;const T={'.js':'text/javascript','.html':'text/html','.ttf':'font/ttf'};
const sv=http.createServer((q,r)=>{const p=path.join(R,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(p)]||'application/octet-stream'});r.end(d)})});
(async()=>{await new Promise(r=>sv.listen(0,r));const port=sv.address().port;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();await p.goto(`http://localhost:${port}/index.html`);await p.waitForFunction('window.READY===true');
const u=await p.evaluate(t=>{window.CLEAN=1;return window.frameJPEG(t,0.95)},+process.argv[2]);fs.writeFileSync(path.join(R,'renders/cover_bg.jpg'),Buffer.from(u.split(',')[1],'base64'));
for(const [h,n] of [[1440,'couverture-3x4.png'],[1920,'couverture-9x16.png']]){const q=await b.newPage({viewport:{width:1080,height:h}});await q.goto(`http://localhost:${port}/cover.html?h=${h}&img=renders/cover_bg.jpg`);await q.waitForFunction('window.DONE===1');await q.locator('#c').screenshot({path:path.join(R,'renders',n)});}
await b.close();sv.close();})();
