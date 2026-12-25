(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  const els = {
    playerList: document.getElementById("player-list"),
    nextRoundBtn: document.getElementById("next-round-btn"),
    btnGameHome: document.getElementById("btn-game-home"),
    resultsLeaderboard: document.getElementById("results-leaderboard"),
    btnFullTable: document.getElementById("btn-full-table"),
    btnPlayAgain: document.getElementById("btn-play-again"),
    btnResultsNew: document.getElementById("btn-results-new"),
    btnResultsHome: document.getElementById("btn-results-home"),
    fullTableModal: document.getElementById("full-table-modal"),
    fullTableContent: document.getElementById("full-table-content"),
    btnCloseTableModal: document.getElementById("btn-close-table-modal")
  };

  function start() {
    const { state, nav } = window.BlitzApp;

    state.gameScores = {};
    state.players.forEach((player) => {
      state.gameScores[player] = new Array(state.rounds).fill(0);
    });
    state.currentRound = 1;

    renderCurrentRound();
    nav.showScreen("game-screen");
  }

  function renderCurrentRound() {
    const { state, nav, escapeHtml } = window.BlitzApp;

    nav.updateRoundBadge(state.currentRound, state.rounds);

    els.playerList.innerHTML = state.players
      .map((player, index) => {
        const score = state.gameScores[player][state.currentRound - 1];
        return `
          <div class="player-item">
            <div class="player-name">${escapeHtml(player)}</div>
            <input
              type="text"
              inputmode="numeric"
              class="score-input"
              data-player-index="${index}"
              value="${score}"
              placeholder="0"
              aria-label="Pontos de ${escapeHtml(player)}"
            />
          </div>
        `;
      })
      .join("");

    els.playerList.querySelectorAll(".score-input").forEach((input) => {
      input.addEventListener("input", handleScoreInput);
      input.addEventListener("focus", handleScoreFocus);
      input.addEventListener("blur", handleScoreBlur);
    });

    els.nextRoundBtn.textContent =
      state.currentRound === state.rounds ? "Finalizar Partida" : "Próximo Round";
  }

  function sanitizeInteger(raw) {
    let val = raw.replace(/[^0-9-]/g, "");
    const hasLeadingMinus = val.startsWith("-");
    val = val.replace(/-/g, "");
    return hasLeadingMinus ? `-${val}` : val;
  }

  function handleScoreInput(e) {
    const { state } = window.BlitzApp;
    const clean = sanitizeInteger(e.target.value);
    e.target.value = clean;

    const playerIndex = parseInt(e.target.dataset.playerIndex, 10);
    const player = state.players[playerIndex];
    const parsed = parseInt(clean, 10);

    state.gameScores[player][state.currentRound - 1] = Number.isNaN(parsed) ? 0 : parsed;
  }

  function handleScoreFocus(e) {
    if (e.target.value === "0") {
      e.target.value = "";
    }
  }

  function handleScoreBlur(e) {
    const { state } = window.BlitzApp;
    const trimmed = e.target.value.trim();

    if (!trimmed || trimmed === "-") {
      e.target.value = "0";
      const playerIndex = parseInt(e.target.dataset.playerIndex, 10);
      const player = state.players[playerIndex];
      state.gameScores[player][state.currentRound - 1] = 0;
    }
  }

  function nextRound() {
    const { state } = window.BlitzApp;

    if (state.currentRound === state.rounds) {
      finishGame();
    } else {
      state.currentRound++;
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

  function openFullTableModal() {
    const { state, escapeHtml } = window.BlitzApp;
    const game = state.currentGame;
    if (!game) return;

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

  function playAgain() {
    start();
  }

  function init() {
    if (els.nextRoundBtn) els.nextRoundBtn.addEventListener("click", nextRound);
    if (els.btnGameHome) els.btnGameHome.addEventListener("click", () => window.BlitzApp.nav.showHome(true));
    if (els.btnFullTable) els.btnFullTable.addEventListener("click", openFullTableModal);
    if (els.btnPlayAgain) els.btnPlayAgain.addEventListener("click", playAgain);
    if (els.btnResultsNew) els.btnResultsNew.addEventListener("click", () => window.BlitzApp.setup.openConfig());
    if (els.btnResultsHome) els.btnResultsHome.addEventListener("click", () => window.BlitzApp.nav.showHome(true));
    if (els.btnCloseTableModal) els.btnCloseTableModal.addEventListener("click", closeFullTableModal);

    if (els.fullTableModal) {
      els.fullTableModal.addEventListener("click", (e) => {
        if (e.target === els.fullTableModal) closeFullTableModal();
      });
    }
  }

  window.BlitzApp.game = {
    init,
    start,
    closeFullTableModal
  };
})();