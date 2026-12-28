#!/bin/bash
# tools/check.sh N OUTDIR — joins video N, then checks length, frame spacing, black frames, flashes, level; writes contact sheets
cd "$(dirname "$0")/.." || exit 1; n=$1; o=$2; f=renders/jp-kazoku-v$n.mp4
python3 tools/assemble.py "$n" || exit 1; ls -la $f
ffprobe -v error -count_packets -show_entries stream=codec_type,width,height,duration,nb_read_packets -of csv $f
ffprobe -v error -select_streams v -show_entries packet=pts -of csv=p=0 $f | tr -d , | sort -n | awk 'NR>1{c[$1-p]++}{p=$1}END{for(k in c)print "step",k,c[k]}'
ffmpeg -hide_banner -i $f -vf blackdetect=d=0.05 -af volumedetect -f null - 2>&1 | grep -E "black_start|_volume|rror" &
python3 tools/flash.py $f &
ffmpeg -v error -y -i $f -vf "fps=1/2,scale=200:-1,tile=8x4" -frames:v 1 "$o/c$n.png" &
for a in "20.55 a" "41.22 b"; do set -- $a; ffmpeg -v error -y -ss $1 -i $f -vf "scale=200:-1,tile=8x1" -frames:v 1 "$o/j$2.png" & done
wait
python3 - "$o" "$n" <<'P'
import sys; from PIL import Image
o, n = sys.argv[1:]; I = [Image.open(f"{o}/{k}.png").convert("RGB") for k in (f"c{n}", "ja", "jb")]
s = Image.new("RGB", (max(i.width for i in I), sum(i.height for i in I))); y = 0
for i in I: s.paste(i, (0, y)); y += i.height
s.save(f"{o}/sheet{n}.jpg", quality=88)
P
