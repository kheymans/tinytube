const YTL_DEFAULTS = {
  videosPerRow: 5,
  hideShorts: true,
  theaterMode: true,
  theme: "youtube",
  wallpaperDim: 45,
  colors: {
    bg: "#0f0f0f",
    surface: "#212121",
    text: "#f1f1f1",
    muted: "#aaaaaa",
    accent: "#3ea6ff",
  },
};

const YTL_THEMES = {
  youtube: null,
  midnight: {
    bg: "#07070a",
    surface: "#14141c",
    text: "#f4f1ea",
    muted: "#9b97a8",
    accent: "#8b7cff",
  },
  ember: {
    bg: "#140e0c",
    surface: "#241816",
    text: "#f6ebe3",
    muted: "#c2a79a",
    accent: "#ff7a45",
  },
};

function ytlMergeSettings(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const colors = { ...YTL_DEFAULTS.colors, ...(src.colors || {}) };
  const videosPerRow = Number(src.videosPerRow);
  const wallpaperDim = Number(src.wallpaperDim);
  return {
    videosPerRow: Number.isFinite(videosPerRow)
      ? Math.max(0, Math.min(8, Math.round(videosPerRow)))
      : YTL_DEFAULTS.videosPerRow,
    hideShorts: src.hideShorts !== false,
    theaterMode: src.theaterMode !== false,
    theme: YTL_THEMES.hasOwnProperty(src.theme) || src.theme === "custom"
      ? src.theme
      : YTL_DEFAULTS.theme,
    wallpaperDim: Number.isFinite(wallpaperDim)
      ? Math.max(0, Math.min(80, Math.round(wallpaperDim)))
      : YTL_DEFAULTS.wallpaperDim,
    colors,
  };
}

function ytlPalette(settings) {
  if (settings.theme === "custom") return settings.colors;
  return YTL_THEMES[settings.theme] || null;
}

function ytlIsDark(hex) {
  const value = String(hex || "").replace("#", "");
  if (value.length !== 6) return true;
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.55;
}
