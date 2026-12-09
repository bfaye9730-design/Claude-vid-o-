#!/bin/bash
# usage: interp.sh k  -> i_Tk.mkv covering src [2k, 2k+2) at 120 fps
k=$1; S=$((2*k))
ffmpeg -v error -y -ss $S -t 2.15 -i src/source.mp4 -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -frames:v 240 -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p i_T$k.mkv
