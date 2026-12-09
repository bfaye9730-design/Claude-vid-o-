#!/bin/bash
run(){ s=$1; d=$2; n=$3; ss=$(python3 -c "print(max(0,$s-0.3))"); pre=$(python3 -c "print($s-max(0,$s-0.3))"); t=$(python3 -c "print($d+0.6)")
ffmpeg -v error -y -ss $ss -t $t -i src/source.mp4 -an -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,trim=start=$pre:duration=$d,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -preset fast -g 30 i_$n.mkv && echo done $n; }
export -f run
printf "%s\n" "0.8 2 A0" "2.8 2 A1" "4.8 2 A2" "6.8 2 A3" "8.8 2 A4" "10.8 1.2 A5" "13.2 1.3 A6" | xargs -P 4 -L 1 bash -c 'run $0 $1 $2'
