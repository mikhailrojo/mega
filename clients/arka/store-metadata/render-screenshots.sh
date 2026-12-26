#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
BROWSE="${BROWSE:-$HOME/.claude/skills/gstack/browse/dist/browse}"
mkdir -p screenshots/iphone/en
"$BROWSE" viewport 1320x2868 >/dev/null
for scene in scene-1 scene-2 scene-3 scene-4; do
  "$BROWSE" goto "file://$PWD/frame.html?scene=$scene" >/dev/null
  sleep 1.5
  "$BROWSE" screenshot --viewport "$PWD/screenshots/iphone/en/$scene.png" >/dev/null
  echo "$scene"
done

mkdir -p screenshots/android/en
"$BROWSE" viewport 1080x1920 >/dev/null
for scene in scene-1 scene-2 scene-3 scene-4; do
  "$BROWSE" goto "file://$PWD/frame.html?scene=$scene&device=android" >/dev/null
  sleep 1.5
  "$BROWSE" screenshot --viewport "$PWD/screenshots/android/en/$scene.png" >/dev/null
  echo "android $scene"
done
mkdir -p google-play
"$BROWSE" viewport 1024x500 >/dev/null
"$BROWSE" goto "file://$PWD/feature.html" >/dev/null
sleep 1.5
"$BROWSE" screenshot --viewport "$PWD/google-play/feature-1024x500.png" >/dev/null
echo feature
