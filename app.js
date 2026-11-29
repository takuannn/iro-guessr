(function () {
  "use strict";

  const TOTAL_ROUNDS = 5;
  const ROUND_SECONDS = 30;
  const ROUND_MS = ROUND_SECONDS * 1000;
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

  const { FLAGS, loadFlagSvgImage, findValidPin } = window.FlagColorGame;

  // Screens
  const screenTitle = document.getElementById("screen-title");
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

  // Header HUD
  const hudRound = document.getElementById("hud-round");
  const hudMode = document.getElementById("hud-mode");
  const hudScore = document.getElementById("hud-score");
  const timerBlock = document.getElementById("timer-block");
  const timerText = document.getElementById("timer-text");
  const timerBar = document.getElementById("timer-bar");

  // Flag Stage
  const canvasGray = document.getElementById("canvas-gray");
  const canvasColor = document.getElementById("canvas-color");
  const grayCtx = canvasGray.getContext("2d", { willReadFrequently: true });
  const colorCtx = canvasColor.getContext("2d", { willReadFrequently: true });
  const pinMarker = document.getElementById("pin-marker");
  const stageLoading = document.getElementById("stage-loading");
  const stageStatus = document.getElementById("stage-status");
  const stageCountry = document.getElementById("stage-country");

  // Controls & Preview
  const panelControls = document.getElementById("panel-controls");
  const faderUnits = Array.from(document.querySelectorAll(".fader-unit"));
  const faderTracks = Array.from(document.querySelectorAll(".fader-track"));
  const previewSwatch = document.getElementById("preview-swatch");
  const previewHiddenMask = document.getElementById("preview-hidden-mask");
  const btnSubmit = document.getElementById("btn-submit");

  // Round Result
  const panelResult = document.getElementById("panel-result");
  const resultScoreEl = document.getElementById("result-score");
  const badgeTimeup = document.getElementById("badge-timeup");
  const swatchTarget = document.getElementById("swatch-target");
  const swatchGuess = document.getElementById("swatch-guess");
  const hexTarget = document.getElementById("hex-target");
  const hexGuess = document.getElementById("hex-guess");
  const canvasCube = document.getElementById("canvas-cube");
  const cubeCtx = canvasCube.getContext("2d");
  const cubeAxesLabel = document.getElementById("cube-axes-label");
  const diffTotal = document.getElementById("diff-total");
  const btnNext = document.getElementById("btn-next");

  // Final Result
  const finalModeBadge = document.getElementById("final-mode-badge");
  const finalTotalScore = document.getElementById("final-total-score");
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
      // Ignore storage errors in restricted contexts
    }
  }

  const state = {
    mode: "normal", // "normal" | "hard"
    colorModel: loadStoredColorModel(), // "rgb" | "cym"
    phase: "title", // "title" | "loading" | "guessing" | "round_result" | "final"
    shuffledPool: [],
    deck: [],
    nextFallbackIndex: TOTAL_ROUNDS,
    roundIndex: 0,
    roundLoadToken: 0,
    guessChannels: [INITIAL_LEVEL, INITIAL_LEVEL, INITIAL_LEVEL],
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
      chosenDeck.push({ flag: chosenFlag, preferredHue });
    }

    state.deck = shuffleArray(chosenDeck);
    const remaining = shuffleArray(
      FLAGS.filter((f) => !usedCodes.has(f.code))
    ).map((flag) => ({ flag, preferredHue: null }));
    state.shuffledPool = [...state.deck, ...remaining];
    state.nextFallbackIndex = TOTAL_ROUNDS;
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
    if (!pin) {
      return null;
    }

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

    // Reset reveal state without transition flicker on new question
    canvasColor.style.transition = "none";
    canvasColor.classList.remove("revealed");
    void canvasColor.offsetWidth;
    canvasColor.style.transition = "";

    pinMarker.style.left = `${pin.x * 100}%`;
    pinMarker.style.top = `${pin.y * 100}%`;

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
    const clampedMs = Math.max(0, remainingMs);
    const secondsLeft = Math.ceil(clampedMs / 1000);
    const pct = (clampedMs / ROUND_MS) * 100;

    timerText.textContent = `${secondsLeft}s`;
    timerBar.style.width = `${pct}%`;

    timerBlock.classList.remove("timer-warn", "timer-danger");
    if (secondsLeft <= 5) {
      timerBlock.classList.add("timer-danger");
    } else if (secondsLeft <= 10) {
      timerBlock.classList.add("timer-warn");
    }
  }

  function startTimer() {
    stopTimer();
    state.roundDeadline = performance.now() + ROUND_MS;
    updateTimerDisplay(ROUND_MS);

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
    if (nextIdx < state.deck.length) {
      loadFlagSvgImage(state.deck[nextIdx].flag.code).catch(() => {});
    }
  }

  async function startRound() {
    const loadToken = ++state.roundLoadToken;
    const model = getActiveModel();
    state.phase = "loading";
    state.activeDrag = null;
    stopTimer();

    hudRound.textContent = `Round ${state.roundIndex + 1} / ${TOTAL_ROUNDS}`;
    hudMode.textContent = `${state.mode === "normal" ? "ノーマル" : "ハード"} · ${model.label}`;
    hudScore.textContent = `${state.totalScore.toLocaleString()} pts`;

    panelResult.classList.add("hidden");
    panelControls.classList.remove("hidden");
    btnSubmit.disabled = true;
    pinMarker.classList.add("hidden");
    stageLoading.classList.remove("hidden");
    grayCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    colorCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    canvasColor.classList.remove("revealed");

    resetFaders();
    updateTimerDisplay(ROUND_MS);

    while (true) {
      if (loadToken !== state.roundLoadToken) return;
      const item = state.deck[state.roundIndex];
      const flag = item.flag;
      stageCountry.textContent = flag.name;
      stageCountry.classList.remove("hidden");
      stageStatus.textContent = "国旗SVGを読み込んでいます...";

      try {
        const img = await loadFlagSvgImage(flag.code);
        if (loadToken !== state.roundLoadToken) return;

        const pin = renderFlagImageAndPin(img, item.preferredHue);
        if (!pin) {
          throw new Error(`No valid chromatic pin found for ${flag.code}`);
        }

        state.target = pin.rgb;
        state.phase = "guessing";
        stageLoading.classList.add("hidden");
        pinMarker.classList.remove("hidden");
        btnSubmit.disabled = false;
        stageStatus.innerHTML = `ピンの先端が指す元の色を<br class="mobile-br" />${model.label}レバーで推測してください`;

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
            "国旗SVGの読み込みに失敗しました。ネットワーク接続を確認して再読み込みしてください。";
          return;
        }
      }
    }
  }

  function calculateScore(targetChannels, guessChannels) {
    const diffs = [
      Math.abs(targetChannels[0] - guessChannels[0]),
      Math.abs(targetChannels[1] - guessChannels[1]),
      Math.abs(targetChannels[2] - guessChannels[2]),
    ];
    const sumSq =
      diffs[0] * diffs[0] + diffs[1] * diffs[1] + diffs[2] * diffs[2];
    const distance = Math.sqrt(sumSq);
    const adjustedDistance = Math.max(0, distance - 25);
    const score = Math.round(5000 * Math.max(0, 1 - adjustedDistance / 200));
    return { diffs, delta: distance, score };
  }

  function finalizeRound(timedOut) {
    if (state.phase !== "guessing") return;
    state.phase = "round_result";
    state.activeDrag = null;
    stopTimer();

    const model = getActiveModel();
    const currentFlag = state.deck[state.roundIndex].flag;
    const guessChannelsSnapshot = state.guessChannels.slice();
    const guessRgb = model.toRgb(guessChannelsSnapshot);
    const targetSnapshot = { ...state.target };
    const targetChannels = model.fromRgb(targetSnapshot);
    const { delta, score } = calculateScore(
      targetChannels,
      guessChannelsSnapshot
    );

    state.totalScore += score;
    state.history.push({
      round: state.roundIndex + 1,
      flagName: currentFlag.name,
      target: targetSnapshot,
      guess: guessRgb,
      delta,
      score,
      timedOut,
    });

    // Update HUD and reveal full color flag
    hudScore.textContent = `${state.totalScore.toLocaleString()} pts`;
    canvasColor.classList.add("revealed");
    stageStatus.textContent = timedOut
      ? "時間切れ！現在のレバー位置で採点しました"
      : "元の色を復元しました";
    stageCountry.textContent = currentFlag.name;
    stageCountry.classList.remove("hidden");

    // Show round result panel
    panelControls.classList.add("hidden");
    panelResult.classList.remove("hidden");

    resultScoreEl.textContent = score.toLocaleString();
    badgeTimeup.classList.toggle("hidden", !timedOut);

    swatchTarget.style.backgroundColor = rgbString(targetSnapshot);
    swatchGuess.style.backgroundColor = rgbString(guessRgb);
    hexTarget.textContent = rgbToHex(targetSnapshot);
    hexGuess.textContent = rgbToHex(guessRgb);

    cubeAxesLabel.textContent = `${model.label} 空間 (0–255)`;
    diffTotal.textContent = delta.toFixed(1);

    state.cubeView.yaw = 0.62;
    state.cubeView.pitch = 0.42;
    state.lastCubeData = {
      model,
      targetChannels,
      guessChannels: guessChannelsSnapshot,
      targetRgb: targetSnapshot,
      guessRgb,
    };
    drawColorCube();
    requestAnimationFrame(() => {
      if (state.phase === "round_result") drawColorCube();
    });

    btnNext.textContent =
      state.roundIndex + 1 < TOTAL_ROUNDS ? "次の問題へ" : "最終結果を見る";
  }

  function showFinalScreen() {
    state.phase = "final";
    stopTimer();
    showScreen(screenFinal);

    const model = getActiveModel();
    finalModeBadge.textContent = `${
      state.mode === "normal" ? "ノーマルモード" : "ハードモード"
    } · ${model.label}`;
    finalTotalScore.textContent = state.totalScore.toLocaleString();
    const totalPct = Math.min(100, (state.totalScore / 25000) * 100);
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
      countryEl.textContent = entry.flagName;
      if (entry.timedOut) {
        const tag = document.createElement("span");
        tag.className = "final-timeup-tag";
        tag.textContent = "TIME UP";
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
      guessChip.style.backgroundColor = rgbString(entry.guess);
      const guessTxt = document.createElement("span");
      guessTxt.textContent = "推測";
      guessWrap.append(guessChip, guessTxt);

      swatchesEl.append(targetWrap, guessWrap);

      const scoreEl = document.createElement("div");
      scoreEl.className = "final-row-score";
      scoreEl.textContent = `${entry.score.toLocaleString()} 点`;

      row.append(roundEl, countryEl, swatchesEl, scoreEl);
      finalList.appendChild(row);
    }
  }

  function startGame(mode) {
    setSettingsOpen(false);
    state.mode = mode;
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
      if (state.phase !== "guessing") return;
      e.preventDefault();
      state.activeDrag = { slot, pointerId: e.pointerId, track };
      track.setPointerCapture(e.pointerId);
      setChannelValue(slot, valueFromPointer(track, e.clientY));
    });

    track.addEventListener("pointermove", (e) => {
      if (
        state.phase !== "guessing" ||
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
      if (state.phase !== "guessing") return;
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

    const { model, targetChannels, guessChannels, targetRgb, guessRgb } =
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

    // Back cube wireframe edges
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

    // Front cube wireframe edges
    cubeCtx.strokeStyle = "rgba(255, 255, 255, 0.24)";
    cubeCtx.lineWidth = 1;
    for (const [a, b] of edges) {
      if (a === backIndex || b === backIndex) continue;
      cubeCtx.beginPath();
      cubeCtx.moveTo(projectedCorners[a].x, projectedCorners[a].y);
      cubeCtx.lineTo(projectedCorners[b].x, projectedCorners[b].y);
      cubeCtx.stroke();
    }

    // Colored RGB / CYM axes originating from (0, 0, 0)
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

    // Origin label (0,0,0)
    cubeCtx.fillStyle = "#8a8a8a";
    cubeCtx.font = "500 10px ui-monospace, SFMono-Regular, Menlo, monospace";
    cubeCtx.fillText("0", originP.x - 8, originP.y + 10);

    // Drop guides to floor (axis1 = 0) for 3D depth readability
    const tPoint = project(targetChannels);
    const gPoint = project(guessChannels);
    const tFloor = project([targetChannels[0], 0, targetChannels[2]]);
    const gFloor = project([guessChannels[0], 0, guessChannels[2]]);

    cubeCtx.save();
    cubeCtx.setLineDash([2, 3]);
    cubeCtx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    cubeCtx.lineWidth = 1;
    cubeCtx.beginPath();
    cubeCtx.moveTo(tPoint.x, tPoint.y);
    cubeCtx.lineTo(tFloor.x, tFloor.y);
    cubeCtx.moveTo(gPoint.x, gPoint.y);
    cubeCtx.lineTo(gFloor.x, gFloor.y);
    cubeCtx.stroke();
    cubeCtx.restore();

    for (const fp of [tFloor, gFloor]) {
      cubeCtx.fillStyle = "rgba(255, 255, 255, 0.3)";
      cubeCtx.beginPath();
      cubeCtx.arc(fp.x, fp.y, 2.5, 0, Math.PI * 2);
      cubeCtx.fill();
    }

    // Connecting line between Target and Guess
    cubeCtx.save();
    cubeCtx.setLineDash([4, 3]);
    cubeCtx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    cubeCtx.lineWidth = 1.6;
    cubeCtx.beginPath();
    cubeCtx.moveTo(tPoint.x, tPoint.y);
    cubeCtx.lineTo(gPoint.x, gPoint.y);
    cubeCtx.stroke();
    cubeCtx.restore();

    // Depth-sorted Target (circle) and Guess (diamond) markers
    const markers = [
      { kind: "target", point: tPoint, color: rgbString(targetRgb) },
      { kind: "guess", point: gPoint, color: rgbString(guessRgb) },
    ].sort((a, b) => a.point.depth - b.point.depth);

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
      startGame(btn.dataset.mode === "hard" ? "hard" : "normal");
    });
  });

  btnSubmit.addEventListener("click", () => {
    finalizeRound(false);
  });

  btnNext.addEventListener("click", () => {
    if (state.phase !== "round_result") return;
    if (state.roundIndex + 1 < TOTAL_ROUNDS) {
      state.roundIndex += 1;
      startRound();
    } else {
      showFinalScreen();
    }
  });

  btnRetry.addEventListener("click", () => {
    startGame(state.mode);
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
