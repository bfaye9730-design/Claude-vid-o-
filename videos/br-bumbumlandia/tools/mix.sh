# tools/mix.sh — voice (+0.15 s) over the playful bed + thunder (tools/fun.py), loudness -14 LUFS -> assets/audio/mix.wav
DUR=$(python -c "import json;print(json.load(open('tools/timing.json'))['DUR'])")
ffmpeg -v error -y -i vo/vo.wav -i assets/audio/fun.wav -filter_complex \
 "[0]adelay=150|150,apad=pad_dur=1[v];[v][1]amix=inputs=2:duration=first:normalize=0,atrim=0:$DUR,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100" \
 assets/audio/mix.wav && echo "mix ok ($DUR s)"
