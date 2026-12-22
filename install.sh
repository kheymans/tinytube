#!/usr/bin/env bash
set -euo pipefail

DEST="${TINYTUBE_HOME:-$HOME/.local/share/tinytube}"
URL="${TINYTUBE_URL:-https://github.com/kheymans/tinytube/releases/latest/download/tinytube.zip}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "Downloading Tinytube..."
curl -fsSL "$URL" -o "$TMP/tinytube.zip"

if command -v unzip >/dev/null 2>&1; then
  unzip -q "$TMP/tinytube.zip" -d "$TMP"
elif command -v python3 >/dev/null 2>&1; then
  python3 - "$TMP/tinytube.zip" "$TMP" <<'PY'
import sys, zipfile
zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])
PY
else
  echo "Need unzip or python3 to extract the download." >&2
  exit 1
fi

SRC="$TMP/tinytube"
if [[ ! -f "$SRC/manifest.json" ]]; then
  echo "The download did not contain a Tinytube folder." >&2
  exit 1
fi

mkdir -p "$(dirname "$DEST")"
rm -rf "$DEST"
mv "$SRC" "$DEST"

cat <<EOF

Tinytube is in:
  $DEST

Load it once in your browser:
  1. Open the extensions page
     Chrome   chrome://extensions
     Brave    brave://extensions
     Edge     edge://extensions
     Opera    opera://extensions
     Vivaldi  vivaldi://extensions
  2. Turn on Developer mode
  3. Click Load unpacked
  4. Choose:
     $DEST

Keep that folder. The browser runs Tinytube from it.
To update later, run this script again, then click Reload on the Tinytube card.
EOF
