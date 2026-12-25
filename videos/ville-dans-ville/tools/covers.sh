# bash tools/covers.sh <frame.jpg>
F=assets/fonts/LilitaOne.ttf
cov(){ convert "$IMG" -crop $2 +repage -gravity north -font $F -pointsize $3 -stroke '#101010' -strokewidth 30 -fill '#101010' -annotate +0+$5 "UNE VILLE" -stroke none -fill '#FFF528' -annotate +0+$5 "UNE VILLE" -gravity south -pointsize $4 -stroke '#101010' -strokewidth 30 -fill '#101010' -annotate +0+$6 "DANS UNE VILLE" -stroke none -fill white -annotate +0+$6 "DANS UNE VILLE" renders/$1; }
IMG=$1; cov couverture-9x16.png 1080x1920+0+0 170 130 90 270 & cov couverture-3x4.png 1080x1440+0+300 130 130 20 60 & wait
