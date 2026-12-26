<!doctype html>
<html lang="ja" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>__TITLE__</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <script type="importmap">
      { "imports": { "three": "./assets/vendor/three/build/three.module.js", "three/addons/": "./assets/vendor/three/addons/" } }
    </script>
    <style>
      @font-face { font-family: "Montserrat"; src: url("assets/fonts/Montserrat.woff2") format("woff2"); font-weight: 100 900; }
    </style>
    <link rel="stylesheet" href="assets/fonts/mr.css" />
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #000; }
      #root { position: relative; width: 100%; height: 100%; overflow: hidden; font-family: "MR", "Montserrat", sans-serif; }
      .clip { position: absolute; inset: 0; overflow: hidden; }
      #gl { display: block; width: 1080px; height: 1920px; }
      /* SailorBlox caption: 2-4 lowercase words, rounded bold white, soft shadow, upper third */
      #cap { position: absolute; left: 50px; width: 980px; top: 1660px; text-align: center; font-weight: 900; font-size: 70px; line-height: 1.2;
         color: #fff; -webkit-text-stroke: 12px #1a1a1a; paint-order: stroke fill; text-shadow: 0 6px 14px rgba(0,0,0,0.45); }
      #hook { position: absolute; left: 50%; top: 250px; width: 1000px; text-align: center; transform-origin: 50% 50%; font-weight: 900; font-size: 92px; line-height: 1.18; color: #fff;
         -webkit-text-stroke: 16px #1a1a1a; paint-order: stroke fill; text-shadow: 0 8px 18px rgba(0,0,0,0.5); }
      #hook b { color: #ffe14d; font-size: 118px; }
      #cta { position: absolute; left: 50%; top: 1360px; width: 1000px; text-align: center; transform-origin: 50% 50%; opacity: 0; }
      #cta .c1 { display: inline-block; background: #e52b2b; color: #fff; font-weight: 900; font-size: 66px; padding: 22px 46px; border-radius: 60px; box-shadow: 0 10px 0 #9c1414, 0 16px 30px rgba(0,0,0,0.35); }
      #cta .c2 { margin-top: 34px; color: #fff; font-weight: 900; font-size: 60px; -webkit-text-stroke: 12px #1a1a1a; paint-order: stroke fill; }
      /* Roblox chat bubble */
      .bub { position: absolute; left: 0; top: 0; transform-origin: 50% 100%; opacity: 0; }
      .bub .b { background: rgba(255,255,255,0.96); color: #111; font-weight: 800; border-radius: 34px; padding: 22px 36px; text-align: center;
         box-shadow: 0 8px 22px rgba(0,0,0,0.25); white-space: nowrap; }
      .bub .tail { position: absolute; left: 50%; bottom: -22px; margin-left: -20px; width: 0; height: 0; border-left: 20px solid transparent;
         border-right: 20px solid transparent; border-top: 24px solid rgba(255,255,255,0.96); }
      .xb { position: absolute; left: 0; top: 0; transform-origin: 50% 100%; opacity: 0; filter: drop-shadow(0 6px 10px rgba(0,0,0,0.35)); }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="__DUR__" data-width="1080" data-height="1920">
      <div id="world" class="clip" data-start="0" data-duration="__DUR__" data-track-index="0"><canvas id="gl" width="1080" height="1920"></canvas></div>
      <div id="bubbles" class="clip" data-start="0" data-duration="__DUR__" data-track-index="1"></div>
      <div id="caps" class="clip" data-start="0" data-duration="__DUR__" data-track-index="2"><div id="cap"></div><div id="hook"></div><div id="cta"></div></div>
      <div id="fx" class="clip" data-start="0" data-duration="__DUR__" data-track-index="3"><div id="flash"></div></div>
      <audio id="mix" src="assets/audio/mix.wav" data-start="0" data-duration="__DUR__" data-track-index="10" data-volume="1"></audio>
    </div>
    <script>
      window.EP = { LINES: __LINES__, DUR: __DUR__, THEME: __THEME__, CHARS: __CHARS__ };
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
