# tools/mix.sh — voice only (no background music), +0.15 s offset, loudness -14 LUFS -> assets/audio/mix.wav
DUR=$(python3 -c "import json;print(json.load(open('tools/timing.json'))['DUR'])")
ffmpeg -v error -y -i vo/vo.wav -af "adelay=150|150,apad=pad_dur=1,atrim=0:$DUR,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100" assets/audio/mix.wav && echo "mix ok ($DUR s)"
