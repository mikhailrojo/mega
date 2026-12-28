#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
BROWSE="${BROWSE:-$HOME/.claude/skills/gstack/browse/dist/browse}"
SCENES="1-home 2-reports 3-trip 4-report 5-welcome"
"$BROWSE" viewport 1320x2868 >/dev/null
for language in $(ls screenshots/raw/ios); do
  mkdir -p "screenshots/ios/$language"
  for scene in $SCENES; do
    [ -f "screenshots/raw/ios/$language/$scene.png" ] || continue
    "$BROWSE" goto "file://$PWD/frame.html?lang=$language&scene=$scene" >/dev/null
    sleep 1.2
    "$BROWSE" screenshot --viewport "$PWD/screenshots/ios/$language/$scene.png" >/dev/null
    echo "$language/$scene"
  done
done
