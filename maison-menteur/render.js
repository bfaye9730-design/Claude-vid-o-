// usage: node render.js snap t1,t2,... out.jpg   |   node render.js video out.mp4 [start end]
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = __dirname;
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise(r => server.listen(0, r)); const port = server.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
  p.on('pageerror', e => console.log('[pageerror]', e.message));
  await p.goto(`http://localhost:${port}/index.html`);
  await p.waitForFunction('window.READY === true', null, { timeout: 120000 });
  const mode = process.argv[2];
  if (mode === 'snap') {
    let ts; if (process.argv[3].startsWith('mids')) { const [a, z] = process.argv[3].slice(5).split('-').map(Number); const S = await p.evaluate('window.SHOTS'); const D = await p.evaluate('window.DURATION'); ts = []; for (let i = a; i <= Math.min(z, S.length - 1); i++) ts.push(+((S[i] + (S[i + 1] ?? D)) / 2).toFixed(2)); } else ts = process.argv[3].split(',').map(Number); const dir = path.join(ROOT, 'snaps'); fs.mkdirSync(dir, { recursive: true });
    const files = [];
    for (const t of ts) { const u = await p.evaluate(t => window.frameJPEG(t, 0.85), t); const f = path.join(dir, `s_${t.toFixed(2)}.jpg`); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); files.push(f); }
    const outF = process.argv[4] || path.join(dir, 'sheet.jpg');
    const cols = Math.min(files.length, 6);
    await new Promise(r => { const a = []; files.forEach(f => a.push('-i', f)); const ff = spawn('ffmpeg', ['-v', 'error', '-y', ...a, '-filter_complex', files.map((_, i) => `[${i}]scale=270:480,drawtext=fontfile=${ROOT}/fonts/Fredoka.ttf:text='${ts[i].toFixed(1)}':x=8:y=8:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(';') + ';' + files.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${files.length}:layout=${files.map((_, i) => `${(i % cols) * 270}_${Math.floor(i / cols) * 480}`).join('|')}${files.length === 1 ? '' : ''}`, outF], { stdio: 'inherit' }); ff.on('close', r); });
    console.log('sheet', outF);
  } else if (mode === 'video') {
    const outF = process.argv[3]; const dur = await p.evaluate('window.DURATION');
    const t0 = Number(process.argv[4] ?? 0), t1 = Number(process.argv[5] ?? dur);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', outF], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = Math.round((t1 - t0) * 30); const st = Date.now();
    for (let i = 0; i < N; i++) {
      const u = await p.evaluate(t => window.frameJPEG(t, 0.92), t0 + i / 30);
      if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log(`frame ${i}/${N}  ${((Date.now() - st) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', outF, ((Date.now() - st) / 1000).toFixed(0) + 's');
  }
  await b.close(); server.close();
})();
