<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" /><title>__TITLE__</title>
<script type="importmap">{ "imports": { "three": "./assets/vendor/three.module.js", "three/addons/": "./assets/vendor/addons/" } }</script>
<style>
@font-face { font-family: "Montserrat"; src: url("assets/fonts/Montserrat.ttf"); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; font-family: "Montserrat", sans-serif; }
#root { position: relative; width: 1080px; height: 1920px; overflow: hidden; }
.clip { position: absolute; inset: 0; overflow: hidden; }
#gl { display: block; width: 1080px; height: 1920px; }
#cap { position: absolute; left: 60px; width: 960px; top: 1090px; text-align: center; font-weight: 800; font-size: 60px; line-height: 1.15; color: #fff; letter-spacing: 0.01em; transform-origin: 50% 50%;
  text-shadow: 0 0 3px rgba(0,0,0,0.85), 0 3px 6px rgba(0,0,0,0.6), 0 0 18px rgba(0,0,0,0.35); }
.bub { position: absolute; left: 0; top: 0; transform-origin: 50% 100%; opacity: 0; }
.bub .b { background: rgba(255,255,255,0.96); color: #111; font-weight: 800; border-radius: 34px; padding: 22px 36px; font-size: 44px; text-align: center; box-shadow: 0 8px 22px rgba(0,0,0,0.25); white-space: nowrap; }
.bub .tail { position: absolute; left: 50%; bottom: -22px; margin-left: -20px; width: 0; height: 0; border-left: 20px solid transparent; border-right: 20px solid transparent; border-top: 24px solid rgba(255,255,255,0.96); }
#flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
#red { position: absolute; inset: 0; background: radial-gradient(ellipse at center, rgba(255,0,0,0) 40%, rgba(255,0,0,0.9) 100%); opacity: 0; }
#cta { position: absolute; left: 50%; top: 1330px; opacity: 0; display: flex; align-items: center; gap: 22px; transform-origin: 50% 50%; }
#cta .btn { background: #ff0033; color: #fff; font-weight: 900; font-size: 64px; padding: 26px 54px; border-radius: 22px; box-shadow: 0 10px 30px rgba(0,0,0,0.4); letter-spacing: 0.02em; white-space: nowrap; }
#cta.done .btn { background: #e9e9e9; color: #555; }
#cta .btn .y { display: none; } #cta.done .btn .y { display: inline; } #cta.done .btn .n { display: none; }
#bell { width: 112px; height: 112px; border-radius: 56px; background: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 30px rgba(0,0,0,0.4); transform-origin: 50% 10%; }
#hand { position: absolute; left: 0; top: 0; font-size: 110px; filter: drop-shadow(0 6px 8px rgba(0,0,0,0.4)); }
</style></head>
<body><div id="root">
<div class="clip"><canvas id="gl" width="1080" height="1920"></canvas></div>
<div class="clip" id="redw"><div id="red"></div></div>
<div class="clip" id="bubbles"></div>
<div class="clip"><div id="cap"></div></div>
<div id="cta"><div class="btn"><span class="n">SUBSCRIBE</span><span class="y">SUBSCRIBED ✓</span></div>
 <div id="bell"><svg width="64" height="64" viewBox="0 0 24 24"><path fill="#111" d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/></svg></div>
 <div id="hand"><svg width="110" height="130" viewBox="0 0 22 26"><path d="M8 1.5a1.6 1.6 0 0 1 3.2 0V10l1-.1a1.5 1.5 0 0 1 2.9.3l.9-.1a1.5 1.5 0 0 1 2.8.5l.6 0a1.5 1.5 0 0 1 2.6 1V17c0 4.5-3 8-7.5 8h-2c-2.4 0-4-1-5.3-3L2.3 16a1.7 1.7 0 0 1 2.6-2.1L8 16.5z" fill="#fff" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/></svg></div>
</div>
<div class="clip"><div id="flash"></div></div>
</div>
<script>window.EP = (function () { const W = __WORDS__;
 const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
 function cue(word, n) { n = n || 1; let k = 0; for (const w of W) if (norm(w.w) === word && ++k === n) return w.s; throw new Error("cue " + word + " " + n); }
 return { W, cue, DUR: __DUR__ }; })();</script>
<script type="module" src="assets/ep.js"></script>
</body></html>
