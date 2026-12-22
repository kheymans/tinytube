(() => {
  const SHORTS_ID = /^\/shorts\/([A-Za-z0-9_-]+)/;
  const SHORTS_LABELS = new Set(["Shorts"]);
  const PRIMARY_TEXT = new Set(["#f1f1f1", "rgb(241,241,241)"]);
  const SECONDARY_TEXT = new Set(["#aaa", "#aaaaaa", "rgb(170,170,170)"]);
  const tintedTokens = new Set();
  let settings = ytlMergeSettings(YTL_DEFAULTS);
  let wallpaper = "";
  let scanTimer = 0;
  let theaterAppliedFor = "";
  let lastTheaterClick = 0;

  function applySettings(next) {
    settings = ytlMergeSettings(next);
    const html = document.documentElement;
    if (!html) return;

    if (settings.videosPerRow > 0) {
      html.dataset.ytlRows = String(settings.videosPerRow);
      html.style.setProperty("--ytl-rows", String(settings.videosPerRow));
    } else {
      delete html.dataset.ytlRows;
      html.style.removeProperty("--ytl-rows");
    }

    html.toggleAttribute("data-ytl-hide-shorts", settings.hideShorts);
    if (!settings.hideShorts) clearShortsFallback();

    const palette = ytlPalette(settings);
    if (palette) {
      html.dataset.ytlTheme = settings.theme;
      html.style.setProperty("--ytl-bg", palette.bg);
      html.style.setProperty("--ytl-surface", palette.surface);
      html.style.setProperty("--ytl-text", palette.text);
      html.style.setProperty("--ytl-muted", palette.muted);
      html.style.setProperty("--ytl-accent", palette.accent);
      html.toggleAttribute("dark", ytlIsDark(palette.bg));
      retintTokens(palette);
    } else {
      delete html.dataset.ytlTheme;
      ["--ytl-bg", "--ytl-surface", "--ytl-text", "--ytl-muted", "--ytl-accent"].forEach((name) => {
        html.style.removeProperty(name);
      });
      clearTintedTokens();
    }

    applyWallpaper();
    paintGrid();
    maybeRedirectShorts();
    maybeTheater();
    if (settings.hideShorts) scanShortsFallback();
  }

  function wallpaperLayer() {
    let layer = document.getElementById("ytl-wallpaper-layer");
    if (layer) return layer;
    layer = document.createElement("div");
    layer.id = "ytl-wallpaper-layer";
    document.documentElement.appendChild(layer);
    return layer;
  }

  function applyWallpaper() {
    const html = document.documentElement;
    if (!html) return;
    const layer = wallpaperLayer();
    if (wallpaper) {
      html.dataset.ytlWallpaper = "1";
      html.style.setProperty("--ytl-wallpaper", `url("${wallpaper}")`);
      html.style.setProperty(
        "--ytl-wallpaper-dim",
        `rgba(0, 0, 0, ${(settings.wallpaperDim / 100).toFixed(2)})`
      );
      layer.hidden = false;
    } else {
      delete html.dataset.ytlWallpaper;
      html.style.removeProperty("--ytl-wallpaper");
      html.style.removeProperty("--ytl-wallpaper-dim");
      layer.hidden = true;
    }
  }

  function normalizeColor(value) {
    return String(value || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function retintTokens(palette) {
    const html = document.documentElement;
    const styles = getComputedStyle(html);
    for (let i = 0; i < styles.length; i += 1) {
      const name = styles[i];
      if (!name.startsWith("--")) continue;
      const value = normalizeColor(styles.getPropertyValue(name));
      if (tintedTokens.has(name) || PRIMARY_TEXT.has(value)) {
        html.style.setProperty(name, palette.text, "important");
        tintedTokens.add(name);
      } else if (SECONDARY_TEXT.has(value)) {
        html.style.setProperty(name, palette.muted, "important");
        tintedTokens.add(name);
      }
    }
  }

  function clearTintedTokens() {
    const html = document.documentElement;
    tintedTokens.forEach((name) => html.style.removeProperty(name));
    tintedTokens.clear();
  }

  function paintGrid() {
    if (settings.videosPerRow <= 0) return;
    const rows = String(settings.videosPerRow);
    document.querySelectorAll("ytd-rich-grid-renderer").forEach((grid) => {
      grid.style.setProperty("--ytd-rich-grid-items-per-row", rows, "important");
      grid.style.setProperty("--ytd-rich-grid-slim-items-per-row", rows, "important");
      grid.setAttribute("items-per-row", rows);
    });
  }

  function maybeRedirectShorts() {
    if (!settings.hideShorts) return;
    const match = location.pathname.match(SHORTS_ID);
    if (!match) return;
    location.replace(`https://www.youtube.com/watch?v=${match[1]}`);
  }

  function maybeTheater() {
    if (!settings.theaterMode || location.pathname !== "/watch") return;
    const id = new URLSearchParams(location.search).get("v");
    if (!id || id === theaterAppliedFor) return;

    const flexy = document.querySelector("ytd-watch-flexy");
    if (!flexy || flexy.hasAttribute("fullscreen")) return;
    if (flexy.hasAttribute("theater")) {
      theaterAppliedFor = id;
      return;
    }

    const button = document.querySelector("#movie_player .ytp-size-button, .ytp-size-button");
    if (!button || Date.now() - lastTheaterClick < 800) return;
    lastTheaterClick = Date.now();
    button.click();
  }

  function hideEl(el) {
    if (!el) return;
    el.setAttribute("data-ytl-hidden-shorts", "");
    el.style.setProperty("display", "none", "important");
  }

  function clearShortsFallback() {
    document.querySelectorAll("[data-ytl-hidden-shorts]").forEach((el) => {
      el.style.removeProperty("display");
      el.removeAttribute("data-ytl-hidden-shorts");
    });
  }

  function scanShortsFallback() {
    if (!settings.hideShorts) return;

    document.querySelectorAll("ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer").forEach((entry) => {
      const title = entry.querySelector(".title, yt-formatted-string, a");
      const label = (title && (title.getAttribute("title") || title.textContent) || "").trim();
      if (SHORTS_LABELS.has(label)) hideEl(entry);
    });

    document.querySelectorAll("tp-yt-paper-tab, yt-tab-shape").forEach((tab) => {
      const label = (tab.getAttribute("tab-title") || tab.textContent).trim();
      if (SHORTS_LABELS.has(label)) hideEl(tab);
    });

    document.querySelectorAll("yt-chip-cloud-chip-renderer, chip-shape, ytd-feed-filter-chip-bar-renderer yt-formatted-string").forEach((chip) => {
      const host = chip.closest("yt-chip-cloud-chip-renderer, chip-shape") || chip;
      if (SHORTS_LABELS.has(host.textContent.trim())) hideEl(host);
    });
  }

  function scheduleScan() {
    paintGrid();
    maybeTheater();
    const palette = ytlPalette(settings);
    if (palette) retintTokens(palette);
    if (!settings.hideShorts || scanTimer) return;
    scanTimer = window.setTimeout(() => {
      scanTimer = 0;
      scanShortsFallback();
    }, 250);
  }

  function wrapHistory(method) {
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      maybeRedirectShorts();
      scheduleScan();
      return result;
    };
  }

  applySettings(YTL_DEFAULTS);

  chrome.storage.sync.get({ settings: YTL_DEFAULTS }, (stored) => {
    applySettings(stored.settings);
  });
  chrome.storage.local.get({ wallpaper: "" }, (stored) => {
    wallpaper = stored.wallpaper || "";
    applyWallpaper();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.settings) {
      const previous = settings.theaterMode;
      const next = ytlMergeSettings(changes.settings.newValue);
      if (next.theaterMode && !previous) theaterAppliedFor = "";
      applySettings(next);
    }
    if (area === "local" && changes.wallpaper) {
      wallpaper = changes.wallpaper.newValue || "";
      applyWallpaper();
    }
  });

  wrapHistory("pushState");
  wrapHistory("replaceState");
  window.addEventListener("yt-navigate-finish", () => {
    maybeRedirectShorts();
    scheduleScan();
  }, true);
  window.addEventListener("popstate", () => {
    maybeRedirectShorts();
    scheduleScan();
  });
  window.addEventListener("resize", scheduleScan);
  window.addEventListener("yt-player-updated", maybeTheater);
  document.addEventListener("playing", maybeTheater, true);
  document.addEventListener("DOMContentLoaded", scheduleScan, { once: true });

  const observer = new MutationObserver(scheduleScan);
  const startObserver = () => {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.documentElement) startObserver();
})();
