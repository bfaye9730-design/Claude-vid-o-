const {chromium}=require('playwright');const fs=require('fs');
const [,,mode,a,b,out]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>/error/i.test(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8123/index.html');await p.waitForFunction('window.ready',null,{timeout:90000});
fs.mkdirSync(out,{recursive:true});
const L=mode=='at'?a.split(',').map(Number):Array.from({length:b-a},(_,i)=>+a+i);
for(const x of L){const t=mode=='at'?x:x/30;const f=`${out}/${mode=='at'?x.toFixed(2).padStart(5,'0'):String(x).padStart(5,'0')}.jpg`;if(mode!='at'&&fs.existsSync(f))continue;
await p.evaluate(t=>window.at(t),t);await p.screenshot({path:f,type:'jpeg',quality:93});}
await br.close()})()
