#!/bin/bash
# name start duration
mk() { ffmpeg -v error -y -i src/source.mp4 -ss $2 -t $3 -an -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -preset veryfast -crf 12 -pix_fmt yuv420p i_$1.mkv && echo "done $1"; }
export -f mk
printf "%s\n" "K 0.0 1.01" "M1 1.04 3.24" "M2 4.24 3.15" "W1 7.42 1.82" "W2 9.20 1.84" "W3 11.0 1.55" "C1 12.58 1.76" "C2 14.3 1.67" | xargs -P 8 -L 1 bash -c 'mk $0 $1 $2'
