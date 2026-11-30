(function () {
  "use strict";

  const GENRE_CONFIG = {
    flags: {
      id: "flags",
      label: "国旗モード",
      shortLabel: "国旗",
      totalRounds: 5,
      roundSeconds: 30,
      warnSeconds: 10,
      dangerSeconds: 5,
      maxScore: 25000,
    },
    paintings: {
      id: "paintings",
      label: "名画モード",
      shortLabel: "名画",
      totalRounds: 3,
      roundSeconds: 60,
      warnSeconds: 15,
      dangerSeconds: 5,
      maxScore: 15000,
    },
  };

  const MODE_LABELS = {
    easy: { full: "イージーモード", short: "イージー" },
    normal: { full: "ノーマルモード", short: "ノーマル" },
    hard: { full: "ハードモード", short: "ハード" },
  };

  const INITIAL_LEVEL = 128;
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 450;
  const STORAGE_KEY_MODEL = "iro_guessr_color_model";

  const COLOR_MODELS = {
    rgb: {
      label: "RGB",
      hint: "RGB（光の三原色: 赤・緑・青）で推測します。",
      channels: [
        { label: "R", aria: "R (赤) レバー", unitCls: "ch-r", axisColor: "#e05252" },
        { label: "G", aria: "G (緑) レバー", unitCls: "ch-g", axisColor: "#45b36b" },
        { label: "B", aria: "B (青) レバー", unitCls: "ch-b", axisColor: "#4b8fe2" },
      ],
      toRgb([r, g, b]) {
        return { r, g, b };
      },
      fromRgb({ r, g, b }) {
        return [r, g, b];
      },
    },
    cym: {
      label: "CYM",
      hint: "CYM（色の三原色: シアン・イエロー・マゼンタ）で推測します。",
      channels: [
        { label: "C", aria: "C (シアン) レバー", unitCls: "ch-c", axisColor: "#22d3ee" },
        { label: "Y", aria: "Y (イエロー) レバー", unitCls: "ch-y", axisColor: "#eab308" },
        { label: "M", aria: "M (マゼンタ) レバー", unitCls: "ch-m", axisColor: "#ec4899" },
      ],
      toRgb([c, y, m]) {
        return { r: 255 - c, g: 255 - m, b: 255 - y };
      },
      fromRgb({ r, g, b }) {
        return [255 - r, 255 - b, 255 - g];
      },
    },
  };

  const ALL_UNIT_CLASSES = ["ch-r", "ch-g", "ch-b", "ch-c", "ch-y", "ch-m"];

  const {
    FLAGS,
    loadFlagSvgImage,
    isValidPinColor,
    findValidPin,
    PAINTINGS,
    loadPaintingImage,
    findPaintingPin,
  } = window.FlagColorGame;

  // Screens
  const screenTitle = document.getElementById("screen-title");
  const screenGenre = document.getElementById("screen-genre");
  const screenPlay = document.getElementById("screen-play");
  const screenFinal = document.getElementById("screen-final");

  // Title & Settings
  const btnSettings = document.getElementById("btn-settings");
  const btnSettingsClose = document.getElementById("btn-settings-close");
  const settingsPanel = document.getElementById("settings-panel");
  const colorModelButtons = Array.from(
    document.querySelectorAll("[data-color-model]")
  );
  const titleModelBadge = document.getElementById("title-model-badge");
  const titleDescModel = document.getElementById("title-desc-model");
  const hardDescModel = document.getElementById("hard-desc-model");
  const rulesModelText = document.getElementById("rules-model-text");
  const settingsModelHint = document.getElementById("settings-model-hint");

  // Genre Screen
  const btnGenreBack = document.getElementById("btn-genre-back");
  const genreModeBadge = document.getElementById("genre-mode-badge");

  // Header HUD
  const hudRound = document.getElementById("hud-round");
  const hudMode = document.getElementById("hud-mode");
  const hudScore = document.getElementById("hud-score");
  const timerBlock = document.getElementById("timer-block");
  const timerText = document.getElementById("timer-text");
  const timerBar = document.getElementById("timer-bar");

  // Stage
  const canvasGray = document.getElementById("canvas-gray");
  const canvasColor = document.getElementById("canvas-color");
  const grayCtx = canvasGray.getContext("2d", { willReadFrequently: true });
  const colorCtx = canvasColor.getContext("2d", { willReadFrequently: true });
  const pinMarker = document.getElementById("pin-marker");
  const stageLoading = document.getElementById("stage-loading");
  const stageStatus = document.getElementById("stage-status");
  const stageCountry = document.getElementById("stage-country");

  // Controls (Normal / Hard)
  const panelControls = document.getElementById("panel-controls");
  const faderUnits = Array.from(document.querySelectorAll(".fader-unit"));
  const faderTracks = Array.from(document.querySelectorAll(".fader-track"));
  const previewSwatch = document.getElementById("preview-swatch");
  const previewHiddenMask = document.getElementById("preview-hidden-mask");
  const btnSubmit = document.getElementById("btn-submit");

  // Easy Palette Panel
  const panelEasy = document.getElementById("panel-easy");
  const paletteGrid = document.getElementById("palette-grid");
  const btnEasySubmit = document.getElementById("btn-easy-submit");

  // Round Result
  const panelResult = document.getElementById("panel-result");
  const resultScoreEl = document.getElementById("result-score");
  const badgePerfect = document.getElementById("badge-perfect");
  const badgeUnselected = document.getElementById("badge-unselected");
  const badgeTimeup = document.getElementById("badge-timeup");
  const swatchTarget = document.getElementById("swatch-target");
  const swatchGuess = document.getElementById("swatch-guess");
  const hexTarget = document.getElementById("hex-target");
  const hexGuess = document.getElementById("hex-guess");
  const evalHueVal = document.getElementById("eval-hue-val");
  const evalHueBar = document.getElementById("eval-hue-bar");
  const evalChromaVal = document.getElementById("eval-chroma-val");
  const evalChromaBar = document.getElementById("eval-chroma-bar");
  const evalLightVal = document.getElementById("eval-light-val");
  const evalLightBar = document.getElementById("eval-light-bar");
  const vizTabButtons = Array.from(document.querySelectorAll(".viz-tab-btn"));
  const vizPanelRgb = document.getElementById("viz-panel-rgb");
  const vizPanelOklab = document.getElementById("viz-panel-oklab");
  const canvasPlaneRg = document.getElementById("canvas-plane-rg");
  const canvasPlaneGb = document.getElementById("canvas-plane-gb");
  const canvasPlaneBr = document.getElementById("canvas-plane-br");
  const deltaREl = document.getElementById("delta-r");
  const deltaGEl = document.getElementById("delta-g");
  const deltaBEl = document.getElementById("delta-b");
  const diffTotal = document.getElementById("diff-total");
  const canvasOklabAb = document.getElementById("canvas-oklab-ab");
  const oklabLMarkerTarget = document.getElementById("oklab-l-marker-target");
  const oklabLMarkerGuess = document.getElementById("oklab-l-marker-guess");
  const oklabLTargetVal = document.getElementById("oklab-l-target-val");
  const oklabLGuessVal = document.getElementById("oklab-l-guess-val");
  const oklabThetaVal = document.getElementById("oklab-theta-val");
  const oklabRelVal = document.getElementById("oklab-rel-val");
  const oklabDlVal = document.getElementById("oklab-dl-val");
  const oklabGrayNote = document.getElementById("oklab-gray-note");
  const btnNext = document.getElementById("btn-next");

  // Final Result
  const finalModeBadge = document.getElementById("final-mode-badge");
  const finalTotalScore = document.getElementById("final-total-score");
  const finalMaxScore = document.getElementById("final-max-score");
  const finalBarFill = document.getElementById("final-bar-fill");
  const finalList = document.getElementById("final-list");
  const btnRetry = document.getElementById("btn-retry");
  const btnHome = document.getElementById("btn-home");
  const btnPlayHome = document.getElementById("btn-play-home");

  function loadStoredColorModel() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MODEL);
      return saved === "cym" ? "cym" : "rgb";
    } catch (_err) {
      return "rgb";
    }
  }

  function saveColorModel(modelKey) {
    try {
      localStorage.setItem(STORAGE_KEY_MODEL, modelKey);
    } catch (_err) {
      // Ignore storage errors
    }
  }

  const state = {
    mode: "normal", // "easy" | "normal" | "hard"
    genre: "flags", // "flags" | "paintings"
    colorModel: loadStoredColorModel(), // "rgb" | "cym"
    phase: "title", // "title" | "genre" | "loading" | "guessing" | "round_result" | "final"
    shuffledPool: [],
    deck: [],
    nextFallbackIndex: 0,
    roundIndex: 0,
    roundLoadToken: 0,
    guessChannels: [INITIAL_LEVEL, INITIAL_LEVEL, INITIAL_LEVEL],
    palette: [],
    selectedPaletteIndex: null,
    target: { r: 0, g: 0, b: 0 },
    totalScore: 0,
    history: [],
    timerRafId: null,
    roundDeadline: 0,
    activeDrag: null,
    vizTab: "rgb-planes", // "rgb-planes" | "oklab-map"
    lastVizData: null,
  };

  function getActiveModel() {
    return COLOR_MODELS[state.colorModel] || COLOR_MODELS.rgb;
  }

  function getGenreConfig() {
    return GENRE_CONFIG[state.genre] || GENRE_CONFIG.flags;
  }

  function applyColorModelUI() {
    const model = getActiveModel();

    colorModelButtons.forEach((btn) => {
      const isSelected = btn.dataset.colorModel === state.colorModel;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    titleModelBadge.textContent = model.label;
    titleDescModel.textContent = model.label;
    hardDescModel.textContent = model.label;
    rulesModelText.textContent = `カラーモデル: ${model.label}`;
    settingsModelHint.textContent = model.hint;

    faderUnits.forEach((unit, idx) => {
      const ch = model.channels[idx];
      unit.classList.remove(...ALL_UNIT_CLASSES);
      unit.classList.add(ch.unitCls);
      const labelEl = unit.querySelector(".fader-channel");
      if (labelEl) labelEl.textContent = ch.label;
      const track = unit.querySelector(".fader-track");
      if (track) track.setAttribute("aria-label", ch.aria);
    });
  }

  function setSettingsOpen(open) {
    settingsPanel.classList.toggle("hidden", !open);
    btnSettings.setAttribute("aria-expanded", String(open));
  }

  function showScreen(screen) {
    screenTitle.classList.add("hidden");
    screenGenre.classList.add("hidden");
    screenPlay.classList.add("hidden");
    screenFinal.classList.add("hidden");
    screen.classList.remove("hidden");
  }

  function shuffleArray(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pickBonusHue() {
    const roll = Math.random();
    if (roll < 0.25) return "orange";
    if (roll < 0.5) return "cyan";
    if (roll < 0.625) return "blue";
    if (roll < 0.75) return "green";
    if (roll < 0.875) return "yellow";
    return "red";
  }

  function buildDeck() {
    const genreCfg = getGenreConfig();

    if (state.genre === "paintings") {
      const shuffled = shuffleArray(PAINTINGS).map((painting) => ({
        item: painting,
        preferredHue: null,
      }));
      state.deck = shuffled.slice(0, genreCfg.totalRounds);
      state.shuffledPool = shuffled;
      state.nextFallbackIndex = genreCfg.totalRounds;
      return;
    }

    const rarityOrder = ["orange", "cyan", "yellow", "green", "blue", "red"];
    const slots = ["red", "blue", "green", "yellow", pickBonusHue()];
    slots.sort((a, b) => rarityOrder.indexOf(a) - rarityOrder.indexOf(b));

    const usedCodes = new Set();
    const chosenDeck = [];

    for (const preferredHue of slots) {
      let candidates = FLAGS.filter(
        (f) => !usedCodes.has(f.code) && f.hues.includes(preferredHue)
      );
      if (candidates.length === 0) {
        candidates = FLAGS.filter((f) => !usedCodes.has(f.code));
      }
      const chosenFlag =
        candidates[Math.floor(Math.random() * candidates.length)];
      usedCodes.add(chosenFlag.code);
      chosenDeck.push({ item: chosenFlag, preferredHue });
    }

    state.deck = shuffleArray(chosenDeck);
    const remaining = shuffleArray(
      FLAGS.filter((f) => !usedCodes.has(f.code))
    ).map((flag) => ({ item: flag, preferredHue: null }));
    state.shuffledPool = [...state.deck, ...remaining];
    state.nextFallbackIndex = genreCfg.totalRounds;
  }

  function rgbString(rgb) {
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  }

  function rgbToHex(rgb) {
    const toHex = (n) =>
      Math.min(255, Math.max(0, Math.round(n)))
        .toString(16)
        .padStart(2, "0")
        .toUpperCase();
    return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
  }

  function rgbDistance(a, b) {
    return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
  }

  function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const mx = Math.max(rn, gn, bn);
    const mn = Math.min(rn, gn, bn);
    const df = mx - mn;
    let h = 0;
    if (df !== 0) {
      if (mx === rn) h = (60 * ((gn - bn) / df) + 360) % 360;
      else if (mx === gn) h = (60 * ((bn - rn) / df) + 120) % 360;
      else h = (60 * ((rn - gn) / df) + 240) % 360;
    }
    const s = mx === 0 ? 0 : df / mx;
    return { h, s, v: mx };
  }

  function hsvToRgb(h, s, v) {
    const c = v * s;
    const hp = ((h % 360) + 360) % 360 / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r1 = 0;
    let g1 = 0;
    let b1 = 0;
    if (hp < 1) [r1, g1, b1] = [c, x, 0];
    else if (hp < 2) [r1, g1, b1] = [x, c, 0];
    else if (hp < 3) [r1, g1, b1] = [0, c, x];
    else if (hp < 4) [r1, g1, b1] = [0, x, c];
    else if (hp < 5) [r1, g1, b1] = [x, 0, c];
    else [r1, g1, b1] = [c, 0, x];
    const m = v - c;
    return {
      r: Math.min(255, Math.max(0, Math.round((r1 + m) * 255))),
      g: Math.min(255, Math.max(0, Math.round((g1 + m) * 255))),
      b: Math.min(255, Math.max(0, Math.round((b1 + m) * 255))),
    };
  }

  function generateEasyPalette(targetRgb) {
    const targetHsv = rgbToHsv(targetRgb.r, targetRgb.g, targetRgb.b);
    const baseS = Math.min(0.95, Math.max(0.45, targetHsv.s));
    const baseV = Math.min(0.92, Math.max(0.4, targetHsv.v));
    const palette = [{ ...targetRgb }];

    for (let k = 1; k < 16; k++) {
      const hue = (targetHsv.h + k * 22.5) % 360;
      let best = null;
      let bestMinDist = -1;

      for (let attempt = 0; attempt < 30; attempt++) {
        const s = Math.min(
          0.98,
          Math.max(0.35, baseS + (Math.random() * 0.28 - 0.14))
        );
        const v = Math.min(
          0.96,
          Math.max(0.32, baseV + (Math.random() * 0.28 - 0.14))
        );
        const cand = hsvToRgb(hue, s, v);
        let minDist = Infinity;
        for (const existing of palette) {
          const d = rgbDistance(existing, cand);
          if (d < minDist) minDist = d;
        }
        if (minDist > bestMinDist) {
          bestMinDist = minDist;
          best = cand;
        }
        if (minDist >= 35) break;
      }

      if (best) {
        palette.push(best);
      }
    }

    return shuffleArray(palette);
  }

  function renderPaletteUI(palette) {
    paletteGrid.innerHTML = "";
    state.selectedPaletteIndex = null;
    btnEasySubmit.disabled = true;

    palette.forEach((rgb, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-swatch";
      btn.style.backgroundColor = rgbString(rgb);
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", "false");
      btn.setAttribute("aria-label", `カラー候補 ${idx + 1}`);
      btn.addEventListener("click", () => {
        if (state.phase !== "guessing") return;
        state.selectedPaletteIndex = idx;
        btnEasySubmit.disabled = false;
        Array.from(paletteGrid.children).forEach((el, i) => {
          const sel = i === idx;
          el.classList.toggle("selected", sel);
          el.setAttribute("aria-checked", String(sel));
        });
      });
      paletteGrid.appendChild(btn);
    });
  }

  function toGrayscaleCanvas(colorImage) {
    const grayImage = grayCtx.createImageData(CANVAS_WIDTH, CANVAS_HEIGHT);
    const src = colorImage.data;
    const dst = grayImage.data;

    for (let i = 0; i < src.length; i += 4) {
      const lum = Math.round(
        0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]
      );
      dst[i] = lum;
      dst[i + 1] = lum;
      dst[i + 2] = lum;
      dst[i + 3] = src[i + 3];
    }
    grayCtx.putImageData(grayImage, 0, 0);
  }

  function resetColorReveal(pin) {
    canvasColor.style.transition = "none";
    canvasColor.classList.remove("revealed");
    void canvasColor.offsetWidth;
    canvasColor.style.transition = "";

    pinMarker.style.left = `${pin.x * 100}%`;
    pinMarker.style.top = `${pin.y * 100}%`;
  }

  function renderFlagImageAndPin(img, preferredHue) {
    colorCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    colorCtx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const colorImage = colorCtx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const pin = findValidPin(
      colorImage,
      CANVAS_WIDTH,
      CANVAS_HEIGHT,
      preferredHue
    );
    if (!pin) return null;

    toGrayscaleCanvas(colorImage);
    resetColorReveal(pin);
    return pin;
  }

  function renderPaintingImageAndPin(img, painting) {
    const ratio = Math.min(
      CANVAS_WIDTH / img.naturalWidth,
      CANVAS_HEIGHT / img.naturalHeight
    );
    const drawW = Math.round(img.naturalWidth * ratio);
    const drawH = Math.round(img.naturalHeight * ratio);
    const drawX = Math.round((CANVAS_WIDTH - drawW) / 2);
    const drawY = Math.round((CANVAS_HEIGHT - drawH) / 2);

    colorCtx.fillStyle = "#141414";
    colorCtx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    colorCtx.drawImage(img, drawX, drawY, drawW, drawH);

    const colorImage = colorCtx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const pin = findPaintingPin(
      colorImage,
      CANVAS_WIDTH,
      CANVAS_HEIGHT,
      { drawX, drawY, drawW, drawH },
      painting
    );
    if (!pin) return null;

    toGrayscaleCanvas(colorImage);
    resetColorReveal(pin);
    return pin;
  }

  function updateFaderVisual(slot) {
    const val = state.guessChannels[slot];
    const pct = (val / 255) * 100;
    const track = faderTracks[slot];
    if (!track) return;

    const fill = track.querySelector(".fader-fill");
    const thumb = track.querySelector(".fader-thumb");
    fill.style.height = `${pct}%`;
    thumb.style.bottom = `${pct}%`;
    track.setAttribute("aria-valuenow", String(val));
  }

  function updatePreview() {
    if (state.mode === "normal") {
      const guessRgb = getActiveModel().toRgb(state.guessChannels);
      previewSwatch.style.backgroundColor = rgbString(guessRgb);
      previewSwatch.classList.remove("hidden");
      previewHiddenMask.classList.add("hidden");
    } else {
      previewSwatch.classList.add("hidden");
      previewHiddenMask.classList.remove("hidden");
    }
  }

  function setChannelValue(slot, value) {
    const clamped = Math.min(255, Math.max(0, Math.round(value)));
    state.guessChannels[slot] = clamped;
    updateFaderVisual(slot);
    updatePreview();
  }

  function resetFaders() {
    state.guessChannels = [INITIAL_LEVEL, INITIAL_LEVEL, INITIAL_LEVEL];
    updateFaderVisual(0);
    updateFaderVisual(1);
    updateFaderVisual(2);
    updatePreview();
  }

  function stopTimer() {
    if (state.timerRafId !== null) {
      cancelAnimationFrame(state.timerRafId);
      state.timerRafId = null;
    }
  }

  function updateTimerDisplay(remainingMs) {
    const genreCfg = getGenreConfig();
    const totalMs = genreCfg.roundSeconds * 1000;
    const clampedMs = Math.max(0, remainingMs);
    const secondsLeft = Math.ceil(clampedMs / 1000);
    const pct = (clampedMs / totalMs) * 100;

    timerText.textContent = `${secondsLeft}s`;
    timerBar.style.width = `${pct}%`;

    timerBlock.classList.remove("timer-warn", "timer-danger");
    if (secondsLeft <= genreCfg.dangerSeconds) {
      timerBlock.classList.add("timer-danger");
    } else if (secondsLeft <= genreCfg.warnSeconds) {
      timerBlock.classList.add("timer-warn");
    }
  }

  function startTimer() {
    const totalMs = getGenreConfig().roundSeconds * 1000;
    stopTimer();
    state.roundDeadline = performance.now() + totalMs;
    updateTimerDisplay(totalMs);

    const tick = (now) => {
      if (state.phase !== "guessing") return;
      const remaining = state.roundDeadline - now;
      if (remaining <= 0) {
        updateTimerDisplay(0);
        finalizeRound(true);
        return;
      }
      updateTimerDisplay(remaining);
      state.timerRafId = requestAnimationFrame(tick);
    };

    state.timerRafId = requestAnimationFrame(tick);
  }

  function prefetchNextRound() {
    const nextIdx = state.roundIndex + 1;
    if (nextIdx >= state.deck.length) return;
    const nextItem = state.deck[nextIdx].item;
    if (state.genre === "paintings") {
      loadPaintingImage(nextItem).catch(() => {});
    } else {
      loadFlagSvgImage(nextItem.code).catch(() => {});
    }
  }

  function formatEntryLabel(entryItem) {
    if (state.genre === "paintings") {
      return `『${entryItem.title}』 / ${entryItem.artist}`;
    }
    return entryItem.name;
  }

  async function startRound() {
    const loadToken = ++state.roundLoadToken;
    const model = getActiveModel();
    const genreCfg = getGenreConfig();
    const modeShort = MODE_LABELS[state.mode].short;
    const totalMs = genreCfg.roundSeconds * 1000;

    state.phase = "loading";
    state.activeDrag = null;
    stopTimer();

    hudRound.textContent = `Round ${state.roundIndex + 1} / ${genreCfg.totalRounds}`;
    hudMode.textContent =
      state.mode === "easy"
        ? `${genreCfg.shortLabel} · ${modeShort}`
        : `${genreCfg.shortLabel} · ${modeShort} · ${model.label}`;
    hudScore.textContent = `${state.totalScore.toLocaleString()} pts`;

    panelResult.classList.add("hidden");
    if (state.mode === "easy") {
      panelControls.classList.add("hidden");
      panelEasy.classList.remove("hidden");
      paletteGrid.innerHTML = "";
      btnEasySubmit.disabled = true;
    } else {
      panelEasy.classList.add("hidden");
      panelControls.classList.remove("hidden");
      btnSubmit.disabled = true;
      resetFaders();
    }

    pinMarker.classList.add("hidden");
    stageLoading.textContent =
      state.genre === "paintings" ? "名画を読み込み中..." : "国旗を読み込み中...";
    stageLoading.classList.remove("hidden");
    grayCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    colorCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    canvasColor.classList.remove("revealed");
    updateTimerDisplay(totalMs);

    while (true) {
      if (loadToken !== state.roundLoadToken) return;
      const entry = state.deck[state.roundIndex];
      const item = entry.item;

      stageCountry.textContent = formatEntryLabel(item);
      stageCountry.classList.toggle("is-painting", state.genre === "paintings");
      stageCountry.classList.remove("hidden");
      stageStatus.textContent =
        state.genre === "paintings"
          ? "名画を読み込んでいます..."
          : "国旗SVGを読み込んでいます...";

      try {
        let pin = null;
        if (state.genre === "paintings") {
          const img = await loadPaintingImage(item);
          if (loadToken !== state.roundLoadToken) return;
          pin = renderPaintingImageAndPin(img, item);
        } else {
          const img = await loadFlagSvgImage(item.code);
          if (loadToken !== state.roundLoadToken) return;
          pin = renderFlagImageAndPin(img, entry.preferredHue);
        }

        if (!pin) {
          throw new Error(`No valid chromatic pin found`);
        }

        state.target = pin.rgb;
        state.phase = "guessing";
        stageLoading.classList.add("hidden");
        pinMarker.classList.remove("hidden");

        if (state.mode === "easy") {
          state.palette = generateEasyPalette(state.target);
          renderPaletteUI(state.palette);
          stageStatus.innerHTML =
            'ピンの先端が指す元の色を<br class="mobile-br" />16色パレットから選択してください';
        } else {
          btnSubmit.disabled = false;
          stageStatus.innerHTML = `ピンの先端が指す元の色を<br class="mobile-br" />${model.label}レバーで推測してください`;
        }

        startTimer();
        prefetchNextRound();
        return;
      } catch (_err) {
        if (loadToken !== state.roundLoadToken) return;

        if (state.nextFallbackIndex < state.shuffledPool.length) {
          state.deck[state.roundIndex] =
            state.shuffledPool[state.nextFallbackIndex++];
        } else {
          stageLoading.classList.add("hidden");
          stageStatus.textContent =
            "画像の読み込みに失敗しました。ネットワーク接続を確認して再読み込みしてください。";
          return;
        }
      }
    }
  }

  function rgbToOklab(r, g, b) {
    const toLinear = (c) => {
      const v = c / 255;
      return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    const lr = toLinear(r);
    const lg = toLinear(g);
    const lb = toLinear(b);

    const l = Math.cbrt(
      0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
    );
    const m = Math.cbrt(
      0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
    );
    const s = Math.cbrt(
      0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb
    );

    return {
      L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    };
  }

  function calculateOklabScore(targetRgb, guessRgb) {
    const t = rgbToOklab(targetRgb.r, targetRgb.g, targetRgb.b);
    const g = rgbToOklab(guessRgb.r, guessRgb.g, guessRgb.b);
    const distance = rgbDistance(targetRgb, guessRgb);

    const Ct = Math.hypot(t.a, t.b);
    const Cg = Math.hypot(g.a, g.b);
    const exactRgb =
      targetRgb.r === guessRgb.r &&
      targetRgb.g === guessRgb.g &&
      targetRgb.b === guessRgb.b;

    let thetaDeg = 0;
    if (Ct > 0 && Cg > 0) {
      const cosTheta = Math.max(
        -1,
        Math.min(1, (t.a * g.a + t.b * g.b) / (Ct * Cg))
      );
      thetaDeg = Math.acos(cosTheta) * (180 / Math.PI);
    }

    let wc = 1;
    let sHue = 0;
    if (exactRgb || (Ct === 0 && Cg === 0)) {
      thetaDeg = 0;
      wc = 1;
      sHue = 1;
    } else if (Cg < 0.015) {
      wc = 0;
      sHue = 0;
    } else {
      wc = Cg >= 0.035 ? 1 : (Cg - 0.015) / 0.02;
      const thetaEff = Math.max(0, thetaDeg - 8);
      sHue = wc * Math.max(0, 1 - Math.pow(thetaEff / 82, 1.3));
    }

    const relErr = Math.hypot(t.a - g.a, t.b - g.b) / Math.max(Ct, 0.04);
    const rEff = Math.max(0, relErr - 0.12);
    const sChroma = Math.max(0, 1 - Math.pow(rEff / 0.88, 1.3));

    const dL = Math.abs(t.L - g.L);
    const dLEff = Math.max(0, dL - 0.03);
    const sLight = Math.max(0, 1 - Math.pow(dLEff / 0.32, 1.3));

    const scoreHue = Math.round(2000 * sHue);
    const scoreChroma = Math.round(2000 * sChroma);
    const scoreLight = Math.round(1000 * sLight);
    const score = scoreHue + scoreChroma + scoreLight;

    return {
      distance,
      scoreHue,
      scoreChroma,
      scoreLight,
      sHue,
      sChroma,
      sLight,
      score,
      thetaDeg,
      wc,
      relErr,
      dL,
      Ct,
      Cg,
      targetLab: t,
      guessLab: g,
      grayPenalty: !exactRgb && Cg < 0.015,
    };
  }

  function formatSignedDelta(prefix, value) {
    const sign = value > 0 ? "+" : value < 0 ? "-" : "";
    return `${prefix} ${sign}${Math.abs(value)}`;
  }

  function finalizeRound(timedOut) {
    if (state.phase !== "guessing") return;
    state.phase = "round_result";
    state.activeDrag = null;
    stopTimer();

    const model = getActiveModel();
    const genreCfg = getGenreConfig();
    const currentItem = state.deck[state.roundIndex].item;
    const targetSnapshot = { ...state.target };

    let unselected = false;
    let guessRgb = null;
    let metrics = null;

    if (state.mode === "easy") {
      if (state.selectedPaletteIndex === null) {
        unselected = true;
        guessRgb = { r: 0, g: 0, b: 0 };
        const tLab = rgbToOklab(
          targetSnapshot.r,
          targetSnapshot.g,
          targetSnapshot.b
        );
        metrics = {
          distance: 0,
          scoreHue: 0,
          scoreChroma: 0,
          scoreLight: 0,
          sHue: 0,
          sChroma: 0,
          sLight: 0,
          score: 0,
          thetaDeg: 0,
          wc: 0,
          relErr: 0,
          dL: 0,
          Ct: Math.hypot(tLab.a, tLab.b),
          Cg: 0,
          targetLab: tLab,
          guessLab: null,
          grayPenalty: false,
        };
      } else {
        guessRgb = { ...state.palette[state.selectedPaletteIndex] };
        metrics = calculateOklabScore(targetSnapshot, guessRgb);
      }
    } else {
      const guessChannelsSnapshot = state.guessChannels.slice();
      guessRgb = model.toRgb(guessChannelsSnapshot);
      metrics = calculateOklabScore(targetSnapshot, guessRgb);
    }

    const { distance, scoreHue, scoreChroma, scoreLight, score } = metrics;
    const isPerfect = !unselected && score === 5000;

    state.totalScore += score;
    state.history.push({
      round: state.roundIndex + 1,
      label: formatEntryLabel(currentItem),
      target: targetSnapshot,
      guess: unselected ? null : guessRgb,
      unselected,
      score,
      scoreHue,
      scoreChroma,
      scoreLight,
      timedOut,
      isPerfect,
    });

    // Update HUD and reveal full color image
    hudScore.textContent = `${state.totalScore.toLocaleString()} pts`;
    canvasColor.classList.add("revealed");
    if (unselected) {
      stageStatus.textContent = "時間切れ（未選択のため 0 点）";
    } else if (timedOut) {
      stageStatus.textContent = "時間切れ！選択中の色で採点しました";
    } else {
      stageStatus.textContent = "元の色を復元しました";
    }
    stageCountry.textContent = formatEntryLabel(currentItem);
    stageCountry.classList.remove("hidden");

    // Show round result panel
    panelControls.classList.add("hidden");
    panelEasy.classList.add("hidden");
    panelResult.classList.remove("hidden");

    resultScoreEl.textContent = score.toLocaleString();
    badgePerfect.classList.toggle("hidden", !isPerfect);
    badgeUnselected.classList.toggle("hidden", !unselected);
    badgeTimeup.classList.toggle("hidden", !timedOut);

    swatchTarget.style.backgroundColor = rgbString(targetSnapshot);
    hexTarget.textContent = rgbToHex(targetSnapshot);

    if (unselected) {
      swatchGuess.style.backgroundColor = "#1a1a1a";
      hexGuess.textContent = "未選択";
      deltaREl.textContent = "ΔR —";
      deltaGEl.textContent = "ΔG —";
      deltaBEl.textContent = "ΔB —";
      diffTotal.textContent = "—";
      oklabThetaVal.textContent = "角度差 θ —";
      oklabRelVal.textContent = "彩度誤差 r —";
      oklabDlVal.textContent = "ΔL —";
      oklabGrayNote.classList.add("hidden");
    } else {
      swatchGuess.style.backgroundColor = rgbString(guessRgb);
      hexGuess.textContent = rgbToHex(guessRgb);
      deltaREl.textContent = formatSignedDelta(
        "ΔR",
        guessRgb.r - targetSnapshot.r
      );
      deltaGEl.textContent = formatSignedDelta(
        "ΔG",
        guessRgb.g - targetSnapshot.g
      );
      deltaBEl.textContent = formatSignedDelta(
        "ΔB",
        guessRgb.b - targetSnapshot.b
      );
      diffTotal.textContent = distance.toFixed(1);
      oklabThetaVal.textContent = `角度差 θ ${metrics.thetaDeg.toFixed(1)}°`;
      oklabRelVal.textContent = `彩度誤差 r ${(metrics.relErr * 100).toFixed(0)}%`;
      oklabDlVal.textContent = `ΔL ${(metrics.dL * 100).toFixed(1)}%`;
      oklabGrayNote.classList.toggle("hidden", !metrics.grayPenalty);
    }

    evalHueVal.textContent = `${scoreHue.toLocaleString()} / 2,000 pt`;
    evalHueBar.style.width = `${Math.min(100, (scoreHue / 2000) * 100)}%`;
    evalChromaVal.textContent = `${scoreChroma.toLocaleString()} / 2,000 pt`;
    evalChromaBar.style.width = `${Math.min(100, (scoreChroma / 2000) * 100)}%`;
    evalLightVal.textContent = `${scoreLight.toLocaleString()} / 1,000 pt`;
    evalLightBar.style.width = `${Math.min(100, (scoreLight / 1000) * 100)}%`;

    state.lastVizData = {
      targetRgb: targetSnapshot,
      guessRgb: unselected ? null : guessRgb,
      unselected,
      metrics,
    };

    setVizTab(state.vizTab);
    requestAnimationFrame(() => {
      if (state.phase === "round_result") drawResultVisualizers();
    });

    btnNext.textContent =
      state.roundIndex + 1 < genreCfg.totalRounds
        ? "次の問題へ"
        : "最終結果を見る";
  }

  function showFinalScreen() {
    const genreCfg = getGenreConfig();
    const model = getActiveModel();
    const modeLabel = MODE_LABELS[state.mode].full;

    state.phase = "final";
    stopTimer();
    showScreen(screenFinal);

    finalModeBadge.textContent =
      state.mode === "easy"
        ? `${genreCfg.label} · ${modeLabel}`
        : `${genreCfg.label} · ${modeLabel} · ${model.label}`;
    finalTotalScore.textContent = state.totalScore.toLocaleString();
    finalMaxScore.textContent = `/ ${genreCfg.maxScore.toLocaleString()} 点`;
    const totalPct = Math.min(100, (state.totalScore / genreCfg.maxScore) * 100);
    finalBarFill.style.width = `${totalPct}%`;

    finalList.innerHTML = "";
    for (const entry of state.history) {
      const row = document.createElement("div");
      row.className = "final-row";

      const roundEl = document.createElement("span");
      roundEl.className = "final-round-num";
      roundEl.textContent = `#${entry.round}`;

      const countryEl = document.createElement("div");
      countryEl.className = "final-country";
      countryEl.textContent = entry.label;
      if (entry.timedOut) {
        const tag = document.createElement("span");
        tag.className = "final-timeup-tag";
        tag.textContent = entry.unselected ? "TIME UP · 未選択" : "TIME UP";
        countryEl.appendChild(tag);
      }

      const swatchesEl = document.createElement("div");
      swatchesEl.className = "final-mini-swatches";

      const targetWrap = document.createElement("div");
      targetWrap.className = "mini-chip-wrap";
      const targetChip = document.createElement("span");
      targetChip.className = "mini-chip";
      targetChip.style.backgroundColor = rgbString(entry.target);
      const targetTxt = document.createElement("span");
      targetTxt.textContent = "正解";
      targetWrap.append(targetChip, targetTxt);

      const guessWrap = document.createElement("div");
      guessWrap.className = "mini-chip-wrap";
      const guessChip = document.createElement("span");
      guessChip.className = "mini-chip";
      guessChip.style.backgroundColor = entry.unselected
        ? "#1a1a1a"
        : rgbString(entry.guess);
      const guessTxt = document.createElement("span");
      guessTxt.textContent = entry.unselected ? "未選択" : "推測";
      guessWrap.append(guessChip, guessTxt);

      swatchesEl.append(targetWrap, guessWrap);

      const scoreEl = document.createElement("div");
      scoreEl.className = "final-row-score";
      scoreEl.textContent = `${entry.score.toLocaleString()} 点`;

      row.append(roundEl, countryEl, swatchesEl, scoreEl);
      finalList.appendChild(row);
    }
  }

  function openGenreScreen(mode) {
    setSettingsOpen(false);
    state.mode = mode;
    state.phase = "genre";
    const model = getActiveModel();
    const modeFull = MODE_LABELS[mode].full;
    genreModeBadge.textContent =
      mode === "easy" ? modeFull : `${modeFull} · ${model.label}`;
    showScreen(screenGenre);
  }

  function startGame(mode, genre) {
    setSettingsOpen(false);
    state.mode = mode;
    state.genre = genre;
    screenPlay.classList.toggle("mode-hard", state.mode === "hard");
    applyColorModelUI();
    buildDeck();
    state.roundIndex = 0;
    state.totalScore = 0;
    state.history = [];
    showScreen(screenPlay);
    startRound();
  }

  // Settings events
  btnSettings.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = settingsPanel.classList.contains("hidden");
    setSettingsOpen(isHidden);
  });

  btnSettingsClose.addEventListener("click", () => {
    setSettingsOpen(false);
  });

  colorModelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextModel = btn.dataset.colorModel === "cym" ? "cym" : "rgb";
      state.colorModel = nextModel;
      saveColorModel(nextModel);
      applyColorModelUI();
    });
  });

  document.addEventListener("click", (e) => {
    if (
      !settingsPanel.classList.contains("hidden") &&
      !settingsPanel.contains(e.target) &&
      !btnSettings.contains(e.target)
    ) {
      setSettingsOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !settingsPanel.classList.contains("hidden")) {
      setSettingsOpen(false);
    }
  });

  // Fader pointer & keyboard interaction
  function valueFromPointer(track, clientY) {
    const rect = track.getBoundingClientRect();
    if (rect.height <= 0) return INITIAL_LEVEL;
    const ratio = (rect.bottom - clientY) / rect.height;
    return Math.round(Math.min(1, Math.max(0, ratio)) * 255);
  }

  faderTracks.forEach((track) => {
    const slot = Number(track.dataset.slot);

    track.addEventListener("pointerdown", (e) => {
      if (state.phase !== "guessing" || state.mode === "easy") return;
      e.preventDefault();
      state.activeDrag = { slot, pointerId: e.pointerId, track };
      track.setPointerCapture(e.pointerId);
      setChannelValue(slot, valueFromPointer(track, e.clientY));
    });

    track.addEventListener("pointermove", (e) => {
      if (
        state.phase !== "guessing" ||
        state.mode === "easy" ||
        !state.activeDrag ||
        state.activeDrag.track !== track ||
        state.activeDrag.pointerId !== e.pointerId
      ) {
        return;
      }
      setChannelValue(slot, valueFromPointer(track, e.clientY));
    });

    const endDrag = (e) => {
      if (
        state.activeDrag &&
        state.activeDrag.track === track &&
        state.activeDrag.pointerId === e.pointerId
      ) {
        if (track.hasPointerCapture(e.pointerId)) {
          track.releasePointerCapture(e.pointerId);
        }
        state.activeDrag = null;
      }
    };

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);

    track.addEventListener("keydown", (e) => {
      if (state.phase !== "guessing" || state.mode === "easy") return;
      const cur = state.guessChannels[slot];
      let next = null;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") next = cur + 5;
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = cur - 5;
      else if (e.key === "PageUp") next = cur + 20;
      else if (e.key === "PageDown") next = cur - 20;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 255;

      if (next !== null) {
        e.preventDefault();
        setChannelValue(slot, next);
      }
    });
  });

  function setVizTab(tab) {
    state.vizTab = tab === "oklab-map" ? "oklab-map" : "rgb-planes";
    const isRgb = state.vizTab === "rgb-planes";

    vizPanelRgb.classList.toggle("hidden", !isRgb);
    vizPanelOklab.classList.toggle("hidden", isRgb);

    vizTabButtons.forEach((btn) => {
      const active = btn.dataset.vizTab === state.vizTab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (state.phase === "round_result") {
      drawResultVisualizers();
      requestAnimationFrame(() => {
        if (state.phase === "round_result") drawResultVisualizers();
      });
    }
  }

  function drawPlanePointLabel(ctx, text, px, py, plotRight, plotTop) {
    ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    const offX = px > plotRight - 14 ? -11 : 9;
    const offY = py < plotTop + 14 ? 11 : -8;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(15, 15, 15, 0.85)";
    ctx.fillText(text, px + offX + 1, py + offY + 1);
    ctx.fillStyle = "#f5f5f5";
    ctx.fillText(text, px + offX, py + offY);
  }

  function drawSingleRgbPlane(canvas, cfg, targetRgb, guessRgb, unselected) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const size = rect.width > 20 ? rect.width : 150;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetPx = Math.round(size * dpr);

    if (canvas.width !== targetPx || canvas.height !== targetPx) {
      canvas.width = targetPx;
      canvas.height = targetPx;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const padL = 20;
    const padR = 10;
    const padT = 18;
    const padB = 18;
    const plotW = Math.max(40, size - padL - padR);
    const plotH = Math.max(40, size - padT - padB);
    const plotLeft = padL;
    const plotTop = padT;
    const plotRight = padL + plotW;
    const plotBottom = padT + plotH;

    // Header title
    ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    ctx.fillStyle = cfg.xColor;
    ctx.fillText(cfg.xLabel, size * 0.5 - 6, 9);
    ctx.textAlign = "center";
    ctx.fillStyle = "#737373";
    ctx.fillText("×", size * 0.5, 9);
    ctx.textAlign = "left";
    ctx.fillStyle = cfg.yColor;
    ctx.fillText(cfg.yLabel, size * 0.5 + 6, 9);

    // Subtle 2-axis gradient background inside plot area
    ctx.fillStyle = "#141414";
    ctx.fillRect(plotLeft, plotTop, plotW, plotH);

    const gradX = ctx.createLinearGradient(plotLeft, 0, plotRight, 0);
    gradX.addColorStop(0, "rgba(0,0,0,0)");
    gradX.addColorStop(1, cfg.xFill);
    ctx.fillStyle = gradX;
    ctx.fillRect(plotLeft, plotTop, plotW, plotH);

    const gradY = ctx.createLinearGradient(0, plotBottom, 0, plotTop);
    gradY.addColorStop(0, "rgba(0,0,0,0)");
    gradY.addColorStop(1, cfg.yFill);
    ctx.fillStyle = gradY;
    ctx.fillRect(plotLeft, plotTop, plotW, plotH);

    // Grid lines (0, 128, 255)
    const toPxX = (val) => plotLeft + (val / 255) * plotW;
    const toPxY = (val) => plotBottom - (val / 255) * plotH;
    const midX = toPxX(128);
    const midY = toPxY(128);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, plotTop);
    ctx.lineTo(midX, plotBottom);
    ctx.moveTo(plotLeft, midY);
    ctx.lineTo(plotRight, midY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.strokeRect(plotLeft, plotTop, plotW, plotH);

    // Gray axis diagonal (X == Y)
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = "rgba(212, 212, 212, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(plotLeft, plotBottom);
    ctx.lineTo(plotRight, plotTop);
    ctx.stroke();
    ctx.restore();

    // Axis ticks (0, 128, 255)
    ctx.font = "500 8px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#8a8a8a";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText("255", plotLeft - 3, plotTop + 3);
    ctx.fillText("128", plotLeft - 3, midY);
    ctx.fillText("0", plotLeft - 3, plotBottom - 2);

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("0", plotLeft + 2, plotBottom + 3);
    ctx.fillText("128", midX, plotBottom + 3);
    ctx.fillText("255", plotRight - 4, plotBottom + 3);

    const txVal = targetRgb[cfg.xKey];
    const tyVal = targetRgb[cfg.yKey];
    const tx = toPxX(txVal);
    const ty = toPxY(tyVal);

    if (!unselected && guessRgb) {
      const gxVal = guessRgb[cfg.xKey];
      const gyVal = guessRgb[cfg.yKey];
      const gx = toPxX(gxVal);
      const gy = toPxY(gyVal);

      // Axis projection guides
      ctx.save();
      ctx.setLineDash([2, 2]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx, plotBottom);
      ctx.moveTo(tx, ty);
      ctx.lineTo(plotLeft, ty);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, plotBottom);
      ctx.moveTo(gx, gy);
      ctx.lineTo(plotLeft, gy);
      ctx.stroke();
      ctx.restore();

      // Error vector line (Guess -> Target)
      const dx = tx - gx;
      const dy = ty - gy;
      const distPx = Math.hypot(dx, dy);
      if (distPx > 2) {
        ctx.save();
        ctx.setLineDash([3, 2]);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();

        if (distPx > 12) {
          const ang = Math.atan2(dy, dx);
          const headLen = 5.5;
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.beginPath();
          ctx.moveTo(tx - Math.cos(ang) * 5, ty - Math.sin(ang) * 5);
          ctx.lineTo(
            tx - Math.cos(ang) * (5 + headLen) + Math.sin(ang) * 3,
            ty - Math.sin(ang) * (5 + headLen) - Math.cos(ang) * 3
          );
          ctx.lineTo(
            tx - Math.cos(ang) * (5 + headLen) - Math.sin(ang) * 3,
            ty - Math.sin(ang) * (5 + headLen) + Math.cos(ang) * 3
          );
          ctx.closePath();
          ctx.fill();
        }
      }

      // Guess diamond (G)
      const r = 5;
      ctx.beginPath();
      ctx.moveTo(gx, gy - r);
      ctx.lineTo(gx + r, gy);
      ctx.lineTo(gx, gy + r);
      ctx.lineTo(gx - r, gy);
      ctx.closePath();
      ctx.fillStyle = rgbString(guessRgb);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#e5e5e5";
      ctx.stroke();
      drawPlanePointLabel(ctx, "G", gx, gy, plotRight, plotTop);
    }

    // Target circle (T)
    ctx.fillStyle = rgbString(targetRgb);
    ctx.beginPath();
    ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "#111111";
    ctx.stroke();
    drawPlanePointLabel(ctx, "T", tx, ty, plotRight, plotTop);
  }

  function drawRgbPlanes() {
    if (!state.lastVizData) return;
    const { targetRgb, guessRgb, unselected } = state.lastVizData;
    const planes = [
      {
        canvas: canvasPlaneRg,
        xKey: "r",
        yKey: "g",
        xLabel: "R",
        yLabel: "G",
        xColor: "#f87171",
        yColor: "#4ade80",
        xFill: "rgba(239, 68, 68, 0.14)",
        yFill: "rgba(34, 197, 94, 0.14)",
      },
      {
        canvas: canvasPlaneGb,
        xKey: "g",
        yKey: "b",
        xLabel: "G",
        yLabel: "B",
        xColor: "#4ade80",
        yColor: "#60a5fa",
        xFill: "rgba(34, 197, 94, 0.14)",
        yFill: "rgba(59, 130, 246, 0.14)",
      },
      {
        canvas: canvasPlaneBr,
        xKey: "b",
        yKey: "r",
        xLabel: "B",
        yLabel: "R",
        xColor: "#60a5fa",
        yColor: "#f87171",
        xFill: "rgba(59, 130, 246, 0.14)",
        yFill: "rgba(239, 68, 68, 0.14)",
      },
    ];

    for (const cfg of planes) {
      drawSingleRgbPlane(cfg.canvas, cfg, targetRgb, guessRgb, unselected);
    }
  }

  function drawOklabMap() {
    if (!state.lastVizData) return;
    const { targetRgb, guessRgb, unselected, metrics } = state.lastVizData;
    const { targetLab, guessLab, Ct, Cg } = metrics;

    // Update Lightness (L) vertical bar markers
    const ltPct = Math.max(0, Math.min(100, targetLab.L * 100));
    oklabLMarkerTarget.style.bottom = `${ltPct.toFixed(1)}%`;
    oklabLTargetVal.textContent = `T: ${Math.round(ltPct)}%`;

    if (!unselected && guessLab) {
      const lgPct = Math.max(0, Math.min(100, guessLab.L * 100));
      oklabLMarkerGuess.classList.remove("hidden");
      oklabLMarkerGuess.style.bottom = `${lgPct.toFixed(1)}%`;
      oklabLGuessVal.textContent = `G: ${Math.round(lgPct)}%`;
    } else {
      oklabLMarkerGuess.classList.add("hidden");
      oklabLGuessVal.textContent = "G: —";
    }

    if (!canvasOklabAb) return;
    const ctx = canvasOklabAb.getContext("2d");
    if (!ctx) return;

    const rect = canvasOklabAb.getBoundingClientRect();
    const width = rect.width > 20 ? rect.width : 240;
    const height = rect.height > 20 ? rect.height : 196;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (canvasOklabAb.width !== targetW || canvasOklabAb.height !== targetH) {
      canvasOklabAb.width = targetW;
      canvasOklabAb.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const radiusPx = Math.max(40, Math.min(width, height) * 0.5 - 24);
    const maxLabR = Math.min(0.4, Math.max(0.24, Ct * 1.28, Cg * 1.28));
    const scale = radiusPx / maxLabR;

    // Outer subtle radial tint
    const bgGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radiusPx);
    bgGrad.addColorStop(0, "rgba(128, 128, 128, 0.16)");
    bgGrad.addColorStop(1, "rgba(30, 30, 30, 0.04)");
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
    ctx.fill();

    // Concentric reference rings
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;
    for (const frac of [0.5, 1]) {
      ctx.beginPath();
      ctx.arc(cx, cy, radiusPx * frac, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Gray penalty threshold rings (0.015 zero-score / 0.035 full weight)
    const zeroRingPx = 0.015 * scale;
    const rampRingPx = 0.035 * scale;
    ctx.fillStyle = "rgba(239, 68, 68, 0.12)";
    ctx.beginPath();
    ctx.arc(cx, cy, zeroRingPx, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = "rgba(252, 165, 165, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, rampRingPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Axes (+a right, -a left, +b up, -b down)
    ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - radiusPx, cy);
    ctx.lineTo(cx + radiusPx, cy);
    ctx.moveTo(cx, cy - radiusPx);
    ctx.lineTo(cx, cy + radiusPx);
    ctx.stroke();

    // Axis hue landmarks
    const landmarks = [
      { x: cx + radiusPx + 11, y: cy, color: "#f472b6", text: "+a" },
      { x: cx - radiusPx - 11, y: cy, color: "#4ade80", text: "-a" },
      { x: cx, y: cy - radiusPx - 10, color: "#facc15", text: "+b" },
      { x: cx, y: cy + radiusPx + 11, color: "#60a5fa", text: "-b" },
    ];
    ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const lm of landmarks) {
      ctx.fillStyle = lm.color;
      ctx.fillText(lm.text, lm.x, lm.y);
    }

    // Center GRAY dot & label
    ctx.fillStyle = "#a3a3a3";
    ctx.beginPath();
    ctx.arc(cx, cy, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "700 8px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#a3a3a3";
    ctx.fillText("GRAY", cx + 14, cy + 9);

    const tx = cx + targetLab.a * scale;
    const ty = cy - targetLab.b * scale;
    const gx = !unselected && guessLab ? cx + guessLab.a * scale : null;
    const gy = !unselected && guessLab ? cy - guessLab.b * scale : null;

    // Target chroma dead-zone ring (r = 0.12 * max(Ct, 0.04))
    const deadZonePx = 0.12 * Math.max(Ct, 0.04) * scale;
    ctx.save();
    ctx.setLineDash([2, 2]);
    ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(tx, ty, deadZonePx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Highlighted angle arc theta between target & guess vectors
    if (
      !unselected &&
      guessLab &&
      Ct > 0.005 &&
      Cg > 0.005
    ) {
      const angT = Math.atan2(-targetLab.b, targetLab.a);
      const angG = Math.atan2(-guessLab.b, guessLab.a);
      const deltaAng =
        ((angG - angT + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
      const arcRadius = Math.max(
        14,
        Math.min(radiusPx * 0.52, Math.min(Ct, Cg) * scale * 0.65)
      );

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, arcRadius, angT, angT + deltaAng, deltaAng < 0);
      ctx.closePath();
      ctx.fillStyle = "rgba(167, 139, 250, 0.2)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, arcRadius, angT, angT + deltaAng, deltaAng < 0);
      ctx.strokeStyle = "rgba(196, 181, 253, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // Solid vector to Target
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    // Dashed vector to Guess
    if (gx !== null && gy !== null) {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = "#d4d4d4";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.restore();

      // Guess diamond
      const r = 5;
      ctx.beginPath();
      ctx.moveTo(gx, gy - r);
      ctx.lineTo(gx + r, gy);
      ctx.lineTo(gx, gy + r);
      ctx.lineTo(gx - r, gy);
      ctx.closePath();
      ctx.fillStyle = rgbString(guessRgb);
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#e5e5e5";
      ctx.stroke();

      ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = "#f5f5f5";
      ctx.fillText("G", gx + 9, gy - 8);
    }

    // Target circle
    ctx.fillStyle = rgbString(targetRgb);
    ctx.beginPath();
    ctx.arc(tx, ty, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "#111111";
    ctx.stroke();

    ctx.font = "700 9px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("T", tx + 9, ty - 8);
  }

  function drawResultVisualizers() {
    if (!state.lastVizData) return;
    if (state.vizTab === "oklab-map") {
      drawOklabMap();
    } else {
      drawRgbPlanes();
    }
  }

  vizTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setVizTab(btn.dataset.vizTab);
    });
  });

  window.addEventListener("resize", () => {
    if (state.phase === "round_result") {
      drawResultVisualizers();
    }
  });

  // Navigation buttons
  document.querySelectorAll(".mode-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const m = btn.dataset.mode;
      const mode = m === "hard" ? "hard" : m === "easy" ? "easy" : "normal";
      openGenreScreen(mode);
    });
  });

  document.querySelectorAll(".genre-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const genre = btn.dataset.genre === "paintings" ? "paintings" : "flags";
      startGame(state.mode, genre);
    });
  });

  btnGenreBack.addEventListener("click", () => {
    state.phase = "title";
    showScreen(screenTitle);
  });

  btnSubmit.addEventListener("click", () => {
    finalizeRound(false);
  });

  btnEasySubmit.addEventListener("click", () => {
    finalizeRound(false);
  });

  btnNext.addEventListener("click", () => {
    if (state.phase !== "round_result") return;
    const totalRounds = getGenreConfig().totalRounds;
    if (state.roundIndex + 1 < totalRounds) {
      state.roundIndex += 1;
      startRound();
    } else {
      showFinalScreen();
    }
  });

  btnRetry.addEventListener("click", () => {
    startGame(state.mode, state.genre);
  });

  function goToHome() {
    state.roundLoadToken += 1;
    state.phase = "title";
    state.activeDrag = null;
    stopTimer();
    showScreen(screenTitle);
  }

  btnHome.addEventListener("click", goToHome);
  btnPlayHome.addEventListener("click", goToHome);

  // Export OKLab scoring utilities for automated tests
  window.FlagColorGame = window.FlagColorGame || {};
  window.FlagColorGame.rgbToOklab = rgbToOklab;
  window.FlagColorGame.calculateOklabScore = calculateOklabScore;

  // Initialize UI with stored color model
  applyColorModelUI();
})();
