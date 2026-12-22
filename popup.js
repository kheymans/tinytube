const THEME_LABELS = {
  youtube: "YouTube",
  midnight: "Midnight",
  ember: "Ember",
  custom: "Custom",
};

const rows = document.getElementById("rows");
const rowsValue = document.getElementById("rowsValue");
const hideShorts = document.getElementById("hideShorts");
const theaterMode = document.getElementById("theaterMode");
const themes = document.getElementById("themes");
const customColors = document.getElementById("customColors");
const chooseWallpaper = document.getElementById("chooseWallpaper");
const wallpaperPreview = document.getElementById("wallpaperPreview");
const wallpaperDim = document.getElementById("wallpaperDim");
const dimValue = document.getElementById("dimValue");
const clearWallpaper = document.getElementById("clearWallpaper");
const colorInputs = {
  bg: document.getElementById("bg"),
  surface: document.getElementById("surface"),
  text: document.getElementById("text"),
  muted: document.getElementById("muted"),
  accent: document.getElementById("accent"),
};

let settings = ytlMergeSettings(YTL_DEFAULTS);
let wallpaper = "";

function render() {
  rows.value = String(settings.videosPerRow);
  rowsValue.textContent = settings.videosPerRow === 0 ? "Auto" : String(settings.videosPerRow);
  hideShorts.checked = settings.hideShorts;
  theaterMode.checked = settings.theaterMode;
  customColors.classList.toggle("visible", settings.theme === "custom");
  Object.entries(colorInputs).forEach(([key, input]) => {
    input.value = settings.colors[key];
  });
  themes.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.theme === settings.theme));
  });
  wallpaperDim.value = String(settings.wallpaperDim);
  dimValue.textContent = `${settings.wallpaperDim}%`;
  wallpaperPreview.hidden = !wallpaper;
  wallpaperPreview.style.backgroundImage = wallpaper ? `url("${wallpaper}")` : "";
  clearWallpaper.disabled = !wallpaper;
}

function save(next) {
  settings = ytlMergeSettings(next);
  chrome.storage.sync.set({ settings });
  render();
}

Object.keys(THEME_LABELS).forEach((theme) => {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.theme = theme;
  button.textContent = THEME_LABELS[theme];
  button.addEventListener("click", () => save({ ...settings, theme }));
  themes.appendChild(button);
});

rows.addEventListener("input", () => {
  save({ ...settings, videosPerRow: Number(rows.value) });
});

hideShorts.addEventListener("change", () => {
  save({ ...settings, hideShorts: hideShorts.checked });
});

theaterMode.addEventListener("change", () => {
  save({ ...settings, theaterMode: theaterMode.checked });
});

Object.entries(colorInputs).forEach(([key, input]) => {
  const update = () => {
    save({
      ...settings,
      theme: "custom",
      colors: { ...settings.colors, [key]: input.value },
    });
  };
  input.addEventListener("input", update);
  input.addEventListener("change", update);
});

wallpaperDim.addEventListener("input", () => {
  save({ ...settings, wallpaperDim: Number(wallpaperDim.value) });
});

chooseWallpaper.addEventListener("click", () => {
  chrome.tabs.create({ url: chrome.runtime.getURL("wallpaper.html") });
  window.close();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.wallpaper) {
    wallpaper = changes.wallpaper.newValue || "";
    render();
  }
});

clearWallpaper.addEventListener("click", async () => {
  wallpaper = "";
  await chrome.storage.local.remove("wallpaper");
  render();
});

chrome.storage.sync.get({ settings: YTL_DEFAULTS }, (stored) => {
  settings = ytlMergeSettings(stored.settings);
  render();
});

chrome.storage.local.get({ wallpaper: "" }, (stored) => {
  wallpaper = stored.wallpaper || "";
  render();
});
