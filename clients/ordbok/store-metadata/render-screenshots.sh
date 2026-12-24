#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
BROWSE="${BROWSE:-$HOME/.claude/skills/gstack/browse/dist/browse}"
SCENES="1-search 2-word 3-meanings 4-languages"
render() {
  local device=$1 source=$2 size=$3
  "$BROWSE" viewport "$size" >/dev/null
  for language in $(ls "raw/$source"); do
    mkdir -p "screenshots/$device/$language"
    for scene in $SCENES; do
      [ -f "raw/$source/$language/$scene.png" ] || continue
      "$BROWSE" goto "file://$PWD/frame.html?lang=$language&scene=$scene&device=$device&source=$source" >/dev/null
      sleep 1.2
      "$BROWSE" screenshot --viewport "$PWD/screenshots/$device/$language/$scene.png" >/dev/null
      echo "$device/$language/$scene"
    done
  done
}
render iphone iphone 1320x2868
render android iphone 1080x1920
[ -d raw/ipad ] && render ipad ipad 2064x2752
