#!/bin/sh
# Builds backend/.local/ChatterPlaySpeech.app from transcribe.swift (local-development.md section 4).
set -e
here="$(cd "$(dirname "$0")" && pwd)"
app="$here/../../../.local/ChatterPlaySpeech.app"
rm -rf "$app"
mkdir -p "$app/Contents/MacOS"
cp "$here/Info.plist" "$app/Contents/Info.plist"
swiftc -O "$here/transcribe.swift" -o "$app/Contents/MacOS/chatterplay-macos-speech"
xattr -cr "$app"
codesign --force --sign - "$app"
echo "Built $app"
