#!/usr/bin/env python3
"""Build the install zip. The archive contains one tinytube/ folder."""

import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "dist" / "tinytube.zip"
FILES = [
    "manifest.json",
    "defaults.js",
    "content.js",
    "youtube.css",
    "popup.html",
    "popup.js",
    "popup.css",
    "wallpaper.html",
    "wallpaper.js",
    "wallpaper.css",
]
ICONS = sorted((ROOT / "icons").glob("icon*.png"))


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    if OUT.exists():
        OUT.unlink()
    with zipfile.ZipFile(OUT, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name in FILES:
            zf.write(ROOT / name, f"tinytube/{name}")
        for icon in ICONS:
            zf.write(icon, f"tinytube/icons/{icon.name}")
    print(OUT)


if __name__ == "__main__":
    main()
