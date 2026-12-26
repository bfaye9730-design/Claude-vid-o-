# tools/rendu.sh <dossier-images> — rendu parallèle + assemblage -> renders/defi-anniversaire-2.mp4
set -e
DUR=$(python3 -c "import json;print(json.load(open('tools/timing.json'))['DUR'])")
N=${N:-4}; P=""; for i in $(seq 0 $((N-1))); do node tools/rendu.cjs "$1" $DUR $i/$N & P="$P $!"; done; for p in $P; do wait $p; done
ffmpeg -v error -y -framerate 30 -i "$1/%05d.jpg" -i assets/audio/mix.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -color_range tv -vf "scale=out_range=tv:out_color_matrix=bt709" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart -shortest renders/defi-anniversaire-2.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of csv=p=0 renders/defi-anniversaire-2.mp4
