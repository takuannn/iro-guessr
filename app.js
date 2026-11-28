(function () {
  "use strict";

  const TOTAL_ROUNDS = 5;
  const ROUND_SECONDS = 30;
  const ROUND_MS = ROUND_SECONDS * 1000;
  const INITIAL_LEVEL = 128;
  const CANVAS_WIDTH = 600;
  const CANVAS_HEIGHT = 450;

  const { FLAGS, loadFlagSvgImage, findValidPin } = window.FlagColorGame;

  // Screens
  const screenTitle = document.getElementById("screen-title");
  const screenPlay = document.getElementById("screen-play");
  const screenFinal = document.getElementById("screen-final");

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
  const diffR = document.getElementById("diff-r");
  const diffG = document.getElementById("diff-g");
  const diffB = document.getElementById("diff-b");
  const diffTotal = document.getElementById("diff-total");
  const btnNext = document.getElementById("btn-next");

  // Final Result
  const finalModeBadge = document.getElementById("final-mode-badge");
  const finalTotalScore = document.getElementById("final-total-score");
  const finalBarFill = document.getElementById("final-bar-fill");
  const finalList = document.getElementById("final-list");
  const btnRetry = document.getElementById("btn-retry");
  const btnHome = document.getElementById("btn-home");

  const state = {
    mode: "normal", // "normal" | "hard"
    phase: "title", // "title" | "loading" | "guessing" | "round_result" | "final"
    shuffledPool: [],
    deck: [],
    nextFallbackIndex: TOTAL_ROUNDS,
    roundIndex: 0,
    roundLoadToken: 0,
    guess: { r: INITIAL_LEVEL, g: INITIAL_LEVEL, b: INITIAL_LEVEL },
    target: { r: 0, g: 0, b: 0 },
    totalScore: 0,
    history: [],
    timerRafId: null,
    roundDeadline: 0,
    activeDrag: null,
  };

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

  function buildDeck() {
    state.shuffledPool = shuffleArray(FLAGS);
    state.deck = state.shuffledPool.slice(0, TOTAL_ROUNDS);
    state.nextFallbackIndex = TOTAL_ROUNDS;
  }

  function rgbString(rgb) {
    return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  }

  function renderFlagImageAndPin(img) {
    colorCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    colorCtx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const colorImage = colorCtx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const pin = findValidPin(colorImage, CANVAS_WIDTH, CANVAS_HEIGHT);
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

  function updateFaderVisual(channel) {
    const val = state.guess[channel];
    const pct = (val / 255) * 100;
    const track = faderTracks.find((el) => el.dataset.channel === channel);
    if (!track) return;

    const fill = track.querySelector(".fader-fill");
    const thumb = track.querySelector(".fader-thumb");
    fill.style.height = `${pct}%`;
    thumb.style.bottom = `${pct}%`;
    track.setAttribute("aria-valuenow", String(val));
  }

  function updatePreview() {
    if (state.mode === "normal") {
      previewSwatch.style.backgroundColor = rgbString(state.guess);
      previewSwatch.classList.remove("hidden");
      previewHiddenMask.classList.add("hidden");
    } else {
      previewSwatch.classList.add("hidden");
      previewHiddenMask.classList.remove("hidden");
    }
  }

  function setChannelValue(channel, value) {
    const clamped = Math.min(255, Math.max(0, Math.round(value)));
    state.guess[channel] = clamped;
    updateFaderVisual(channel);
    updatePreview();
  }

  function resetFaders() {
    state.guess = { r: INITIAL_LEVEL, g: INITIAL_LEVEL, b: INITIAL_LEVEL };
    updateFaderVisual("r");
    updateFaderVisual("g");
    updateFaderVisual("b");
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
      loadFlagSvgImage(state.deck[nextIdx].code).catch(() => {});
    }
  }

  async function startRound() {
    const loadToken = ++state.roundLoadToken;
    state.phase = "loading";
    state.activeDrag = null;
    stopTimer();

    hudRound.textContent = `Round ${state.roundIndex + 1} / ${TOTAL_ROUNDS}`;
    hudMode.textContent = state.mode === "normal" ? "ノーマル" : "ハード";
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
      const flag = state.deck[state.roundIndex];
      stageCountry.textContent = flag.name;
      stageCountry.classList.remove("hidden");
      stageStatus.textContent = "国旗SVGを読み込んでいます...";

      try {
        const img = await loadFlagSvgImage(flag.code);
        if (loadToken !== state.roundLoadToken) return;

        const pin = renderFlagImageAndPin(img);
        if (!pin) {
          throw new Error(`No valid chromatic pin found for ${flag.code}`);
        }

        state.target = pin.rgb;
        state.phase = "guessing";
        stageLoading.classList.add("hidden");
        pinMarker.classList.remove("hidden");
        btnSubmit.disabled = false;
        stageStatus.textContent =
          "ピンの先端が指す元の色をRGBレバーで推測してください";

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

  function calculateScore(target, guess) {
    const dr = Math.abs(target.r - guess.r);
    const dg = Math.abs(target.g - guess.g);
    const db = Math.abs(target.b - guess.b);
    const delta = dr + dg + db;
    const score = Math.round(5000 * Math.max(0, 1 - delta / 350));
    return { dr, dg, db, delta, score };
  }

  function finalizeRound(timedOut) {
    if (state.phase !== "guessing") return;
    state.phase = "round_result";
    state.activeDrag = null;
    stopTimer();

    const currentFlag = state.deck[state.roundIndex];
    const guessSnapshot = { ...state.guess };
    const targetSnapshot = { ...state.target };
    const { dr, dg, db, delta, score } = calculateScore(
      targetSnapshot,
      guessSnapshot
    );

    state.totalScore += score;
    state.history.push({
      round: state.roundIndex + 1,
      flagName: currentFlag.name,
      target: targetSnapshot,
      guess: guessSnapshot,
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
    swatchGuess.style.backgroundColor = rgbString(guessSnapshot);

    diffR.textContent = `${targetSnapshot.r} - ${guessSnapshot.r} (差 ${dr})`;
    diffG.textContent = `${targetSnapshot.g} - ${guessSnapshot.g} (差 ${dg})`;
    diffB.textContent = `${targetSnapshot.b} - ${guessSnapshot.b} (差 ${db})`;
    diffTotal.textContent = String(delta);

    btnNext.textContent =
      state.roundIndex + 1 < TOTAL_ROUNDS ? "次の問題へ" : "最終結果を見る";
  }

  function showFinalScreen() {
    state.phase = "final";
    stopTimer();
    showScreen(screenFinal);

    finalModeBadge.textContent =
      state.mode === "normal" ? "ノーマルモード" : "ハードモード";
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
    state.mode = mode;
    screenPlay.classList.toggle("mode-hard", state.mode === "hard");
    buildDeck();
    state.roundIndex = 0;
    state.totalScore = 0;
    state.history = [];
    showScreen(screenPlay);
    startRound();
  }

  // Fader pointer & keyboard interaction
  function valueFromPointer(track, clientY) {
    const rect = track.getBoundingClientRect();
    if (rect.height <= 0) return INITIAL_LEVEL;
    const ratio = (rect.bottom - clientY) / rect.height;
    return Math.round(Math.min(1, Math.max(0, ratio)) * 255);
  }

  faderTracks.forEach((track) => {
    const channel = track.dataset.channel;

    track.addEventListener("pointerdown", (e) => {
      if (state.phase !== "guessing") return;
      e.preventDefault();
      state.activeDrag = { channel, pointerId: e.pointerId, track };
      track.setPointerCapture(e.pointerId);
      setChannelValue(channel, valueFromPointer(track, e.clientY));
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
      setChannelValue(channel, valueFromPointer(track, e.clientY));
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
      const cur = state.guess[channel];
      let next = null;
      if (e.key === "ArrowUp" || e.key === "ArrowRight") next = cur + 5;
      else if (e.key === "ArrowDown" || e.key === "ArrowLeft") next = cur - 5;
      else if (e.key === "PageUp") next = cur + 20;
      else if (e.key === "PageDown") next = cur - 20;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 255;

      if (next !== null) {
        e.preventDefault();
        setChannelValue(channel, next);
      }
    });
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

  btnHome.addEventListener("click", () => {
    state.roundLoadToken += 1;
    state.phase = "title";
    stopTimer();
    showScreen(screenTitle);
  });
})();
