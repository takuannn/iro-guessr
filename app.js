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

  // Title & Color Model Switch
  const btnModelSwitch = document.getElementById("btn-model-switch");
  const titleDescModel = document.getElementById("title-desc-model");
  const hardDescModel = document.getElementById("hard-desc-model");
  const rulesModelText = document.getElementById("rules-model-text");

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
  const fadersRow = document.getElementById("faders-row");
  const faderUnits = Array.from(document.querySelectorAll(".fader-unit"));
  const faderTracks = Array.from(document.querySelectorAll(".fader-track"));
  const previewSection = document.getElementById("preview-section");
  const previewSwatch = document.getElementById("preview-swatch");
  const previewHiddenMask = document.getElementById("preview-hidden-mask");

  // Easy Palette Panel
  const panelEasy = document.getElementById("panel-easy");
  const easyHead = document.getElementById("easy-head");
  const paletteGrid = document.getElementById("palette-grid");

  // Unified Score Bar, Comparison & Action Button
  const resultScoreBar = document.getElementById("result-score-bar");
  const resultScoreEl = document.getElementById("result-score");
  const badgePerfect = document.getElementById("badge-perfect");
  const badgeUnselected = document.getElementById("badge-unselected");
  const badgeTimeup = document.getElementById("badge-timeup");
  const compareSwatches = document.getElementById("compare-swatches");
  const swatchTarget = document.getElementById("swatch-target");
  const swatchGuess = document.getElementById("swatch-guess");
  const rgbTarget = document.getElementById("rgb-target");
  const rgbGuess = document.getElementById("rgb-guess");
  const btnAction = document.getElementById("btn-action");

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
    targetPaletteIndex: -1,
    target: { r: 0, g: 0, b: 0 },
    totalScore: 0,
    history: [],
    timerRafId: null,
    roundDeadline: 0,
    activeDrag: null,
  };

  function getActiveModel() {
    return COLOR_MODELS[state.colorModel] || COLOR_MODELS.rgb;
  }

  function getGenreConfig() {
    return GENRE_CONFIG[state.genre] || GENRE_CONFIG.flags;
  }

  function applyColorModelUI() {
    const model = getActiveModel();

    if (btnModelSwitch) {
      btnModelSwitch.dataset.model = state.colorModel;
      btnModelSwitch.setAttribute(
        "aria-checked",
        String(state.colorModel === "cym")
      );
    }

    titleDescModel.textContent = model.label;
    hardDescModel.textContent = model.label;
    rulesModelText.textContent = `カラーモデル: ${model.label}`;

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

  const PAINTING_HUE_FAMILIES = [
    "purple",
    "cyan",
    "green",
    "blue",
    "red",
    "yellow",
    "orange",
  ];

  function getPaintingHueCounts() {
    const counts = {};
    for (const hue of PAINTING_HUE_FAMILIES) {
      counts[hue] = PAINTINGS.filter(
        (p) => Array.isArray(p.hues) && p.hues.includes(hue)
      ).length;
    }
    return counts;
  }

  function pickWeightedHue(weightMap, counts, excluded) {
    const entries = Object.entries(weightMap).filter(
      ([hue, w]) => w > 0 && (counts[hue] || 0) > 0 && !excluded.has(hue)
    );
    if (entries.length === 0) {
      const remaining = PAINTING_HUE_FAMILIES.filter(
        (hue) => (counts[hue] || 0) > 0 && !excluded.has(hue)
      );
      if (remaining.length === 0) return null;
      return remaining[Math.floor(Math.random() * remaining.length)];
    }
    let total = 0;
    for (const [, w] of entries) total += w;
    let r = Math.random() * total;
    for (const [hue, w] of entries) {
      r -= w;
      if (r <= 0) return hue;
    }
    return entries[entries.length - 1][0];
  }

  function pickPaintingHueSlots(counts = getPaintingHueCounts()) {
    const chosen = new Set();

    // Slot 1: Cool / Nature (blue / green / cyan)
    const slot1 = pickWeightedHue(
      { blue: 0.38, green: 0.42, cyan: 0.2 },
      counts,
      chosen
    );
    if (slot1) chosen.add(slot1);

    // Slot 2: Vivid / Accent (red / capped purple / remaining cool)
    const purpleWeight =
      counts.purple >= 3 ? 0.2 : Math.min(0.2, counts.purple * 0.04);
    const slot2 = pickWeightedHue(
      {
        red: 0.48,
        purple: purpleWeight,
        green: 0.14,
        blue: 0.12,
        cyan: 0.06,
      },
      counts,
      chosen
    );
    if (slot2) chosen.add(slot2);

    // Slot 3: Warm / All-round (yellow / orange / remaining chromatic)
    const slot3 = pickWeightedHue(
      {
        yellow: 0.36,
        orange: 0.36,
        red: 0.1,
        blue: 0.07,
        green: 0.06,
        cyan: 0.05,
      },
      counts,
      chosen
    );
    if (slot3) chosen.add(slot3);

    return Array.from(chosen);
  }

  function createPaintingDeck() {
    const totalRounds = GENRE_CONFIG.paintings.totalRounds;
    const counts = getPaintingHueCounts();
    const slots = pickPaintingHueSlots(counts);
    slots.sort((a, b) => (counts[a] || 999) - (counts[b] || 999));

    const usedIds = new Set();
    const chosenDeck = [];

    for (const preferredHue of slots) {
      let candidates = PAINTINGS.filter(
        (p) =>
          !usedIds.has(p.id) &&
          Array.isArray(p.hues) &&
          p.hues.includes(preferredHue)
      );
      if (candidates.length === 0) {
        candidates = PAINTINGS.filter((p) => !usedIds.has(p.id));
      }
      const chosenPainting =
        candidates[Math.floor(Math.random() * candidates.length)];
      usedIds.add(chosenPainting.id);
      chosenDeck.push({ item: chosenPainting, preferredHue });
    }

    const deck = shuffleArray(chosenDeck).slice(0, totalRounds);
    const remaining = shuffleArray(
      PAINTINGS.filter((p) => !usedIds.has(p.id))
    ).map((painting) => ({ item: painting, preferredHue: null }));
    return {
      deck,
      shuffledPool: [...deck, ...remaining],
    };
  }

  function buildDeck() {
    const genreCfg = getGenreConfig();

    if (state.genre === "paintings") {
      const { deck, shuffledPool } = createPaintingDeck();
      state.deck = deck;
      state.shuffledPool = shuffledPool;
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

  function oklabToRgb(L, a, b) {
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.291485548 * b;

    const l = l_ * l_ * l_;
    const m = m_ * m_ * m_;
    const s = s_ * s_ * s_;

    const lr = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    const lg = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    const lb = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

    if (lr < 0 || lr > 1 || lg < 0 || lg > 1 || lb < 0 || lb > 1) {
      return null;
    }

    const toSrgb = (v) =>
      v <= 0.0031308
        ? Math.round(v * 12.92 * 255)
        : Math.round((1.055 * Math.pow(v, 1 / 2.4) - 0.055) * 255);

    return {
      r: Math.min(255, Math.max(0, toSrgb(lr))),
      g: Math.min(255, Math.max(0, toSrgb(lg))),
      b: Math.min(255, Math.max(0, toSrgb(lb))),
    };
  }

  function oklabDeltaE(lab1, lab2) {
    return Math.hypot(lab1.L - lab2.L, lab1.a - lab2.a, lab1.b - lab2.b);
  }

  function sampleOklabCandidate(tLab, Ct, tAngle, catKind, dMin, dMax, maxAbsDL) {
    if (catKind === "far" && Math.random() < 0.65) {
      return {
        r: Math.floor(Math.random() * 256),
        g: Math.floor(Math.random() * 256),
        b: Math.floor(Math.random() * 256),
      };
    }

    if (Math.random() < 0.72) {
      const angSpan =
        catKind === "near"
          ? 0.22 + Math.random() * 1.15
          : catKind === "mid"
          ? 0.35 + Math.random() * 1.75
          : 1.05 + Math.random() * (Math.PI - 1.05);
      const sign = Math.random() < 0.5 ? 1 : -1;
      const ang = tAngle + sign * angSpan;
      const candL = Math.min(
        0.92,
        Math.max(0.15, tLab.L + (Math.random() * 2 - 1) * maxAbsDL)
      );
      const baseC = Math.max(0.05, Ct);
      const candC = Math.min(
        0.34,
        Math.max(0.025, baseC * (0.45 + Math.random() * 0.85))
      );
      const rgb = oklabToRgb(candL, candC * Math.cos(ang), candC * Math.sin(ang));
      if (rgb) return rgb;
    }

    const rTarget = Math.min(0.4, dMin + Math.random() * Math.max(0.04, dMax - dMin));
    const phi = Math.random() * Math.PI * 2;
    const dL = (Math.random() * 2 - 1) * maxAbsDL;
    const abR = Math.sqrt(Math.max(0, rTarget * rTarget - dL * dL));
    const rgb = oklabToRgb(
      Math.min(0.92, Math.max(0.15, tLab.L + dL)),
      tLab.a + abR * Math.cos(phi),
      tLab.b + abR * Math.sin(phi)
    );
    if (rgb) return rgb;

    return {
      r: Math.floor(Math.random() * 256),
      g: Math.floor(Math.random() * 256),
      b: Math.floor(Math.random() * 256),
    };
  }

  function generateEasyPalette(targetRgb) {
    const tLab = rgbToOklab(targetRgb.r, targetRgb.g, targetRgb.b);
    const Ct = Math.hypot(tLab.a, tLab.b);
    const tAngle = Math.atan2(tLab.b, tLab.a);
    const baseGap = 0.065;
    const initialMinGap = tLab.L < 0.35 || tLab.b < -0.05 ? baseGap * 1.25 : baseGap;

    const entries = [{ rgb: { ...targetRgb }, lab: tLab }];

    function fillCategory(countNeeded, catKind, getBounds) {
      let added = 0;
      let currentMinGap = initialMinGap;
      for (let relax = 0; relax < 8 && added < countNeeded; relax++) {
        const bounds = getBounds(currentMinGap, relax);
        for (let attempt = 0; attempt < 500 && added < countNeeded; attempt++) {
          const candRgb = sampleOklabCandidate(
            tLab,
            Ct,
            tAngle,
            catKind,
            bounds.dMin,
            bounds.dMax,
            bounds.maxAbsDL
          );
          const candLab = rgbToOklab(candRgb.r, candRgb.g, candRgb.b);
          const candC = Math.hypot(candLab.a, candLab.b);
          if (candC < 0.025 || candLab.L < 0.15 || candLab.L > 0.92) continue;
          if (Math.abs(candLab.L - tLab.L) > bounds.maxAbsDL) continue;

          const dTarget = oklabDeltaE(candLab, tLab);
          if (dTarget < bounds.dMin || dTarget > bounds.dMax) continue;

          let distinct = true;
          for (const existing of entries) {
            if (oklabDeltaE(candLab, existing.lab) < currentMinGap) {
              distinct = false;
              break;
            }
          }
          if (!distinct) continue;

          entries.push({ rgb: candRgb, lab: candLab });
          added++;
        }
        currentMinGap *= 0.85;
      }
      return added;
    }

    // Category 1: 同明度・近傍ダミー (6色)
    fillCategory(6, "near", (gap, relax) => ({
      dMin: gap,
      dMax: Math.max(gap * 2.2, gap * (2.2 + relax * 0.25)),
      maxAbsDL: 0.07 + relax * 0.015,
    }));

    // Category 2: 中距離の類似色ダミー (5色)
    fillCategory(5, "mid", (gap, relax) => ({
      dMin: gap * 1.8,
      dMax: 0.26 + relax * 0.03,
      maxAbsDL: 0.28 + relax * 0.05,
    }));

    // Category 3: 別系統の色ダミー (4色)
    fillCategory(4, "far", (_gap, relax) => ({
      dMin: Math.max(0.14, 0.22 - relax * 0.02),
      dMax: 1.0,
      maxAbsDL: 0.2 + relax * 0.05,
    }));

    // Safety net to ensure exact count of 16
    let guard = 0;
    let fallbackGap = initialMinGap * 0.5;
    while (entries.length < 16 && guard < 2000) {
      guard++;
      if (guard % 300 === 0) fallbackGap *= 0.8;
      const candRgb = {
        r: Math.floor(Math.random() * 256),
        g: Math.floor(Math.random() * 256),
        b: Math.floor(Math.random() * 256),
      };
      const candLab = rgbToOklab(candRgb.r, candRgb.g, candRgb.b);
      if (Math.hypot(candLab.a, candLab.b) < 0.02) continue;
      if (entries.every((e) => oklabDeltaE(candLab, e.lab) >= fallbackGap)) {
        entries.push({ rgb: candRgb, lab: candLab });
      }
    }

    return shuffleArray(entries.map((e) => e.rgb));
  }

  function formatRgbLabel(rgb) {
    return `RGB(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  }

  function renderPaletteUI(palette) {
    paletteGrid.innerHTML = "";
    paletteGrid.classList.remove("is-locked");
    state.selectedPaletteIndex = null;
    state.targetPaletteIndex = palette.findIndex(
      (rgb) =>
        rgb.r === state.target.r &&
        rgb.g === state.target.g &&
        rgb.b === state.target.b
    );
    btnAction.disabled = true;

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
        btnAction.disabled = false;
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

  function renderPaintingImageAndPin(img, painting, preferredHue) {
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
      painting,
      preferredHue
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

  function resetRevealOverlays() {
    resultScoreBar.classList.add("hidden");
    compareSwatches.classList.add("hidden");
    fadersRow.classList.remove("is-locked");
    paletteGrid.classList.remove("is-locked");

    faderUnits.forEach((unit) => {
      const track = unit.querySelector(".fader-track");
      const diffBand = unit.querySelector(".fader-diff-band");
      const targetMarker = unit.querySelector(".fader-target-marker");
      const revealNum = unit.querySelector(".fader-reveal-num");
      if (track) {
        track.setAttribute("tabindex", "0");
        track.removeAttribute("aria-disabled");
      }
      if (diffBand) diffBand.classList.add("hidden");
      if (targetMarker) targetMarker.classList.add("hidden");
      if (revealNum) {
        revealNum.classList.add("hidden");
        revealNum.classList.remove("is-exact");
        revealNum.textContent = "";
      }
    });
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

    resetRevealOverlays();
    btnAction.textContent = "決定する";
    btnAction.disabled = true;

    if (state.mode === "easy") {
      panelControls.classList.add("hidden");
      panelEasy.classList.remove("hidden");
      easyHead.classList.remove("hidden");
      paletteGrid.innerHTML = "";
    } else {
      panelEasy.classList.add("hidden");
      panelControls.classList.remove("hidden");
      previewSection.classList.remove("hidden");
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
          pin = renderPaintingImageAndPin(img, item, entry.preferredHue);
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
          btnAction.disabled = false;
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

    const darkFactor = Math.max(0, Math.min(1, (0.35 - t.L) / 0.2));
    const lowChromaFactor = Math.max(0, Math.min(1, (0.1 - Ct) / 0.06));
    const hueDeadzone = 8 + 6 * darkFactor + 10 * lowChromaFactor;
    const chromaFloor = 0.04 + 0.02 * darkFactor;
    const chromaRatio = Cg / Math.max(Ct, 0.001);

    let cosTheta = 0;
    let thetaDeg = 0;
    if (Ct > 0 && Cg > 0) {
      cosTheta = Math.max(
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
    } else if (chromaRatio <= 0.25 || Cg < 0.012) {
      wc = 0;
      sHue = 0;
    } else {
      wc = chromaRatio >= 0.6 ? 1 : (chromaRatio - 0.25) / 0.35;
      const thetaEff = Math.max(0, thetaDeg - hueDeadzone);
      sHue =
        wc *
        Math.max(0, 1 - Math.pow(thetaEff / (90 - hueDeadzone), 1.3));
    }

    const relErr =
      Math.hypot(t.a - g.a, t.b - g.b) / Math.max(Ct, chromaFloor);
    const rMaxBlend = Math.max(0, Math.min(1, (chromaRatio - 0.3) / 0.7));
    const rMax = 1.0 + 0.8 * rMaxBlend * Math.max(0, cosTheta);
    const rEff = Math.max(0, relErr - 0.12);
    const sChroma = Math.max(0, 1 - Math.pow(rEff / (rMax - 0.12), 1.3));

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
      darkFactor,
      chromaRatio,
      targetLab: t,
      guessLab: g,
      grayPenalty: !exactRgb && (chromaRatio <= 0.25 || Cg < 0.012),
    };
  }

  function applyEasyRevealOverlay(isPerfect) {
    paletteGrid.classList.add("is-locked");
    const targetIdx = state.targetPaletteIndex;
    const pickedIdx = state.selectedPaletteIndex;

    Array.from(paletteGrid.children).forEach((el, idx) => {
      el.disabled = true;
      el.classList.remove("selected");

      if (idx === targetIdx) {
        el.classList.add("palette-correct");
        if (isPerfect || pickedIdx === targetIdx) {
          el.classList.add("palette-perfect");
        }
        const badge = document.createElement("span");
        badge.className = "palette-badge palette-badge-correct";
        badge.textContent = "✓ 正解";
        el.appendChild(badge);
      } else if (pickedIdx !== null && idx === pickedIdx) {
        el.classList.add("palette-wrong-pick");
        const badge = document.createElement("span");
        badge.className = "palette-badge palette-badge-pick";
        badge.textContent = "選択";
        el.appendChild(badge);
      } else {
        el.classList.add("palette-dim");
      }
    });
  }

  function applyFaderRevealOverlay(model, targetRgb) {
    fadersRow.classList.add("is-locked");
    const targetChannels = model.fromRgb(targetRgb);

    faderUnits.forEach((unit, slot) => {
      const track = unit.querySelector(".fader-track");
      const diffBand = unit.querySelector(".fader-diff-band");
      const targetMarker = unit.querySelector(".fader-target-marker");
      const revealNum = unit.querySelector(".fader-reveal-num");

      const guessVal = state.guessChannels[slot];
      const targetVal = targetChannels[slot];
      const guessPct = (guessVal / 255) * 100;
      const targetPct = (targetVal / 255) * 100;

      if (track) {
        track.setAttribute("tabindex", "-1");
        track.setAttribute("aria-disabled", "true");
      }

      if (targetMarker) {
        targetMarker.style.bottom = `${targetPct}%`;
        targetMarker.classList.remove("hidden");
      }

      if (diffBand) {
        if (guessVal !== targetVal) {
          const lowPct = Math.min(guessPct, targetPct);
          const spanPct = Math.abs(targetPct - guessPct);
          diffBand.style.bottom = `${lowPct}%`;
          diffBand.style.height = `${spanPct}%`;
          diffBand.classList.remove("hidden");
        } else {
          diffBand.classList.add("hidden");
        }
      }

      if (revealNum) {
        const diff = guessVal - targetVal;
        if (diff === 0) {
          revealNum.textContent = `${targetVal} (±0)`;
          revealNum.classList.add("is-exact");
        } else {
          const sign = diff > 0 ? "+" : "";
          revealNum.textContent = `${guessVal} / ${targetVal} (${sign}${diff})`;
          revealNum.classList.remove("is-exact");
        }
        revealNum.classList.remove("hidden");
      }
    });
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
        metrics = { scoreHue: 0, scoreChroma: 0, scoreLight: 0, score: 0 };
      } else {
        guessRgb = { ...state.palette[state.selectedPaletteIndex] };
        metrics = calculateOklabScore(targetSnapshot, guessRgb);
      }
    } else {
      const guessChannelsSnapshot = state.guessChannels.slice();
      guessRgb = model.toRgb(guessChannelsSnapshot);
      metrics = calculateOklabScore(targetSnapshot, guessRgb);
    }

    const { scoreHue, scoreChroma, scoreLight, score } = metrics;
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

    // In-place reveal: keep controls/palette visible and locked
    resultScoreBar.classList.remove("hidden");
    resultScoreEl.textContent = score.toLocaleString();
    badgePerfect.classList.toggle("hidden", !isPerfect);
    badgeUnselected.classList.toggle("hidden", !unselected);
    badgeTimeup.classList.toggle("hidden", !timedOut);

    compareSwatches.classList.remove("hidden");
    swatchTarget.style.backgroundColor = rgbString(targetSnapshot);
    rgbTarget.textContent = formatRgbLabel(targetSnapshot);

    if (unselected) {
      swatchGuess.style.backgroundColor = "#1a1a1a";
      rgbGuess.textContent = "未選択";
    } else {
      swatchGuess.style.backgroundColor = rgbString(guessRgb);
      rgbGuess.textContent = formatRgbLabel(guessRgb);
    }

    if (state.mode === "easy") {
      easyHead.classList.add("hidden");
      applyEasyRevealOverlay(isPerfect);
    } else {
      previewSection.classList.add("hidden");
      applyFaderRevealOverlay(model, targetSnapshot);
    }

    btnAction.disabled = false;
    btnAction.textContent =
      state.roundIndex + 1 < genreCfg.totalRounds
        ? "次の問題へ →"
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
    state.mode = mode;
    state.phase = "genre";
    const model = getActiveModel();
    const modeFull = MODE_LABELS[mode].full;
    genreModeBadge.textContent =
      mode === "easy" ? modeFull : `${modeFull} · ${model.label}`;
    showScreen(screenGenre);
  }

  function startGame(mode, genre) {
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

  // Color model slide switch event
  if (btnModelSwitch) {
    btnModelSwitch.addEventListener("click", () => {
      const nextModel = state.colorModel === "cym" ? "rgb" : "cym";
      state.colorModel = nextModel;
      saveColorModel(nextModel);
      applyColorModelUI();
    });
  }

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

  btnAction.addEventListener("click", () => {
    if (state.phase === "guessing") {
      finalizeRound(false);
    } else if (state.phase === "round_result") {
      const totalRounds = getGenreConfig().totalRounds;
      if (state.roundIndex + 1 < totalRounds) {
        state.roundIndex += 1;
        startRound();
      } else {
        showFinalScreen();
      }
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

  // Export OKLab scoring, palette & painting deck utilities for automated tests
  window.FlagColorGame = window.FlagColorGame || {};
  window.FlagColorGame.rgbToOklab = rgbToOklab;
  window.FlagColorGame.calculateOklabScore = calculateOklabScore;
  window.FlagColorGame.generateEasyPalette = generateEasyPalette;
  window.FlagColorGame.pickPaintingHueSlots = pickPaintingHueSlots;
  window.FlagColorGame.createPaintingDeck = createPaintingDeck;

  // Initialize UI with stored color model
  applyColorModelUI();
})();
