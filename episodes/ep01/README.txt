Regenerate src/source.mp4 (the original is a 576x1024 vertical with the TV picture in a 576x372 band):
ffmpeg -i src/original.mp4 -vf "crop=576:372:0:326,scale=1728:1116:flags=lanczos,unsharp=5:5:0.6" -c:v libx264 -crf 12 -preset fast -c:a copy src/source.mp4
