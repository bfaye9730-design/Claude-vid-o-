#!/bin/bash
# tools/snap.sh N TIMES [OUT] — snapshots of vN -> vN/snaps/OUT (contact sheets sheet*.jpg, 9 per sheet)
R=/home/user/Claude-vid-o-/videos/jp-kazoku; O=${3:-a}; mkdir -p $R/v$1/snaps
cd $R/v$1 && rm -rf "$R/v$1/snaps/$O" && npx --yes hyperframes@0.8.181 snapshot . --at $2 --no-end -o snaps/$O --timeout 120000 > /tmp/claude-0/s/843453253356/scratchpad/sn$1$O.log 2>&1 || tail -5 /tmp/claude-0/s/843453253356/scratchpad/sn$1$O.log
cd "$R/v$1/snaps/$O" && ffmpeg -v error -y -pattern_type glob -i 'frame-*.png' -vf "scale=300:-1,tile=6x2:padding=4" sheet%d.jpg; ls
