# bash tools/look.sh <outdir> f1,f2,… : previews in 4 processes + contact sheet
O=$1; rm -rf $O; mkdir -p $O; IFS=, read -ra F <<< "$2"; for p in 0 1 2 3; do L=""; for i in "${!F[@]}"; do [ $((i%4)) = $p ] && L="$L,${F[$i]}"; done; [ -n "$L" ] && (timeout 110 node tools/frames.cjs $O ${L#,} | grep -v ' ms$' | grep -v ready) & done; wait
montage $O/*.jpg -resize ${W:-420}x -tile ${C:-6}x -geometry +3+3 $O.jpg
