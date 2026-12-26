#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
OUT="../assets/widget"
SCALE=3
mkdir -p "$OUT"
render() {
  "$CHROME" --headless=new --hide-scrollbars --default-background-color=00000000 --force-device-scale-factor="$SCALE" \
    --window-size="$2" --screenshot="$OUT/$1.png" "file://$PWD/widget-scene.html?$3" >/dev/null 2>&1
  echo "$1"
}
for level in quiet maybe likely; do
  render "scene-medium-$level" 338,158 "size=medium&level=$level"
  render "scene-small-$level" 158,158 "size=small&level=$level"
done
for index in 0 1 2 3 4 5 6 7; do
  render "moon-$index" 30,30 "kind=moon&phase=$(echo "scale=3; $index / 8" | bc)"
done
