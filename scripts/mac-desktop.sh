#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
bash scripts/mac-safari.sh
npm run build
npm run build:firefox
npm run build:ws-worker
node_modules/.bin/electron-builder --config build/mac.cjs --mac --arm64 --dir
ditto release/ChessistSafari.app release/mac-arm64/Chessist.app/Contents/Helpers/ChessistSafari.app
codesign --force --deep --preserve-metadata=entitlements --sign - release/mac-arm64/Chessist.app
codesign --verify --deep release/mac-arm64/Chessist.app
