#!/bin/bash
# name start dur
run(){ ffmpeg -v error -y -ss $(python3 -c "print($2-0.3)") -t $(python3 -c "print($3+0.6)") -i src/source.mp4 -an -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,trim=start=0.3:duration=$3,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -preset fast -g 30 i_$1.mkv; }
run E0 49.3 2.0 & run E1 51.3 2.0 & run E2 53.3 2.0 & run E3 55.3 2.0 & run E4 57.3 0.9 & run S0 60.4 1.5 & run B0 62.5 2.2 &
wait; echo done
