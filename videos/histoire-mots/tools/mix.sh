# tools/mix.sh — voice (+0.15 s) + piano bed at 16 % + sfx with a fade-out, loudness -14 LUFS -> assets/audio/mix.wav
# usage: bash tools/mix.sh   (reads DUR from tools/timing.json)
DUR=$(python3 -c "import json;print(json.load(open('tools/timing.json'))['DUR'])")
FADE=$(python3 -c "print(round($DUR-1.5,2))")
ffmpeg -v error -y -i vo/vo.wav -i assets/audio/piano.wav -i assets/audio/sfx.wav -filter_complex \
 "[0]adelay=150|150,apad=pad_dur=1[v];[1]volume=0.16,afade=t=out:st=$FADE:d=1.5[m];[2]volume=0.5[s];[v][m][s]amix=inputs=3:duration=first:normalize=0,atrim=0:$DUR,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100" \
 assets/audio/mix.wav && echo "mix ok ($DUR s)"

