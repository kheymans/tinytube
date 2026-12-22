const wallpaperFile = document.getElementById("wallpaperFile");
const wallpaperPreview = document.getElementById("wallpaperPreview");
const wallpaperDim = document.getElementById("wallpaperDim");
const dimValue = document.getElementById("dimValue");
const clearWallpaper = document.getElementById("clearWallpaper");
const status = document.getElementById("status");

let settings = ytlMergeSettings(YTL_DEFAULTS);
let wallpaper = "";

function setStatus(message, isError) {
  status.textContent = message;
  status.classList.toggle("error", Boolean(isError));
}

function render() {
  wallpaperDim.value = String(settings.wallpaperDim);
  dimValue.textContent = `${settings.wallpaperDim}%`;
  wallpaperPreview.hidden = !wallpaper;
  wallpaperPreview.style.backgroundImage = wallpaper ? `url("${wallpaper}")` : "";
  clearWallpaper.disabled = !wallpaper;
  if (wallpaper) setStatus("Wallpaper saved. Refresh YouTube if it is not visible yet.");
}

async function fileToWallpaper(file) {
  const bitmap = await createImageBitmap(file);
  const max = 1920;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

wallpaperFile.addEventListener("change", async () => {
  const file = wallpaperFile.files && wallpaperFile.files[0];
  if (!file) return;
  try {
    setStatus("Saving wallpaper…");
    wallpaper = await fileToWallpaper(file);
    await chrome.storage.local.set({ wallpaper });
    if (chrome.runtime.lastError) throw new Error(chrome.runtime.lastError.message);
    render();
  } catch (error) {
    wallpaper = "";
    setStatus(error && error.message ? error.message : "Could not save that image.", true);
  } finally {
    wallpaperFile.value = "";
  }
});

wallpaperDim.addEventListener("input", () => {
  settings = ytlMergeSettings({ ...settings, wallpaperDim: Number(wallpaperDim.value) });
  chrome.storage.sync.set({ settings });
  render();
});

clearWallpaper.addEventListener("click", async () => {
  wallpaper = "";
  await chrome.storage.local.remove("wallpaper");
  setStatus("Wallpaper removed.");
  render();
});

chrome.storage.sync.get({ settings: YTL_DEFAULTS }, (stored) => {
  settings = ytlMergeSettings(stored.settings);
  render();
});

chrome.storage.local.get({ wallpaper: "" }, (stored) => {
  wallpaper = stored.wallpaper || "";
  if (!wallpaper) setStatus("No wallpaper saved yet.");
  render();
});
