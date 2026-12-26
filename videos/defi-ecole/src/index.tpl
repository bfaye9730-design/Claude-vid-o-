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
      @font-face { font-family: "Patrick Hand"; src: url("assets/fonts/PatrickHand.ttf"); }
       @font-face { font-family: "Montserrat"; src: url("assets/fonts/Montserrat.ttf"); font-weight: 100 900; }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
      #root { position: relative; width: 100%; height: 100%; overflow: hidden; font-family: "Montserrat", sans-serif; }
      .clip { position: absolute; inset: 0; overflow: hidden; }
      #gl { display: block; width: 1080px; height: 1920px; }
      /* SailorBlox caption: 2-4 lowercase words, rounded bold white, soft shadow, upper third */
      #cap { position: absolute; left: 60px; width: 960px; top: 500px; text-align: center; font-weight: 800; font-size: 66px; line-height: 1.15;
        color: #fff; letter-spacing: 0.01em; -webkit-text-stroke: 7px rgba(20,20,28,0.55); paint-order: stroke fill; text-shadow: 0 0 3px rgba(0,0,0,0.9), 0 3px 8px rgba(0,0,0,0.7), 0 0 18px rgba(0,0,0,0.35); }
      /* Roblox chat bubble */
      .bub { position: absolute; left: 0; top: 0; transform-origin: 50% 100%; opacity: 0; }
      .bub .b { background: rgba(255,255,255,0.96); color: #111; font-weight: 800; border-radius: 34px; padding: 22px 36px; text-align: center;
        box-shadow: 0 8px 22px rgba(0,0,0,0.25); white-space: nowrap; }
      .bub .tail { position: absolute; left: 50%; bottom: -22px; margin-left: -20px; width: 0; height: 0; border-left: 20px solid transparent;
        border-right: 20px solid transparent; border-top: 24px solid rgba(255,255,255,0.96); }
      #cap.k { color: #ffd84a; }
      #tag { position: absolute; left: 50%; top: 350px; transform-origin: 50% 50%; background: rgba(13,18,48,0.94); color: #fff; font-weight: 900; font-size: 62px; padding: 20px 42px;
        border-radius: 26px; border: 6px solid #fff; white-space: nowrap; opacity: 0; letter-spacing: 0.01em; }
      #hud { position: absolute; left: 50%; top: 150px; transform: translateX(-50%); display: flex; align-items: center; gap: 26px; background: #fff; border-radius: 44px; padding: 14px 34px; opacity: 0; box-shadow: 0 8px 22px rgba(0,0,0,.22); }
      #hud b { font-weight: 900; font-size: 92px; line-height: 1; color: #22264a; min-width: 120px; text-align: center; }
      #hud span { font-weight: 900; font-size: 34px; color: #22264a; display: block; margin-bottom: 8px; }
      #hud div { display: grid; grid-template-columns: repeat(10, 34px); gap: 8px; } #hud i { width: 34px; height: 26px; border-radius: 8px; background: #ffc93c; } #hud i.x { background: #ff3b4e; opacity: .35; }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__" data-width="1080" data-height="1920">
      <div id="world" class="clip" data-start="0" data-duration="__DUR__" data-track-index="0"><canvas id="gl" width="1080" height="1920"></canvas></div>
      <div id="bubbles" class="clip" data-start="0" data-duration="__DUR__" data-track-index="1"></div>
      <div id="caps" class="clip" data-start="0" data-duration="__DUR__" data-track-index="2"><div id="hud"><b>20</b><section><span>ENCORE EN JEU</span><div><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></section></div><div id="tag"></div><div id="cap"></div></div>
      <div id="fx" class="clip" data-start="0" data-duration="__DUR__" data-track-index="3"><div id="flash"></div></div>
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

