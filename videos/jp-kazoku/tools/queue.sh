#!/bin/bash
# renders every part listed in renders/queue.txt (one dir name per line) that has no mp4 yet
R=/home/user/Claude-vid-o-/videos/jp-kazoku
while true; do
  next=""
  while read -r p; do [ -z "$p" ] && continue; [ -f "$R/renders/$p.mp4" ] || { next=$p; break; }; done < "$R/renders/queue.txt"
  [ -z "$next" ] && { [ -f "$R/renders/queue.done" ] && exit 0; sleep 60; continue; }
  [ "$SECONDS" -gt 4200 ] && { echo "pause before $next"; exit 0; }  # a part takes ~40 min and the shell is stopped at 2 h: never start one that cannot finish
  cd "$R/$next" && npx --yes hyperframes@0.8.181 render . -o "$R/renders/$next.tmp.mp4" --fps 30 -w 3 > "$R/renders/$next.log" 2>&1 && mv "$R/renders/$next.tmp.mp4" "$R/renders/$next.mp4"
  rm -rf "$R/$next/renders"
done
