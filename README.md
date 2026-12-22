# Tinytube

Chromium extension for YouTube. It changes how many videos sit in a row, hides Shorts, starts videos in theater mode, and applies a theme or wallpaper.

Works in Chrome, Edge, Brave, Opera, and Vivaldi.

<p>
  <img src="docs/screenshot.png" alt="Tinytube popup" width="300">
</p>

## Install

Browsers only allow one-click installs from their own stores. Tinytube installs from this GitHub release instead. You load the folder once; the browser keeps it.

### Easiest: download the zip

1. Download [tinytube.zip](https://github.com/kheymans/tinytube/releases/latest/download/tinytube.zip).
2. Unzip it. Keep the folder somewhere permanent. The browser runs the extension from that folder.
3. Open the extensions page for your browser:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
   - Opera: `opera://extensions`
   - Vivaldi: `vivaldi://extensions`
4. Turn on **Developer mode**.
5. Click **Load unpacked** and choose the unzipped `tinytube` folder. That folder contains `manifest.json`.
6. Open [YouTube](https://www.youtube.com). Pin Tinytube from the extensions menu if the icon is hidden.

### Linux and macOS

```bash
curl -fsSL https://raw.githubusercontent.com/kheymans/tinytube/main/install.sh | bash
```

The script downloads the latest release into `~/.local/share/tinytube` and prints the load steps.

### Windows

In PowerShell:

```powershell
irm https://raw.githubusercontent.com/kheymans/tinytube/main/install.ps1 | iex
```

The script downloads the latest release into `%LOCALAPPDATA%\Tinytube` and prints the load steps.

## Update

Download the new zip, replace the same folder, then click **Reload** on the Tinytube card. The install scripts do the download and replace for you.

## Defaults

- 5 videos per row
- Shorts hidden
- Videos start in theater mode
- YouTube’s own colors until you pick a theme
- Optional wallpaper: popup → **Choose wallpaper**, then pick the image on the page that opens

Set videos per row to **0** to keep YouTube’s column count.

## Permissions

Storage, plus access to YouTube pages. Settings sync with the browser profile.

## License

MIT
