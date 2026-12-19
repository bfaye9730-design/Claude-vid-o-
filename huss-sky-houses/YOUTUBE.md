# HUSS — In this town, the richer you are, the higher you live

Video: `renders/huss-sky-houses.mp4` (1080x1920, 30 fps, ~81 s, English, subscribe CTA at the end)
Thumbnail: `renders/cover-9x16.png`

## YouTube Shorts

**Title**
```
In this town, the richer you are, the higher you live 🏙️ #shorts
```

**Description**
```
In this town, the richer you are, the higher you live... and I live in a wooden box next to the dump 😭 Then a golden mansion fell from the sky 👀 Subscribe for part 2!
#huss #inthistown #roblox #robloxstory #shorts
```

**Tags**
```
huss, in this town, roblox, roblox story, roblox animation, brainrot, rich vs poor, golden mansion, sky city, shorts
```

## TikTok (bonus)
```
In this town, the richer you are, the higher you live 🏙️ #huss #inthistown #roblox #robloxstory #fyp
```

## Script (voice: Fish Audio "This Town", model drama-3, tempo x1.2)

P1. In this town, the richer you are, the higher you live. Huss! Huss! Huss! You see, poor families live down here, in tiny wooden shacks. Normal families get a little tower, ten floors tops. Rich families live hundreds of floors up, with giant pools and private elevators. And the billionaires? Their houses are so high, they touch outer space. One of them has a pool floating next to the moon. And me? I'm Huss. My house is a wooden box next to the garbage dump.

P2. Every morning, rich kids ride glass elevators to school, while I climb a broken ladder just to reach the sidewalk. Huss! My best friend lives on floor two hundred. He has his own basketball court and a pet dinosaur. Last week he invited me up, but the guard took one look at my hoodie and threw me out. Ground people can't go above the clouds. Then one morning, the whole town started shaking. Boom! A giant golden mansion fell out of the sky, right next to my box.

P3. Thousands of people came to stare, but nobody dared to go inside. Then I saw it. A tiny golden key, right in front of my door. Huss! I picked it up, and the mansion doors opened. A giant screen lit up. New owner identified. My face was on every screen in town. Even the billionaires in space could see me. Then the voice said: the last owner didn't fall. He was pushed. And every mansion above the clouds started coming down, straight at me. Subscribe, or you'll never know what happens next!

## Rebuild
```
python3 tools/build.py "TITLE"          # injects words + duration into index.html
python3 tools/audio.py && ffmpeg -y -i assets/audio/mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ac 2 -t <DUR> assets/audio/mix.wav
python3 -m http.server 8765 &           # then:
node tools/snap.js snaps shots          # one snapshot per shot
node tools/render.js frames 0 1         # all frames -> ffmpeg -framerate 30 -i frames/f%05d.jpg -i assets/audio/mix.wav ...
```
