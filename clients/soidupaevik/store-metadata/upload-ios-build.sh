#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/../ios"
rm -rf build-archive/export
xcodebuild -exportArchive -archivePath build-archive/OmaAuto.xcarchive -exportOptionsPlist build-archive/ExportManual.plist -exportPath build-archive/export
xcrun altool --upload-app -f build-archive/export/OmaAuto.ipa -t ios --apiKey XSJ965C4L5 --apiIssuer 05442d0e-0a2f-4ab2-bb94-66ce6dcbc9aa
