(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  const MAX_DIGITS = 4;

  const kp = {
    isOpen: false,
    source: "round", // "round" | "table"
    playerIndex: 0,
    roundNumber: 1,
    rawValue: "0",
    originalScore: 0,
    onSave: null
  };

  const els = {
    backdrop: document.getElementById("keypad-backdrop"),
    progressPill: document.getElementById("keypad-progress-pill"),
    dots: document.getElementById("keypad-dots"),
    playerName: document.getElementById("keypad-player-name"),
    displayBox: document.getElementById("keypad-display"),
    displayValue: document.getElementById("keypad-display-value"),
    digits: document.getElementById("keypad-digits"),
    warningBox: document.getElementById("keypad-warning"),
    clearBtn: document.getElementById("keypad-clear-btn"),
    grid: document.getElementById("keypad-grid"),
    minusKey: document.querySelector('#keypad-grid .key-btn[data-key="-"]'),
    closeBtn: document.getElementById("keypad-close-btn"),
    nextBtn: document.getElementById("keypad-next-btn")
  };

  function vibrateLight() {
    const hapticsOn = window.BlitzApp.state.settings.haptics === "on";
    if (hapticsOn && navigator.vibrate) {
      navigator.vibrate(10);
    }
  }

  function parseRawToInt(raw) {
    if (!raw || raw === "-") return 0;
    const n = parseInt(raw, 10);
    return Number.isNaN(n) ? 0 : n;
  }

  function getValidationStatus(numericVal) {
    const { state, isExtremeScore } = window.BlitzApp;
    const mode = state.settings.extremeWarning; // "off" | "warn" | "block"
    if (mode === "off" || !isExtremeScore(numericVal)) {
      return "ok";
    }
    return mode;
  }

  function shakeDisplay() {
    if (!els.displayBox) return;
    els.displayBox.classList.remove("is-shaking");
    void els.displayBox.offsetWidth;
    els.displayBox.classList.add("is-shaking");
  }

  function saveCurrentScore() {
    const { state } = window.BlitzApp;
    const player = state.players[kp.playerIndex];
    if (!player) return;

    state.gameScores[player][kp.roundNumber - 1] = parseRawToInt(kp.rawValue);
    window.BlitzApp.game.renderCurrentRound();

    if (typeof kp.onSave === "function") {
      kp.onSave(kp.roundNumber, kp.playerIndex);
    }
  }

  function renderDots() {
    const { state, PLAYER_COLORS } = window.BlitzApp;
    if (!els.dots) return;

    els.dots.innerHTML = state.players
      .map((_, idx) => {
        const color = PLAYER_COLORS[idx % PLAYER_COLORS.length];
        const cls = idx === kp.playerIndex ? "is-current" : "";
        return `<span class="keypad-dot ${cls}" style="background: ${color};"></span>`;
      })
      .join("");
  }

  function updateValidationUI(numericVal) {
    const { SCORE_LIMITS } = window.BlitzApp;
    const status = getValidationStatus(numericVal);

    if (els.displayBox) {
      els.displayBox.classList.toggle("is-warning", status === "warn");
      els.displayBox.classList.toggle("is-blocked", status === "block");
    }

    if (els.warningBox) {
      if (status === "warn") {
        els.warningBox.hidden = false;
        els.warningBox.className = "keypad-warning keypad-warning--warn";
        els.warningBox.textContent = `Valor fora do comum (${SCORE_LIMITS.min} a ${SCORE_LIMITS.max}). Confira antes de confirmar.`;
      } else if (status === "block") {
        els.warningBox.hidden = false;
        els.warningBox.className = "keypad-warning keypad-warning--block";
        els.warningBox.textContent = `Bloqueado: informe um valor entre ${SCORE_LIMITS.min} e ${SCORE_LIMITS.max}.`;
      } else {
        els.warningBox.hidden = true;
        els.warningBox.textContent = "";
      }
    }

    if (els.nextBtn) {
      els.nextBtn.disabled = status === "block";
    }
  }

  function updateUI(animateSwap = false) {
    const { state } = window.BlitzApp;
    const playerName = state.players[kp.playerIndex] || "";
    const raw = kp.rawValue;
    const isNeg = raw.startsWith("-");
    const numericVal = parseRawToInt(raw);
    const autoAdvance = state.settings.autoAdvance === "on";
    const isLast = kp.playerIndex === state.players.length - 1;

    els.progressPill.textContent =
      kp.source === "table"
        ? `Tabela • Round ${kp.roundNumber}`
        : `Jogador ${kp.playerIndex + 1} de ${state.players.length}`;

    els.playerName.textContent = playerName;
    renderDots();

    els.digits.textContent = raw;
    els.displayValue.classList.toggle("is-negative", isNeg || numericVal < 0);
    els.displayValue.classList.toggle("is-positive", !isNeg && numericVal > 0);

    if (els.minusKey) {
      els.minusKey.classList.toggle("is-active", isNeg);
    }

    if (kp.source === "table") {
      els.nextBtn.textContent = "Salvar";
    } else if (!autoAdvance) {
      els.nextBtn.textContent = "Confirmar";
    } else {
      els.nextBtn.textContent = isLast ? "Concluir" : "Próximo Jogador";
    }

    updateValidationUI(numericVal);

    if (animateSwap) {
      els.playerName.classList.remove("keypad-swap");
      els.displayValue.classList.remove("keypad-swap");
      void els.playerName.offsetWidth;
      els.playerName.classList.add("keypad-swap");
      els.displayValue.classList.add("keypad-swap");
    }
  }

  function open(playerIndex, options = {}) {
    const { state } = window.BlitzApp;
    const player = state.players[playerIndex];
    if (!player || !els.backdrop) return;

    const roundNumber = options.roundNumber || state.currentRound;
    const currentScore = state.gameScores[player][roundNumber - 1] || 0;

    kp.isOpen = true;
    kp.source = options.source || "round";
    kp.playerIndex = playerIndex;
    kp.roundNumber = roundNumber;
    kp.originalScore = currentScore;
    kp.rawValue = String(currentScore);
    kp.onSave = typeof options.onSave === "function" ? options.onSave : null;

    if (kp.source === "round") {
      window.BlitzApp.game.renderCurrentRound();
    }
    updateUI(false);

    els.backdrop.classList.add("is-open");
    els.backdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("keypad-open");
  }

  function close() {
    if (!kp.isOpen || !els.backdrop) return;

    const numericVal = parseRawToInt(kp.rawValue);
    const status = getValidationStatus(numericVal);

    if (status === "block") {
      if (window.BlitzApp.settings && window.BlitzApp.settings.showToast) {
        window.BlitzApp.settings.showToast("Valor fora do limite ignorado.");
      }
    } else {
      saveCurrentScore();
    }

    kp.isOpen = false;
    kp.onSave = null;
    els.backdrop.classList.remove("is-open");
    els.backdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("keypad-open");
    window.BlitzApp.game.renderCurrentRound();
  }

  function confirmOrNext() {
    const { state } = window.BlitzApp;
    const numericVal = parseRawToInt(kp.rawValue);

    if (getValidationStatus(numericVal) === "block") {
      shakeDisplay();
      return;
    }

    saveCurrentScore();

    // Edição vinda da tabela salva e fecha sem pular de jogador
    if (kp.source === "table") {
      const editedRound = kp.roundNumber;
      kp.isOpen = false;
      kp.onSave = null;
      els.backdrop.classList.remove("is-open");
      els.backdrop.setAttribute("aria-hidden", "true");
      document.body.classList.remove("keypad-open");

      if (window.BlitzApp.settings && window.BlitzApp.settings.showToast) {
        window.BlitzApp.settings.showToast(`Round ${editedRound} atualizado!`);
      }
      return;
    }

    const autoAdvance = state.settings.autoAdvance === "on";
    if (!autoAdvance || kp.playerIndex >= state.players.length - 1) {
      kp.isOpen = false;
      kp.onSave = null;
      els.backdrop.classList.remove("is-open");
      els.backdrop.setAttribute("aria-hidden", "true");
      document.body.classList.remove("keypad-open");
      window.BlitzApp.game.renderCurrentRound();
      return;
    }

    kp.playerIndex++;
    const nextPlayer = state.players[kp.playerIndex];
    const nextScore = state.gameScores[nextPlayer][kp.roundNumber - 1] || 0;
    kp.originalScore = nextScore;
    kp.rawValue = String(nextScore);

    window.BlitzApp.game.renderCurrentRound();
    updateUI(true);
  }

  function appendDigit(digit) {
    const raw = kp.rawValue;
    const isNeg = raw.startsWith("-");
    const digitsOnly = isNeg ? raw.slice(1) : raw;

    if (digitsOnly.length >= MAX_DIGITS && digitsOnly !== "0") return;

    if (raw === "0") {
      kp.rawValue = digit;
    } else if (raw === "-0" || raw === "-") {
      kp.rawValue = digit === "0" ? "-0" : `-${digit}`;
    } else {
      kp.rawValue = raw + digit;
    }

    vibrateLight();
    updateUI(false);
  }

  function toggleNegative() {
    const raw = kp.rawValue;
    if (raw.startsWith("-")) {
      kp.rawValue = raw.slice(1) || "0";
    } else if (raw === "0") {
      kp.rawValue = "-";
    } else {
      kp.rawValue = `-${raw}`;
    }
    vibrateLight();
    updateUI(false);
  }

  function deleteLastDigit() {
    const raw = kp.rawValue;
    kp.rawValue = raw.length <= 1 ? "0" : raw.slice(0, -1) || "0";
    vibrateLight();
    updateUI(false);
  }

  function clearValue() {
    kp.rawValue = "0";
    vibrateLight();
    updateUI(false);
  }

  function flashKey(keyVal) {
    if (!els.grid) return;
    const btn = els.grid.querySelector(`.key-btn[data-key="${keyVal}"]`);
    if (!btn) return;
    btn.classList.add("is-pressed");
    setTimeout(() => btn.classList.remove("is-pressed"), 120);
  }

  function init() {
    if (!els.backdrop || !els.grid) return;

    els.grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".key-btn");
      if (!btn) return;
      const key = btn.dataset.key;

      if (key >= "0" && key <= "9") appendDigit(key);
      else if (key === "-") toggleNegative();
      else if (key === "Backspace") deleteLastDigit();
    });

    if (els.clearBtn) els.clearBtn.addEventListener("click", clearValue);
    if (els.closeBtn) els.closeBtn.addEventListener("click", close);
    if (els.nextBtn) els.nextBtn.addEventListener("click", confirmOrNext);

    els.backdrop.addEventListener("click", (e) => {
      if (e.target === els.backdrop) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!kp.isOpen) return;

      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        appendDigit(e.key);
        flashKey(e.key);
      } else if (e.key === "-" || e.key === "Subtract") {
        e.preventDefault();
        toggleNegative();
        flashKey("-");
      } else if (e.key === "Backspace") {
        e.preventDefault();
        deleteLastDigit();
        flashKey("Backspace");
      } else if (e.key === "Delete" || e.key.toLowerCase() === "c") {
        e.preventDefault();
        clearValue();
      } else if (e.key === "Enter") {
        e.preventDefault();
        confirmOrNext();
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    });
  }

  window.BlitzApp.keypad = {
    init,
    open,
    close,
    isOpen: () => kp.isOpen,
    getActivePlayerIndex: () => (kp.isOpen && kp.source === "round" ? kp.playerIndex : -1)
  };
})();