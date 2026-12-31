(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  function getCrownSvg(size) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M3 18h18v2.2H3V18zm.5-2.2L2 7l5.4 4L12 4.5 16.6 11 22 7l-1.5 8.8H3.5z"
          fill="var(--blitz-yellow, #f2cc39)"
          stroke="var(--border-strong, #1b222c)"
          stroke-width="1.8"
          stroke-linejoin="round"
        />
      </svg>
    `;
  }

  const els = {
    headerRoundBadge: document.getElementById("header-round-badge"),
    pastRoundBanner: document.getElementById("past-round-banner"),
    pastRoundText: document.getElementById("past-round-text"),
    btnJumpLatest: document.getElementById("btn-jump-latest"),
    playerList: document.getElementById("player-list"),
    leaderFootnote: document.getElementById("leader-footnote"),
    gameModeLabel: document.getElementById("game-mode-label"),
    gameTip: document.getElementById("game-tip"),
    btnGameSettings: document.getElementById("btn-game-settings"),
    btnPrevRound: document.getElementById("btn-prev-round"),
    nextRoundBtn: document.getElementById("next-round-btn"),
    btnGameHome: document.getElementById("btn-game-home"),
    dockBtnTable: document.getElementById("dock-btn-table"),
    dockBtnSettings: document.getElementById("dock-btn-settings"),
    dockBtnClear: document.getElementById("dock-btn-clear"),
    resultsLeaderboard: document.getElementById("results-leaderboard"),
    btnFullTable: document.getElementById("btn-full-table"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnResultsNew: document.getElementById("btn-results-new"),
    btnResultsHome: document.getElementById("btn-results-home"),
    fullTableModal: document.getElementById("full-table-modal"),
    fullTableHint: document.getElementById("full-table-hint"),
    fullTableContent: document.getElementById("full-table-content"),
    btnCloseTableModal: document.getElementById("btn-close-table-modal"),
    confirmExitModal: document.getElementById("confirm-exit-modal"),
    btnCancelExit: document.getElementById("btn-cancel-exit"),
    btnConfirmExit: document.getElementById("btn-confirm-exit")
  };

  function scoreColorClass(score) {
    if (score > 0) return "is-positive";
    if (score < 0) return "is-negative";
    return "";
  }

  function sanitizeInteger(raw) {
    let val = String(raw).replace(/[^0-9-]/g, "");
    const hasLeadingMinus = val.startsWith("-");
    val = val.replace(/-/g, "").slice(0, 4);
    return hasLeadingMinus ? `-${val}` : val;
  }

  function parseScore(raw) {
    if (!raw || raw === "-") return 0;
    const n = parseInt(raw, 10);
    return Number.isNaN(n) ? 0 : n;
  }

  function formatNamesList(names) {
    if (names.length <= 1) return names[0] || "";
    if (names.length === 2) return `${names[0]} e ${names[1]}`;
    return `${names.slice(0, -1).join(", ")} e ${names[names.length - 1]}`;
  }

  function getRowAlertState(score) {
    const { state, isExtremeScore, SCORE_LIMITS } = window.BlitzApp;
    const mode = state.settings.extremeWarning; // "off" | "warn" | "block"

    if (mode === "off" || !isExtremeScore(score)) {
      return { status: "ok", rowCls: "", alertCls: "", text: "" };
    }

    if (mode === "block") {
      return {
        status: "block",
        rowCls: "is-blocked",
        alertCls: "player-score-alert--block",
        text: `Bloqueado: informe entre ${SCORE_LIMITS.min} e ${SCORE_LIMITS.max} pontos.`
      };
    }

    return {
      status: "warn",
      rowCls: "is-warning",
      alertCls: "player-score-alert--warn",
      text: `Valor fora do comum (${SCORE_LIMITS.min} a ${SCORE_LIMITS.max}). Confira o placar.`
    };
  }

  function updateRowAlertDOM(playerIndex, score) {
    const row = els.playerList.querySelector(`.player-item[data-row-index="${playerIndex}"]`);
    if (!row) return;

    const alertEl = row.querySelector(".player-score-alert");
    const info = getRowAlertState(score);

    row.classList.toggle("is-warning", info.status === "warn");
    row.classList.toggle("is-blocked", info.status === "block");

    if (alertEl) {
      if (info.status === "ok") {
        alertEl.hidden = true;
        alertEl.textContent = "";
      } else {
        alertEl.hidden = false;
        alertEl.className = `player-score-alert ${info.alertCls}`;
        alertEl.textContent = info.text;
      }
    }
  }

  /* =========================================================
     DESTAQUE DISCRETO DO LÍDER (ACUMULADO DAS RODADAS ANTERIORES)
     ========================================================= */
  function getLeaderState() {
    const { state } = window.BlitzApp;
    const empty = { leaderIndices: new Set(), isTie: false, maxTotal: 0 };

    if (state.settings.highlightLeader !== "on") return empty;
    if (state.currentRound <= 1 || state.players.length < 2) return empty;

    const completedCount = state.currentRound - 1;
    const totals = state.players.map((player) => {
      const scores = state.gameScores[player] || [];
      let sum = 0;
      for (let i = 0; i < completedCount; i++) {
        sum += scores[i] || 0;
      }
      return sum;
    });

    const maxTotal = Math.max(...totals);
    const minTotal = Math.min(...totals);

    if (maxTotal === minTotal) return empty;

    const leaderIndices = new Set();
    totals.forEach((total, idx) => {
      if (total === maxTotal) leaderIndices.add(idx);
    });

    return {
      leaderIndices,
      isTie: leaderIndices.size > 1,
      maxTotal
    };
  }

  function renderLeaderFootnote(leaderState) {
    if (!els.leaderFootnote) return;
    const { state, escapeHtml } = window.BlitzApp;

    if (leaderState.leaderIndices.size === 0) {
      els.leaderFootnote.hidden = true;
      els.leaderFootnote.innerHTML = "";
      return;
    }

    const leaderNames = Array.from(leaderState.leaderIndices).map((idx) =>
      escapeHtml(state.players[idx])
    );
    const prefix = leaderState.isTie ? "Empate na liderança:" : "Líder:";
    const namesFormatted = formatNamesList(leaderNames);

    els.leaderFootnote.hidden = false;
    els.leaderFootnote.innerHTML = `
      <span class="leader-footnote__icon">${getCrownSvg(14)}</span>
      <span class="leader-footnote__text">
        ${prefix} <strong>${namesFormatted}</strong>
        <span class="leader-footnote__pts">(${leaderState.maxTotal} pts)</span>
      </span>
    `;
  }

  /* =========================================================
     CONFIRMAR SAÍDA DA PARTIDA EM ANDAMENTO
     ========================================================= */
  function isMatchInProgress() {
    const { state } = window.BlitzApp;
    return (
      state.players.length > 0 &&
      Object.keys(state.gameScores).length > 0 &&
      state.currentGame === null
    );
  }

  function openExitModal() {
    if (!els.confirmExitModal) return;
    els.confirmExitModal.classList.add("active");
  }

  function closeExitModal() {
    if (!els.confirmExitModal) return;
    els.confirmExitModal.classList.remove("active");
  }

  function requestExitToHome() {
    const { state, keypad, nav } = window.BlitzApp;

    if (keypad && keypad.isOpen()) {
      keypad.close();
    }

    if (isMatchInProgress() && state.settings.confirmExit === "on" && els.confirmExitModal) {
      openExitModal();
      return;
    }

    nav.showHome(true);
  }

  /* =========================================================
     FLUXO DA PARTIDA (INICIAR, RENDERIZAR, VOLTAR E ZERAR)
     ========================================================= */
  function start() {
    const { state, nav } = window.BlitzApp;

    state.currentGame = null;
    state.gameScores = {};
    state.players.forEach((player) => {
      state.gameScores[player] = new Array(state.rounds).fill(0);
    });
    state.currentRound = 1;
    state.maxReachedRound = 1;

    renderCurrentRound();
    nav.showScreen("game-screen");
  }

  function renderCurrentRound() {
    const { state, nav, escapeHtml, PLAYER_COLORS, settings, keypad } = window.BlitzApp;
    const mode = state.settings.inputMode;
    const activeKeypadIdx = keypad ? keypad.getActivePlayerIndex() : -1;
    const leaderState = getLeaderState();
    const maxReached = Math.max(state.maxReachedRound || 1, state.currentRound);
    const isCorrectingPast = state.currentRound < maxReached;

    nav.updateRoundBadge(state.currentRound, state.rounds);

    // Banner de correção de rodada anterior
    if (els.pastRoundBanner) {
      els.pastRoundBanner.hidden = !isCorrectingPast;
      if (isCorrectingPast) {
        if (els.pastRoundText) {
          els.pastRoundText.textContent = `Corrigindo Round ${state.currentRound}`;
        }
        if (els.btnJumpLatest) {
          els.btnJumpLatest.textContent = `Voltar ao Round ${maxReached} →`;
        }
      }
    }

    // Botão "← Anterior" aparece a partir do Round 2
    if (els.btnPrevRound) {
      els.btnPrevRound.hidden = state.currentRound <= 1;
    }

    if (els.gameModeLabel && settings) {
      els.gameModeLabel.textContent = settings.getInputModeMeta().fullLabel;
    }
    if (els.gameTip) {
      els.gameTip.textContent =
        mode === "virtual"
          ? "Toque na pontuação de um jogador para abrir o teclado virtual."
          : "Informe os pontos de cada jogador nesta rodada (aceita valores negativos).";
    }

    els.playerList.innerHTML = state.players
      .map((player, index) => {
        const score = state.gameScores[player][state.currentRound - 1];
        const colorCls = scoreColorClass(score);
        const dotColor = PLAYER_COLORS[index % PLAYER_COLORS.length];
        const editingCls = activeKeypadIdx === index ? "is-editing" : "";
        const isLeader = leaderState.leaderIndices.has(index);
        const alertInfo = getRowAlertState(score);

        const markerHtml = isLeader
          ? `<span class="leader-marker-icon" title="Líder da partida">${getCrownSvg(18)}</span>`
          : `<span class="player-dot" style="background: ${dotColor};"></span>`;

        let controlHtml = "";

        if (mode === "virtual") {
          controlHtml = `
            <button
              type="button"
              class="score-trigger ${colorCls}"
              data-player-index="${index}"
              aria-label="Editar pontuação de ${escapeHtml(player)}, atual ${score}"
            >${score}</button>
          `;
        } else if (mode === "numeric") {
          const negCls = score < 0 ? "is-negative" : "";
          controlHtml = `
            <div class="score-input-group">
              <button
                type="button"
                class="sign-toggle-btn ${negCls}"
                data-sign-index="${index}"
                tabindex="-1"
                aria-label="Inverter sinal de ${escapeHtml(player)}"
              >±</button>
              <input
                type="text"
                inputmode="numeric"
                class="score-input ${colorCls}"
                data-player-index="${index}"
                value="${score}"
                placeholder="0"
                aria-label="Pontos de ${escapeHtml(player)}"
              />
            </div>
          `;
        } else {
          controlHtml = `
            <input
              type="text"
              class="score-input ${colorCls}"
              data-player-index="${index}"
              value="${score}"
              placeholder="0"
              aria-label="Pontos de ${escapeHtml(player)}"
            />
          `;
        }

        const alertHtml =
          alertInfo.status === "ok"
            ? `<div class="player-score-alert" hidden></div>`
            : `<div class="player-score-alert ${alertInfo.alertCls}">${alertInfo.text}</div>`;

        return `
          <div class="player-item ${editingCls} ${alertInfo.rowCls}" data-row-index="${index}">
            <div class="player-info">
              <span class="player-marker">${markerHtml}</span>
              <div class="player-name">${escapeHtml(player)}</div>
            </div>
            ${controlHtml}
            ${alertHtml}
          </div>
        `;
      })
      .join("");

    renderLeaderFootnote(leaderState);
    bindScoreControls(mode);

    if (isCorrectingPast) {
      els.nextRoundBtn.textContent = `Ir para Round ${state.currentRound + 1}`;
    } else {
      els.nextRoundBtn.textContent =
        state.currentRound === state.rounds ? "Finalizar Partida" : "Próximo Round";
    }
  }

  function bindScoreControls(mode) {
    const { state, keypad, settings, SCORE_LIMITS } = window.BlitzApp;

    if (mode === "virtual") {
      els.playerList.querySelectorAll(".score-trigger").forEach((btn) => {
        btn.addEventListener("click", () => {
          keypad.open(parseInt(btn.dataset.playerIndex, 10), {
            source: "round",
            roundNumber: state.currentRound
          });
        });
      });
      return;
    }

    if (mode === "numeric") {
      els.playerList.querySelectorAll(".sign-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.dataset.signIndex, 10);
          const input = els.playerList.querySelector(`.score-input[data-player-index="${idx}"]`);
          if (!input) return;

          if (state.settings.haptics === "on" && navigator.vibrate) {
            navigator.vibrate(10);
          }

          const cur = input.value.trim();
          let nextVal = "";
          if (cur === "" || cur === "0") nextVal = "-";
          else if (cur === "-") nextVal = "0";
          else if (cur.startsWith("-")) nextVal = cur.slice(1);
          else nextVal = `-${cur}`;

          input.value = nextVal;
          const numericScore = parseScore(nextVal);
          const player = state.players[idx];
          state.gameScores[player][state.currentRound - 1] = numericScore;

          input.classList.toggle("is-positive", numericScore > 0);
          input.classList.toggle("is-negative", numericScore < 0);
          btn.classList.toggle("is-negative", nextVal.startsWith("-"));
          updateRowAlertDOM(idx, numericScore);
          input.focus();
        });
      });
    }

    const inputs = Array.from(els.playerList.querySelectorAll(".score-input"));

    inputs.forEach((input) => {
      const idx = parseInt(input.dataset.playerIndex, 10);
      const player = state.players[idx];

      input.addEventListener("focus", () => {
        if (input.value === "0") input.value = "";
      });

      input.addEventListener("input", () => {
        input.value = sanitizeInteger(input.value);

        const numericScore = parseScore(input.value);
        state.gameScores[player][state.currentRound - 1] = numericScore;
        input.classList.toggle("is-positive", numericScore > 0);
        input.classList.toggle("is-negative", numericScore < 0);

        if (mode === "numeric") {
          const signBtn = els.playerList.querySelector(`.sign-toggle-btn[data-sign-index="${idx}"]`);
          if (signBtn) signBtn.classList.toggle("is-negative", input.value.startsWith("-"));
        }

        updateRowAlertDOM(idx, numericScore);
      });

      input.addEventListener("blur", () => {
        const trimmed = input.value.trim();
        if (!trimmed || trimmed === "-") {
          input.value = "0";
          state.gameScores[player][state.currentRound - 1] = 0;
          input.classList.remove("is-positive", "is-negative");
          if (mode === "numeric") {
            const signBtn = els.playerList.querySelector(`.sign-toggle-btn[data-sign-index="${idx}"]`);
            if (signBtn) signBtn.classList.remove("is-negative");
          }
          updateRowAlertDOM(idx, 0);
        }
      });

      input.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();

        const numericScore = parseScore(input.value);
        if (getRowAlertState(numericScore).status === "block") {
          if (settings && settings.showToast) {
            settings.showToast(`Informe um valor entre ${SCORE_LIMITS.min} e ${SCORE_LIMITS.max}.`);
          }
          return;
        }

        const autoAdvance = state.settings.autoAdvance === "on";
        const nextInput = inputs[idx + 1];
        if (autoAdvance && nextInput) {
          nextInput.focus();
        } else {
          input.blur();
        }
      });
    });
  }

  function validateCurrentRoundIfBlocked() {
    const { state, settings, SCORE_LIMITS } = window.BlitzApp;
    if (state.settings.extremeWarning !== "block") return true;

    const invalidIdx = state.players.findIndex((player) => {
      const score = state.gameScores[player][state.currentRound - 1];
      return getRowAlertState(score).status === "block";
    });

    if (invalidIdx !== -1) {
      const row = els.playerList.querySelector(`.player-item[data-row-index="${invalidIdx}"]`);
      if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });

      const input = els.playerList.querySelector(`.score-input[data-player-index="${invalidIdx}"]`);
      if (input) input.focus();

      if (settings && settings.showToast) {
        settings.showToast(
          `Corrija os valores fora do limite (${SCORE_LIMITS.min} a ${SCORE_LIMITS.max}) antes de continuar.`
        );
      }
      return false;
    }

    return true;
  }

  function prevRound() {
    const { state, keypad } = window.BlitzApp;
    if (keypad && keypad.isOpen()) keypad.close();
    if (state.currentRound <= 1) return;
    if (!validateCurrentRoundIfBlocked()) return;

    state.currentRound--;
    renderCurrentRound();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function jumpToRound(roundNumber) {
    const { state, keypad } = window.BlitzApp;
    if (keypad && keypad.isOpen()) keypad.close();

    const maxAllowed = Math.max(state.maxReachedRound || 1, state.currentRound);
    const target = Math.min(Math.max(1, roundNumber), maxAllowed);
    if (target === state.currentRound) return;
    if (!validateCurrentRoundIfBlocked()) return;

    state.currentRound = target;
    renderCurrentRound();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearCurrentRound() {
    const { state, keypad, settings } = window.BlitzApp;
    if (keypad && keypad.isOpen()) keypad.close();

    const roundIdx = state.currentRound - 1;
    const hasNonZero = state.players.some((p) => (state.gameScores[p][roundIdx] || 0) !== 0);

    if (!hasNonZero) {
      if (settings && settings.showToast) {
        settings.showToast(`O Round ${state.currentRound} já está zerado.`);
      }
      return;
    }

    // Guarda snapshot para o botão "Desfazer"
    const snapshot = {};
    state.players.forEach((p) => {
      snapshot[p] = state.gameScores[p][roundIdx] || 0;
      state.gameScores[p][roundIdx] = 0;
    });

    const clearedRoundNum = state.currentRound;
    renderCurrentRound();

    if (settings && settings.showToast) {
      settings.showToast(`Pontos do Round ${clearedRoundNum} zerados.`, {
        actionLabel: "Desfazer",
        onAction: () => {
          state.players.forEach((p) => {
            if (snapshot[p] !== undefined && state.gameScores[p]) {
              state.gameScores[p][roundIdx] = snapshot[p];
            }
          });
          renderCurrentRound();
          settings.showToast("Pontuação restaurada!");
        }
      });
    }
  }

  function nextRound() {
    const { state, keypad } = window.BlitzApp;
    if (keypad && keypad.isOpen()) keypad.close();
    if (!validateCurrentRoundIfBlocked()) return;

    if (state.currentRound === state.rounds) {
      finishGame();
    } else {
      state.currentRound++;
      if (state.currentRound > (state.maxReachedRound || 1)) {
        state.maxReachedRound = state.currentRound;
      }
      renderCurrentRound();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function finishGame() {
    const { state, nav } = window.BlitzApp;

    const results = state.players
      .map((player) => ({
        name: player,
        total: state.gameScores[player].reduce((sum, score) => sum + score, 0)
      }))
      .sort((a, b) => b.total - a.total);

    state.currentGame = {
      id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      date: new Date().toLocaleString("pt-BR"),
      players: [...state.players],
      scores: state.players.map((player) => [...state.gameScores[player]]),
      rounds: state.rounds,
      results
    };

    state.history.unshift(state.currentGame);

    if (window.BlitzApp.storage) {
      const maxItems = window.BlitzApp.storage.MAX_HISTORY_ITEMS || 200;
      if (state.history.length > maxItems) {
        state.history.length = maxItems;
      }
      window.BlitzApp.storage.saveHistory(state.history);
    }

    window.BlitzApp.history.render();

    renderResults();
    nav.showScreen("results-screen");
  }

  function renderResults() {
    const { state, escapeHtml } = window.BlitzApp;
    if (!state.currentGame) return;

    els.resultsLeaderboard.innerHTML = state.currentGame.results
      .map(
        (result, index) => `
          <li class="leaderboard-item ${index === 0 ? "first" : ""}">
            <span class="leaderboard-left">
              <span class="leaderboard-rank">${index + 1}º</span>
              <span>${escapeHtml(result.name)}</span>
            </span>
            <span class="leaderboard-score">${result.total} pts</span>
          </li>
        `
      )
      .join("");
  }

  /* =========================================================
     TABELA COMPLETA (EDITÁVEL NO JOGO / SOMENTE LEITURA NO HISTÓRICO)
     ========================================================= */
  function renderLiveEditableTable() {
    const { state, escapeHtml, keypad, settings } = window.BlitzApp;
    const maxReached = Math.max(state.maxReachedRound || 1, state.currentRound);
    const headerCells = state.players.map((p) => `<th>${escapeHtml(p)}</th>`).join("");

    let bodyRows = "";
    for (let round = 1; round <= state.rounds; round++) {
      const isReached = round <= maxReached;
      const isCurrent = round === state.currentRound;

      const roundHeaderCell = isReached
        ? `<button type="button" class="round-jump-btn" data-jump-round="${round}" title="Ir para o Round ${round}">R${round}</button>`
        : `R${round}`;

      const cells = state.players
        .map((player, pIndex) => {
          if (!isReached) {
            return `<td class="table-cell-future">—</td>`;
          }
          const val = state.gameScores[player][round - 1] || 0;
          return `
            <td>
              <button
                type="button"
                class="table-cell-btn ${scoreColorClass(val)}"
                data-edit-player="${pIndex}"
                data-edit-round="${round}"
                title="Editar ${escapeHtml(player)} no Round ${round}"
              >${val}</button>
            </td>
          `;
        })
        .join("");

      bodyRows += `<tr class="${isCurrent ? "is-current-round" : ""}"><td class="round-header">${roundHeaderCell}</td>${cells}</tr>`;
    }

    const totalCells = state.players
      .map((player) => {
        const arr = state.gameScores[player] || [];
        let total = 0;
        for (let i = 0; i < maxReached; i++) {
          total += arr[i] || 0;
        }
        return `<td class="total-cell">${total}</td>`;
      })
      .join("");

    els.fullTableContent.innerHTML = `
      <table class="game-table">
        <thead>
          <tr>
            <th>Rodada</th>
            ${headerCells}
          </tr>
        </thead>
        <tbody>
          ${bodyRows}
          <tr>
            <td class="total-label">Total</td>
            ${totalCells}
          </tr>
        </tbody>
      </table>
    `;

    // Clique em qualquer célula abre o teclado virtual para editar na hora
    els.fullTableContent.querySelectorAll(".table-cell-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pIndex = parseInt(btn.dataset.editPlayer, 10);
        const rNumber = parseInt(btn.dataset.editRound, 10);
        if (keypad && keypad.open) {
          keypad.open(pIndex, {
            source: "table",
            roundNumber: rNumber,
            onSave: () => {
              renderLiveEditableTable();
            }
          });
        }
      });
    });

    // Clique em R1, R2, etc. pula direto para aquela rodada
    els.fullTableContent.querySelectorAll(".round-jump-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetRound = parseInt(btn.dataset.jumpRound, 10);
        closeFullTableModal();
        jumpToRound(targetRound);
        if (settings && settings.showToast) {
          settings.showToast(`Visualizando Round ${targetRound}`);
        }
      });
    });
  }

  function openFullTableModal(targetGame) {
    const { state, escapeHtml } = window.BlitzApp;

    // 1. Se abriu durante uma partida ativa (dock ou pílula do header) -> Tabela Editável
    if (!targetGame && isMatchInProgress()) {
      if (els.fullTableHint) els.fullTableHint.hidden = false;
      renderLiveEditableTable();
      els.fullTableModal.classList.add("active");
      return;
    }

    // 2. Se veio do Histórico ou da Tela de Resultados -> Tabela Somente Leitura
    const game = targetGame || state.currentGame;
    if (!game) return;

    if (els.fullTableHint) els.fullTableHint.hidden = true;

    const headerCells = game.players.map((p) => `<th>${escapeHtml(p)}</th>`).join("");

    let bodyRows = "";
    for (let round = 1; round <= game.rounds; round++) {
      const cells = game.players
        .map((_, pIndex) => `<td>${game.scores[pIndex][round - 1]}</td>`)
        .join("");
      bodyRows += `<tr><td class="round-header">R${round}</td>${cells}</tr>`;
    }

    const totalCells = game.players
      .map((_, pIndex) => {
        const total = game.scores[pIndex].reduce((sum, s) => sum + s, 0);
        return `<td class="total-cell">${total}</td>`;
      })
      .join("");

    els.fullTableContent.innerHTML = `
      <table class="game-table">
        <thead>
          <tr>
            <th>Rodada</th>
            ${headerCells}
          </tr>
        </thead>
        <tbody>
          ${bodyRows}
          <tr>
            <td class="total-label">Total</td>
            ${totalCells}
          </tr>
        </tbody>
      </table>
    `;

    els.fullTableModal.classList.add("active");
  }

  function closeFullTableModal() {
    els.fullTableModal.classList.remove("active");
  }

  function init() {
    if (els.btnPrevRound) els.btnPrevRound.addEventListener("click", prevRound);
    if (els.nextRoundBtn) els.nextRoundBtn.addEventListener("click", nextRound);

    if (els.btnJumpLatest) {
      els.btnJumpLatest.addEventListener("click", () => {
        jumpToRound(window.BlitzApp.state.maxReachedRound || 1);
      });
    }

    if (els.btnGameSettings) {
      els.btnGameSettings.addEventListener("click", () => {
        window.BlitzApp.settings.openScreen("game-screen");
      });
    }

    // Atalhos do Dock Flutuante
    if (els.dockBtnTable) {
      els.dockBtnTable.addEventListener("click", () => openFullTableModal());
    }
    if (els.dockBtnSettings) {
      els.dockBtnSettings.addEventListener("click", () => {
        window.BlitzApp.settings.openScreen("game-screen");
      });
    }
    if (els.dockBtnClear) {
      els.dockBtnClear.addEventListener("click", clearCurrentRound);
    }

    // Pílula Round X / 4 clicável no Header
    if (els.headerRoundBadge) {
      els.headerRoundBadge.addEventListener("click", () => {
        if (isMatchInProgress()) openFullTableModal();
      });
      els.headerRoundBadge.addEventListener("keydown", (e) => {
        if ((e.key === "Enter" || e.key === " ") && isMatchInProgress()) {
          e.preventDefault();
          openFullTableModal();
        }
      });
    }

    if (els.btnGameHome) els.btnGameHome.addEventListener("click", requestExitToHome);
    if (els.btnFullTable) els.btnFullTable.addEventListener("click", () => openFullTableModal());
    if (els.btnPlayAgain) els.btnPlayAgain.addEventListener("click", start);
    if (els.btnResultsNew) els.btnResultsNew.addEventListener("click", () => window.BlitzApp.setup.openConfig());
    if (els.btnResultsHome) els.btnResultsHome.addEventListener("click", () => window.BlitzApp.nav.showHome(true));
    if (els.btnCloseTableModal) els.btnCloseTableModal.addEventListener("click", closeFullTableModal);

    if (els.fullTableModal) {
      els.fullTableModal.addEventListener("click", (e) => {
        if (e.target === els.fullTableModal) closeFullTableModal();
      });
    }

    if (els.btnCancelExit) els.btnCancelExit.addEventListener("click", closeExitModal);
    if (els.btnConfirmExit) {
      els.btnConfirmExit.addEventListener("click", () => {
        closeExitModal();
        window.BlitzApp.nav.showHome(true);
      });
    }
    if (els.confirmExitModal) {
      els.confirmExitModal.addEventListener("click", (e) => {
        if (e.target === els.confirmExitModal) closeExitModal();
      });
    }
  }

  window.BlitzApp.game = {
    init,
    start,
    renderCurrentRound,
    openFullTableModal,
    closeFullTableModal,
    isMatchInProgress,
    requestExitToHome,
    closeExitModal
  };
})();