#!/usr/bin/env bash
# بينسخ المحرك لمشروع أندرويد من غير الواجهة (PySide6 مش شغال على أندرويد).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/android/app/src/main/python/engine"
rm -rf "$DEST"
mkdir -p "$DEST"
cd "$ROOT/engine"
for d in core families detect services db; do
  cp -r "$d" "$DEST/$d"
done
cp __init__.py cli.py android_bridge.py "$DEST/"
find "$DEST" -name '__pycache__' -type d -exec rm -rf {} + 2>/dev/null || true
echo "اتنسخ المحرك إلى $DEST (من غير ui/ وtests/)"
