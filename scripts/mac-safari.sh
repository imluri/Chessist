#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
mkdir -p release
stage=$(mktemp -d "$PWD/release/safari.XXXXXX")
cp -R extension "$stage/safari"
node - "$stage/safari/manifest.json" <<'JS'
const fs = require('node:fs')
const file = process.argv[2]
const manifest = require(file)
manifest.permissions = manifest.permissions.filter(p => p !== 'debugger')
manifest.host_permissions = manifest.host_permissions.map(p => p.replace(/^ws:/, 'http:'))
manifest.background = { scripts: [manifest.background.service_worker], persistent: false }
fs.writeFileSync(file, JSON.stringify(manifest, null, 2))
JS
xcrun safari-web-extension-packager "$stage/safari" --project-location "$stage" \
  --app-name ChessistSafari --bundle-identifier dev.chessist.safari --macos-only --swift --no-open --no-prompt
project="$stage/ChessistSafari/ChessistSafari.xcodeproj"
# Some Xcode versions substitute the product name in the host identifier only.
for file in "$project"/project.{xcproj,pbxproj}; do
  if [[ -f "$file" ]]; then
    sed -i '' 's/dev.chessist.ChessistSafari/dev.chessist.safari/g' "$file"
  fi
done
cp build/SafariAppDelegate.swift "$stage/ChessistSafari/ChessistSafari/AppDelegate.swift"
xcodebuild -project "$project" -scheme ChessistSafari -configuration Release \
  -derivedDataPath "$stage/DerivedData" ENABLE_OUTGOING_NETWORK_CONNECTIONS=YES CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= build
ditto "$stage/DerivedData/Build/Products/Release/ChessistSafari.app" release/ChessistSafari.app
codesign --verify --deep release/ChessistSafari.app
