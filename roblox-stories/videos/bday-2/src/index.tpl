<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>__TITLE__</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <script type="importmap">
      { "imports": { "three": "./assets/vendor/three/build/three.module.js", "three/addons/": "./assets/vendor/three/addons/" } }
    </script>
    <style>
      @font-face { font-family: "Montserrat"; src: url("assets/fonts/Montserrat.ttf"); font-weight: 100 900; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
      #root { position: relative; width: 100%; height: 100%; overflow: hidden; font-family: "Montserrat", sans-serif; }
      .clip { position: absolute; inset: 0; overflow: hidden; }
      #gl { display: block; width: 1080px; height: 1920px; }
      /* SailorBlox caption: 2-4 lowercase words, rounded bold white, soft shadow, upper third */
      #cap { position: absolute; left: 60px; width: 960px; top: 500px; text-align: center; font-weight: 700; font-size: 50px; line-height: 1.15;
        color: #fff; letter-spacing: 0.01em; text-shadow: 0 0 3px rgba(0,0,0,0.85), 0 3px 6px rgba(0,0,0,0.6), 0 0 18px rgba(0,0,0,0.35); }
      /* Roblox chat bubble */
      .bub { position: absolute; left: 0; top: 0; transform-origin: 50% 100%; opacity: 0; }
      .bub .b { background: rgba(255,255,255,0.96); color: #111; font-weight: 800; border-radius: 34px; padding: 22px 36px; text-align: center;
        box-shadow: 0 8px 22px rgba(0,0,0,0.25); white-space: nowrap; }
      .bub .tail { position: absolute; left: 50%; bottom: -22px; margin-left: -20px; width: 0; height: 0; border-left: 20px solid transparent;
        border-right: 20px solid transparent; border-top: 24px solid rgba(255,255,255,0.96); }
      /* rule made visible: the day that jumps from the giver to the receiver */
      .tag { position: absolute; left: 0; top: 0; opacity: 0; font-weight: 900; font-size: 56px; letter-spacing: 0.02em; white-space: nowrap; transform-origin: 50% 100%;
        text-shadow: 0 0 14px rgba(255,190,0,0.85), 0 4px 0 rgba(0,0,0,0.55), 0 0 3px #000; }

      /* ===== game board (HTML) ===== */
      #board { position: absolute; left: 60px; top: 120px; width: 960px; height: 1150px; border-radius: 44px; opacity: 0;
        background: radial-gradient(circle at 50% 45%, #ff8a3d 0%, #e8521f 45%, #b8300f 100%); box-shadow: 0 30px 60px rgba(40,0,60,0.55), inset 0 0 0 14px #ffc94a, inset 0 0 0 20px #9c2a0c; overflow: hidden; }
      #board .rays { position: absolute; inset: -400px; background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,0.10) 0deg 9deg, rgba(255,255,255,0) 9deg 18deg); }
      #board .bulbs { position: absolute; inset: 0; border-radius: 44px; background:
        radial-gradient(circle, #fff7c2 0 7px, rgba(255,240,150,0.0) 9px) 0 0 / 46px 46px; -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); padding: 26px; }
      #board .pill { position: absolute; left: 50%; top: 44px; transform: translateX(-50%); background: linear-gradient(#ff5a3c, #d8261a); color: #fff; font-weight: 900; font-size: 44px; letter-spacing: 0.04em;
        padding: 10px 34px; border-radius: 40px; border: 5px solid #ffe08a; white-space: nowrap; text-shadow: 0 3px 0 rgba(0,0,0,0.35); }
      #board .players { position: absolute; left: 50%; top: 132px; transform: translateX(-50%); display: flex; gap: 6px; align-items: center; background: rgba(40,10,0,0.55); padding: 10px 16px; border-radius: 30px; }
      #board .pl { width: 30px; height: 30px; border-radius: 9px; background: #ffd23f; position: relative; box-shadow: inset 0 -4px 0 rgba(0,0,0,0.18); }
      #board .pl::before { content: ""; position: absolute; left: 7px; top: 10px; width: 5px; height: 6px; background: #222; border-radius: 3px; box-shadow: 11px 0 0 #222; }
      #board .pl.x { background: #7a6a60; }
      #board .pl.x::after { content: ""; position: absolute; inset: -2px; background: linear-gradient(45deg, transparent 40%, #ff2a2a 40% 60%, transparent 60%), linear-gradient(-45deg, transparent 40%, #ff2a2a 40% 60%, transparent 60%); }
      #board .cnt { color: #fff; font-weight: 900; font-size: 34px; margin-left: 10px; min-width: 44px; text-align: center; }
      #board .mode { position: absolute; left: 0; right: 0; top: 220px; bottom: 150px; display: none; }
      .cal { position: absolute; left: 50%; top: 60px; width: 520px; height: 560px; margin-left: -260px; background: #fff; border-radius: 40px; box-shadow: 0 18px 0 #d8d2cc, 0 30px 40px rgba(0,0,0,0.35); overflow: hidden; transform-origin: 50% 0; }
      .cal .top { height: 150px; background: linear-gradient(#ff4a3a, #e2231a); color: #fff; font-weight: 900; font-size: 74px; text-align: center; line-height: 150px; letter-spacing: 0.03em; }
      .cal .num { font-weight: 900; font-size: 300px; color: #1d1d22; text-align: center; line-height: 400px; letter-spacing: -0.04em; }
      .cal .rings { position: absolute; top: -26px; left: 0; right: 0; height: 60px; }
      .cal .xs { position: absolute; inset: 0; }
      .cal .xs i { position: absolute; left: 50%; top: 50%; width: 600px; height: 34px; margin: -17px 0 0 -300px; background: #ff1f1f; border-radius: 18px; box-shadow: 0 4px 0 #a00; transform-origin: 50% 50%; }
      .big { position: absolute; left: 0; right: 0; text-align: center; color: #fff; font-weight: 900; text-shadow: 0 6px 0 rgba(90,20,0,0.55); }
      .ring { position: absolute; left: 50%; top: 40px; width: 560px; height: 560px; margin-left: -280px; }
      .phone { position: absolute; left: 50%; top: 10px; width: 440px; height: 800px; margin-left: -220px; border-radius: 56px; background: #111; box-shadow: 0 0 0 10px #2a2a2e, 0 30px 50px rgba(0,0,0,0.45); overflow: hidden; }
      .hand { position: absolute; width: 120px; height: 150px; }
      #arrow { position: absolute; opacity: 0; }
      #conf { position: absolute; inset: 0; }
      #conf i { position: absolute; width: 18px; height: 30px; border-radius: 4px; }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__" data-width="1080" data-height="1920">
      <div id="world" class="clip" data-start="0" data-duration="__DUR__" data-track-index="0"><canvas id="gl" width="1080" height="1920"></canvas></div>
      <div id="bubbles" class="clip" data-start="0" data-duration="__DUR__" data-track-index="1"></div>
      <div id="ui" class="clip" data-start="0" data-duration="__DUR__" data-track-index="4"><div id="conf"></div><div id="board"><div class="rays"></div><div class="bulbs"></div><div class="pill">BIRTHDAY CHALLENGE</div><div class="players" id="players"></div><div id="modes"></div></div><div id="arrow"></div></div>
      <div id="caps" class="clip" data-start="0" data-duration="__DUR__" data-track-index="2"><div id="cap"></div></div>
      <div id="fx" class="clip" data-start="0" data-duration="__DUR__" data-track-index="5"><div id="flash"></div></div>
      <audio id="mix" src="assets/audio/mix.wav" data-start="0" data-duration="__DUR__" data-track-index="10" data-volume="1"></audio>
    </div>
    <script>
      window.EP = (function () {
        const W = __WORDS__;
        // accents removed so cue("deja") matches "déjà" (FR/ES/PT...). cue words: lowercase, no accents, no punctuation.
        const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'").replace(/[^a-z0-9']/gi, "").toLowerCase();
        function cue(word, n) { n = n || 1; let k = 0; for (const w of W) if (norm(w.w) === word && ++k === n) return w.s; throw new Error("cue " + word + " " + n); }
        return { W, cue, DUR: __DUR__ };
      })();
      window.__hf = window.__hf || {};
      window.__hf.buildReady = window.__hf.buildReady || {};
      window.__hf.buildReady["sb-3d"] = new Promise((r) => (window.__sceneReady = r));
      const tl = gsap.timeline({ paused: true });
      tl.set({}, {}, window.EP.DUR);
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
    <script type="module" src="assets/ep.js"></script>
  </body>
</html>
