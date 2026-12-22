$ErrorActionPreference = "Stop"

$dest = if ($env:TINYTUBE_HOME) { $env:TINYTUBE_HOME } else { Join-Path $env:LOCALAPPDATA "Tinytube" }
$url = if ($env:TINYTUBE_URL) { $env:TINYTUBE_URL } else { "https://github.com/kheymans/tinytube/releases/latest/download/tinytube.zip" }
$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("tinytube-" + [guid]::NewGuid().ToString())

New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  $zip = Join-Path $tmp "tinytube.zip"
  Write-Host "Downloading Tinytube..."
  Invoke-WebRequest -Uri $url -OutFile $zip
  Expand-Archive -Path $zip -DestinationPath $tmp -Force

  $src = Join-Path $tmp "tinytube"
  if (-not (Test-Path (Join-Path $src "manifest.json"))) {
    throw "The download did not contain a Tinytube folder."
  }

  if (Test-Path $dest) {
    Remove-Item -Recurse -Force $dest
  }
  New-Item -ItemType Directory -Path (Split-Path $dest) -Force | Out-Null
  Move-Item $src $dest
}
finally {
  if (Test-Path $tmp) {
    Remove-Item -Recurse -Force $tmp
  }
}

Write-Host ""
Write-Host "Tinytube is in:"
Write-Host "  $dest"
Write-Host ""
Write-Host "Load it once in your browser:"
Write-Host "  1. Open the extensions page"
Write-Host "     Chrome   chrome://extensions"
Write-Host "     Brave    brave://extensions"
Write-Host "     Edge     edge://extensions"
Write-Host "     Opera    opera://extensions"
Write-Host "     Vivaldi  vivaldi://extensions"
Write-Host "  2. Turn on Developer mode"
Write-Host "  3. Click Load unpacked"
Write-Host "  4. Choose:"
Write-Host "     $dest"
Write-Host ""
Write-Host "Keep that folder. The browser runs Tinytube from it."
Write-Host "To update later, run this script again, then click Reload on the Tinytube card."
