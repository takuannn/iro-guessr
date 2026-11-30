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
  const evalDistPct = document.getElementById("eval-dist-pct");
  const evalDistBar = document.getElementById("eval-dist-bar");
  const evalVecPct = document.getElementById("eval-vec-pct");
  const evalVecBar = document.getElementById("eval-vec-bar");
  const canvasCube = document.getElementById("canvas-cube");
  const cubeCtx = canvasCube.getContext("2d");
  const cubeAxesLabel = document.getElementById("cube-axes-label");
  const diffTotal = document.getElementById("diff-total");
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
    lastCubeData: null,
    cubeView: {
      yaw: 0.62,
      pitch: 0.42,
      dragging: false,
      lastX: 0,
      lastY: 0,
      pointerId: null,
    },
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

  function isUsableDummyColor(rgb) {
    const chroma = Math.max(rgb.r, rgb.g, rgb.b) - Math.min(rgb.r, rgb.g, rgb.b);
    if (chroma < 25) return false;
    if (rgb.r >= 225 && rgb.g >= 225 && rgb.b >= 225) return false;
    if (rgb.r <= 30 && rgb.g <= 30 && rgb.b <= 30) return false;
    return true;
  }

  function randomRgbAtDistance(base, minD, maxD) {
    // Random unit direction on 3D sphere
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const sinTheta = Math.sqrt(1 - u * u);
    const dx = sinTheta * Math.cos(phi);
    const dy = sinTheta * Math.sin(phi);
    const dz = u;
    const dist = minD + Math.random() * (maxD - minD);
    return {
      r: Math.min(255, Math.max(0, Math.round(base.r + dx * dist))),
      g: Math.min(255, Math.max(0, Math.round(base.g + dy * dist))),
      b: Math.min(255, Math.max(0, Math.round(base.b + dz * dist))),
    };
  }

  function generateEasyPalette(targetRgb) {
    const palette = [{ ...targetRgb }];

    function isDistinct(cand, minPairDist) {
      return palette.every((existing) => rgbDistance(existing, cand) >= minPairDist);
    }

    function addBucket(count, maker, minPairDist) {
      let added = 0;
      let attempts = 0;
      while (added < count && attempts < 500) {
        attempts++;
        const cand = maker(attempts);
        if (!cand) continue;
        if (!isUsableDummyColor(cand)) continue;
        if (!isDistinct(cand, minPairDist)) continue;
        palette.push(cand);
        added++;
      }
      return added;
    }

    // 6 near dummies (distance 35..80)
    addBucket(6, (attempt) => {
      const minD = attempt > 300 ? 28 : 35;
      const maxD = attempt > 300 ? 90 : 80;
      const cand = randomRgbAtDistance(targetRgb, minD, maxD);
      const d = rgbDistance(cand, targetRgb);
      return d >= minD && d <= maxD ? cand : null;
    }, 25);

    // 5 mid dummies (distance 80..140)
    addBucket(5, (attempt) => {
      const minD = attempt > 300 ? 70 : 80;
      const maxD = attempt > 300 ? 155 : 140;
      const cand = randomRgbAtDistance(targetRgb, minD, maxD);
      const d = rgbDistance(cand, targetRgb);
      return d >= minD && d <= maxD ? cand : null;
    }, 25);

    // 4 distinct-hue chromatic dummies
    const targetHsv = rgbToHsv(targetRgb.r, targetRgb.g, targetRgb.b);
    addBucket(4, () => {
      const offset = 60 + Math.random() * 240; // >= 60 deg away from target hue
      const h = (targetHsv.h + offset) % 360;
      const s = 0.55 + Math.random() * 0.4;
      const v = 0.4 + Math.random() * 0.55;
      return hsvToRgb(h, s, v);
    }, 25);

    // Safety top-up to strictly guarantee 16 swatches
    let safetyAttempts = 0;
    while (palette.length < 16 && safetyAttempts < 500) {
      safetyAttempts++;
      const minPair = safetyAttempts > 250 ? 16 : 25;
      const cand = hsvToRgb(
        Math.random() * 360,
        0.45 + Math.random() * 0.5,
        0.35 + Math.random() * 0.6
      );
      if (isUsableDummyColor(cand) && isDistinct(cand, minPair)) {
        palette.push(cand);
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

  function calculateHybridScore(targetRgb, guessRgb) {
    const dx = targetRgb.r - guessRgb.r;
    const dy = targetRgb.g - guessRgb.g;
    const dz = targetRgb.b - guessRgb.b;
    const distance = Math.hypot(dx, dy, dz);

    const dEff = Math.max(0, distance - 12);
    const sDist = Math.max(0, 1 - Math.pow(dEff / 208, 1.4));

    const normT = Math.hypot(targetRgb.r, targetRgb.g, targetRgb.b);
    const normG = Math.hypot(guessRgb.r, guessRgb.g, guessRgb.b);
    let cosTheta = 0;
    if (normT > 0 && normG > 0) {
      cosTheta =
        (targetRgb.r * guessRgb.r +
          targetRgb.g * guessRgb.g +
          targetRgb.b * guessRgb.b) /
        (normT * normG);
      cosTheta = Math.min(1, Math.max(-1, cosTheta));
    }
    const thetaDeg = Math.acos(cosTheta) * (180 / Math.PI);
    const thetaEff = Math.max(0, thetaDeg - 4);
    const sVec = Math.max(0, 1 - Math.pow(thetaEff / 41, 1.5));

    const score = Math.round(5000 * (0.7 * sDist + 0.3 * sVec));
    return { distance, sDist, sVec, score };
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
        metrics = { distance: 0, sDist: 0, sVec: 0, score: 0 };
      } else {
        guessRgb = { ...state.palette[state.selectedPaletteIndex] };
        metrics = calculateHybridScore(targetSnapshot, guessRgb);
      }
    } else {
      const guessChannelsSnapshot = state.guessChannels.slice();
      guessRgb = model.toRgb(guessChannelsSnapshot);
      metrics = calculateHybridScore(targetSnapshot, guessRgb);
    }

    const { distance, sDist, sVec, score } = metrics;
    const isPerfect = !unselected && score === 5000;

    state.totalScore += score;
    state.history.push({
      round: state.roundIndex + 1,
      label: formatEntryLabel(currentItem),
      target: targetSnapshot,
      guess: unselected ? null : guessRgb,
      unselected,
      score,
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
      diffTotal.textContent = "—";
    } else {
      swatchGuess.style.backgroundColor = rgbString(guessRgb);
      hexGuess.textContent = rgbToHex(guessRgb);
      diffTotal.textContent = distance.toFixed(1);
    }

    const distPct = Math.round(sDist * 100);
    const vecPct = Math.round(sVec * 100);
    evalDistPct.textContent = `${distPct}%`;
    evalDistBar.style.width = `${distPct}%`;
    evalVecPct.textContent = `${vecPct}%`;
    evalVecBar.style.width = `${vecPct}%`;

    const targetChannels = model.fromRgb(targetSnapshot);
    const guessChannels = unselected ? null : model.fromRgb(guessRgb);
    cubeAxesLabel.textContent = `${model.label} 空間 (0–255)`;

    state.cubeView.yaw = 0.62;
    state.cubeView.pitch = 0.42;
    state.lastCubeData = {
      model,
      targetChannels,
      guessChannels,
      targetRgb: targetSnapshot,
      guessRgb: unselected ? null : guessRgb,
      unselected,
    };
    drawColorCube();
    requestAnimationFrame(() => {
      if (state.phase === "round_result") drawColorCube();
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

  function drawColorCube() {
    if (!state.lastCubeData || !cubeCtx) return;

    const rect = canvasCube.getBoundingClientRect();
    const width = rect.width > 0 ? rect.width : 320;
    const height = rect.height > 0 ? rect.height : 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (canvasCube.width !== targetW || canvasCube.height !== targetH) {
      canvasCube.width = targetW;
      canvasCube.height = targetH;
    }

    cubeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cubeCtx.clearRect(0, 0, width, height);

    const { model, targetChannels, guessChannels, targetRgb, guessRgb, unselected } =
      state.lastCubeData;
    const { yaw, pitch } = state.cubeView;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const cx = width * 0.5;
    const cy = height * 0.52;
    const scale = Math.min(width, height) * 0.54;

    function project(ch) {
      const x = ch[0] / 255 - 0.5;
      const y = ch[1] / 255 - 0.5;
      const z = ch[2] / 255 - 0.5;
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      const persp = 2.8 / (2.8 - z2);
      return {
        x: cx + x1 * scale * persp,
        y: cy - y2 * scale * persp,
        depth: z2,
      };
    }

    const corners = [
      [0, 0, 0],
      [255, 0, 0],
      [255, 255, 0],
      [0, 255, 0],
      [0, 0, 255],
      [255, 0, 255],
      [255, 255, 255],
      [0, 255, 255],
    ];
    const projectedCorners = corners.map(project);

    let backIndex = 0;
    for (let i = 1; i < projectedCorners.length; i++) {
      if (projectedCorners[i].depth < projectedCorners[backIndex].depth) {
        backIndex = i;
      }
    }

    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    cubeCtx.save();
    cubeCtx.setLineDash([3, 3]);
    cubeCtx.strokeStyle = "rgba(255, 255, 255, 0.12)";
    cubeCtx.lineWidth = 1;
    for (const [a, b] of edges) {
      if (a !== backIndex && b !== backIndex) continue;
      cubeCtx.beginPath();
      cubeCtx.moveTo(projectedCorners[a].x, projectedCorners[a].y);
      cubeCtx.lineTo(projectedCorners[b].x, projectedCorners[b].y);
      cubeCtx.stroke();
    }
    cubeCtx.restore();

    cubeCtx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    cubeCtx.lineWidth = 1;
    for (const [a, b] of edges) {
      if (a === backIndex || b === backIndex) continue;
      cubeCtx.beginPath();
      cubeCtx.moveTo(projectedCorners[a].x, projectedCorners[a].y);
      cubeCtx.lineTo(projectedCorners[b].x, projectedCorners[b].y);
      cubeCtx.stroke();
    }

    const originP = projectedCorners[0];
    const axisEndIndices = [1, 3, 4];
    cubeCtx.font = "600 11px ui-monospace, SFMono-Regular, Menlo, monospace";
    cubeCtx.textAlign = "center";
    cubeCtx.textBaseline = "middle";

    for (let i = 0; i < 3; i++) {
      const endP = projectedCorners[axisEndIndices[i]];
      const ch = model.channels[i];
      cubeCtx.strokeStyle = ch.axisColor;
      cubeCtx.lineWidth = 2;
      cubeCtx.beginPath();
      cubeCtx.moveTo(originP.x, originP.y);
      cubeCtx.lineTo(endP.x, endP.y);
      cubeCtx.stroke();

      const dx = endP.x - originP.x;
      const dy = endP.y - originP.y;
      const len = Math.hypot(dx, dy) || 1;
      const labelOffX = height < 160 ? 13 : 16;
      const labelOffY = height < 160 ? 10 : 13;
      const lx = endP.x + (dx / len) * labelOffX;
      const ly = endP.y + (dy / len) * labelOffY;
      cubeCtx.fillStyle = ch.axisColor;
      cubeCtx.fillText("255", lx, ly);
    }

    cubeCtx.fillStyle = "#8a8a8a";
    cubeCtx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    cubeCtx.fillText("0", originP.x - 8, originP.y + 10);

    const tPoint = project(targetChannels);
    const tFloor = project([targetChannels[0], 0, targetChannels[2]]);
    const gPoint = !unselected && guessChannels ? project(guessChannels) : null;
    const gFloor =
      !unselected && guessChannels
        ? project([guessChannels[0], 0, guessChannels[2]])
        : null;

    cubeCtx.save();
    cubeCtx.setLineDash([2, 3]);
    cubeCtx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    cubeCtx.lineWidth = 1;
    cubeCtx.beginPath();
    cubeCtx.moveTo(tPoint.x, tPoint.y);
    cubeCtx.lineTo(tFloor.x, tFloor.y);
    if (gPoint && gFloor) {
      cubeCtx.moveTo(gPoint.x, gPoint.y);
      cubeCtx.lineTo(gFloor.x, gFloor.y);
    }
    cubeCtx.stroke();
    cubeCtx.restore();

    const floorPts = gFloor ? [tFloor, gFloor] : [tFloor];
    for (const fp of floorPts) {
      cubeCtx.fillStyle = "rgba(255, 255, 255, 0.3)";
      cubeCtx.beginPath();
      cubeCtx.arc(fp.x, fp.y, 2.5, 0, Math.PI * 2);
      cubeCtx.fill();
    }

    if (gPoint) {
      cubeCtx.save();
      cubeCtx.setLineDash([4, 3]);
      cubeCtx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      cubeCtx.lineWidth = 1.6;
      cubeCtx.beginPath();
      cubeCtx.moveTo(tPoint.x, tPoint.y);
      cubeCtx.lineTo(gPoint.x, gPoint.y);
      cubeCtx.stroke();
      cubeCtx.restore();
    }

    const markers = [{ kind: "target", point: tPoint, color: rgbString(targetRgb) }];
    if (gPoint && guessRgb) {
      markers.push({ kind: "guess", point: gPoint, color: rgbString(guessRgb) });
    }
    markers.sort((a, b) => a.point.depth - b.point.depth);

    for (const marker of markers) {
      const { x, y } = marker.point;
      if (marker.kind === "target") {
        cubeCtx.fillStyle = marker.color;
        cubeCtx.beginPath();
        cubeCtx.arc(x, y, 4.5, 0, Math.PI * 2);
        cubeCtx.fill();
        cubeCtx.lineWidth = 1.8;
        cubeCtx.strokeStyle = "#ffffff";
        cubeCtx.stroke();
        cubeCtx.lineWidth = 0.8;
        cubeCtx.strokeStyle = "#111111";
        cubeCtx.stroke();
      } else {
        const r = 4.8;
        cubeCtx.beginPath();
        cubeCtx.moveTo(x, y - r);
        cubeCtx.lineTo(x + r, y);
        cubeCtx.lineTo(x, y + r);
        cubeCtx.lineTo(x - r, y);
        cubeCtx.closePath();
        cubeCtx.fillStyle = marker.color;
        cubeCtx.fill();
        cubeCtx.lineWidth = 1.6;
        cubeCtx.strokeStyle = "#d4d4d4";
        cubeCtx.stroke();
      }
    }
  }

  canvasCube.addEventListener("pointerdown", (e) => {
    if (state.phase !== "round_result") return;
    e.preventDefault();
    state.cubeView.dragging = true;
    state.cubeView.lastX = e.clientX;
    state.cubeView.lastY = e.clientY;
    state.cubeView.pointerId = e.pointerId;
    canvasCube.setPointerCapture(e.pointerId);
  });

  canvasCube.addEventListener("pointermove", (e) => {
    if (
      !state.cubeView.dragging ||
      state.cubeView.pointerId !== e.pointerId
    ) {
      return;
    }
    const dx = e.clientX - state.cubeView.lastX;
    const dy = e.clientY - state.cubeView.lastY;
    state.cubeView.lastX = e.clientX;
    state.cubeView.lastY = e.clientY;
    state.cubeView.yaw += dx * 0.012;
    state.cubeView.pitch = Math.max(
      -1.35,
      Math.min(1.35, state.cubeView.pitch + dy * 0.012)
    );
    drawColorCube();
  });

  function endCubeDrag(e) {
    if (
      state.cubeView.dragging &&
      state.cubeView.pointerId === e.pointerId
    ) {
      if (canvasCube.hasPointerCapture(e.pointerId)) {
        canvasCube.releasePointerCapture(e.pointerId);
      }
      state.cubeView.dragging = false;
      state.cubeView.pointerId = null;
    }
  }

  canvasCube.addEventListener("pointerup", endCubeDrag);
  canvasCube.addEventListener("pointercancel", endCubeDrag);

  window.addEventListener("resize", () => {
    if (state.phase === "round_result") {
      drawColorCube();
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

  // Initialize UI with stored color model
  applyColorModelUI();
})();
