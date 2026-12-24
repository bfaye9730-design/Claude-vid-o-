# tools/mix.sh — voice (+0.15 s) over the game-show bed + sfx (tools/party.py), loudness -14 LUFS -> assets/audio/mix.wav
DUR=$(python3 -c "import json;print(json.load(open('tools/timing.json'))['DUR'])")
ffmpeg -v error -y -i vo/vo.wav -i assets/audio/bed.wav -filter_complex \
 "[0]adelay=150|150,apad=pad_dur=1,volume=1.0[v];[1]volume=0.7[m];[v][m]amix=inputs=2:duration=longest:normalize=0,atrim=0:$DUR,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100" \
 assets/audio/mix.wav && echo "mix ok ($DUR s)"
