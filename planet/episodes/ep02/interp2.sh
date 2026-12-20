#!/bin/bash
mk() { ffmpeg -v error -y -ss $2 -i src/source.mp4 -t $3 -an -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p i_$1.mkv && echo "done $1"; }
export -f mk
printf "%s\n" "W2 9.20 1.84" "W3 11.0 1.55" "C1 12.58 1.76" "C2 14.3 1.67" | xargs -P 4 -L 1 bash -c 'mk $0 $1 $2'
