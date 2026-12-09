<!doctype html>
<html lang="fr" data-resolution="portrait">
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
      #cap { position: absolute; left: 60px; width: 960px; top: 500px; text-align: center; font-weight: 800; font-size: 62px; line-height: 1.15;
        color: #fff; letter-spacing: 0.01em; text-shadow: 0 0 3px rgba(0,0,0,0.9), 0 4px 0 rgba(0,0,0,0.75), 0 0 18px rgba(0,0,0,0.4); -webkit-text-stroke: 2px rgba(0,0,0,0.55); paint-order: stroke fill; }
      #cap .y { color: #ffd400; }
      .bub { position: absolute; left: 0; top: 0; transform-origin: 50% 100%; opacity: 0; }
      .bub .b { background: rgba(255,255,255,0.96); color: #111; font-weight: 800; border-radius: 34px; padding: 22px 36px; text-align: center;
        box-shadow: 0 8px 22px rgba(0,0,0,0.25); white-space: nowrap; }
      .bub .tail { position: absolute; left: 50%; bottom: -22px; margin-left: -20px; width: 0; height: 0; border-left: 20px solid transparent;
        border-right: 20px solid transparent; border-top: 24px solid rgba(255,255,255,0.96); }
      #flash { position: absolute; inset: 0; background: #ff1e3c; opacity: 0; }
      #sub { position: absolute; left: 860px; top: 820px; width: 170px; height: 200px; opacity: 0; transform-origin: 50% 50%; }
      #sub .av { position: absolute; left: 10px; top: 0; width: 150px; height: 150px; border-radius: 50%; background: radial-gradient(circle at 50% 38%, #f2c8a0 0 28%, transparent 29%), radial-gradient(circle at 50% 105%, #2a63d8 0 45%, transparent 46%), linear-gradient(#7fe3ff, #49b6ff);
        border: 7px solid #fff; box-shadow: 0 8px 24px rgba(0,0,0,0.45); }
      #sub .pl { position: absolute; left: 52px; top: 120px; width: 66px; height: 66px; border-radius: 50%; background: #ff2d55; color: #fff; font-weight: 900; font-size: 58px; line-height: 62px; text-align: center; border: 5px solid #fff; }
      #sub.ok .pl { background: #22c55e; font-size: 40px; line-height: 58px; }
      #hearts { position: absolute; inset: 0; }
      #hearts i { position: absolute; font-style: normal; font-size: 110px; opacity: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__" data-width="1080" data-height="1920">
      <div id="world" class="clip" data-start="0" data-duration="__DUR__" data-track-index="0"><canvas id="gl" width="1080" height="1920"></canvas></div>
      <div id="fx" class="clip" data-start="0" data-duration="__DUR__" data-track-index="1"><div id="flash"></div><div id="hearts"></div><div id="sub"><div class="av"></div><div class="pl">+</div></div></div>
      <div id="bubbles" class="clip" data-start="0" data-duration="__DUR__" data-track-index="2"></div>
      <div id="caps" class="clip" data-start="0" data-duration="__DUR__" data-track-index="3"><div id="cap"></div></div>
      <audio id="mix" src="assets/audio/mix.wav" data-start="0" data-duration="__DUR__" data-track-index="10" data-volume="1"></audio>
    </div>
    <script>
      window.EP = (function () {
        const W = __WORDS__;
        const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’]/g, "'").replace(/[^a-z0-9']/gi, "").toLowerCase();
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
