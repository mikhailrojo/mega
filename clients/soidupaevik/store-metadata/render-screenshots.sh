#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
BROWSE="${BROWSE:-$HOME/.claude/skills/gstack/browse/dist/browse}"
SCENES="1-home 2-reports 3-trip 4-year 5-how"
for platform in ios android; do
  if [ "$platform" = ios ]; then viewport=1320x2868; else viewport=1080x2160; fi
  "$BROWSE" viewport "$viewport" >/dev/null
  for language in $(ls "screenshots/raw/$platform"); do
    mkdir -p "screenshots/$platform/$language"
    for scene in $SCENES; do
      "$BROWSE" goto "file://$PWD/frame.html?platform=$platform&lang=$language&scene=$scene" >/dev/null
      sleep 1.2
      "$BROWSE" screenshot --viewport "$PWD/screenshots/$platform/$language/$scene.png" >/dev/null
      echo "$platform/$language/$scene"
    done
  done
done
