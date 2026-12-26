#!/bin/bash
# tools/snap.sh N TIMES — snapshots to vN/snaps
cd /home/user/Claude-vid-o-/videos/jp-ateru/v$1 && rm -rf /home/user/Claude-vid-o-/videos/jp-ateru/v$1/snaps && npx --yes hyperframes@0.8.181 snapshot . --at $2 --no-end -o snaps --timeout 120000 > /tmp/claude-0/s/843453253356/scratchpad/sn$1.log 2>&1 || tail -5 /tmp/claude-0/s/843453253356/scratchpad/sn$1.log
