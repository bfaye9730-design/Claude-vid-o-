#!/bin/bash
# start:dur:name
run(){ s=$1; d=$2; n=$3; ss=$(python3 -c "print(max(0,$s-0.3))"); pre=$(python3 -c "print($s-max(0,$s-0.3))"); t=$(python3 -c "print($d+0.6)")
ffmpeg -v error -y -ss $ss -t $t -i src/source.mp4 -an -vf "minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,trim=start=$pre:duration=$d,setpts=PTS-STARTPTS" -c:v libx264 -crf 14 -preset fast -g 30 i_$n.mkv && echo done $n; }
export -f run
printf "%s\n" "1.2 2 F0" "3.2 2 F1" "5.2 2 F2" "7.2 2 F3" "9.2 2 F4" "25.8 2 B0" "27.8 1 B1" "29.4 1.8 B2" | xargs -P 4 -L 1 bash -c 'run $0 $1 $2'
