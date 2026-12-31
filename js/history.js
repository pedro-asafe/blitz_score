(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

   let selectedGame = null;

  const els = {
    container: document.getElementById("history-content"),
    btnBack: document.getElementById("btn-history-back"),
    modal: document.getElementById("history-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalDate: document.getElementById("modal-date"),
    leaderboardList: document.getElementById("leaderboard-list"),
    btnCloseModal: document.getElementById("btn-close-history-modal"),
    btnHistoryFullTable: document.getElementById("btn-history-full-table"),
    btnClearHistory: document.getElementById("btn-clear-history"),
    confirmClearModal: document.getElementById("confirm-clear-history-modal"),
    confirmClearText: document.getElementById("confirm-clear-history-text"),
    btnCancelClear: document.getElementById("btn-cancel-clear-history"),
    btnConfirmClear: document.getElementById("btn-confirm-clear-history"),
  };

  function openScreen() {
    render();
    window.BlitzApp.nav.showScreen("history-screen");
  }

  function render() {
    const { state, escapeHtml } = window.BlitzApp;

    if (els.btnClearHistory) {
      els.btnClearHistory.hidden = state.history.length === 0;
    };

    if (!els.container) return;

    if (state.history.length === 0) {
      els.container.innerHTML = `
        <div class="empty-state">
          Nenhuma partida registrada nesta sessão ainda.
        </div>
      `;
      return;
    }

    const itemsMarkup = state.history
      .map((game) => {
        const winner = game.results[0];
        return `
          <li>
            <button type="button" class="history-item" data-game-id="${escapeHtml(game.id)}">
              <div>
                <div class="history-date">${escapeHtml(game.date)}</div>
                <div class="history-meta">${game.players.length} jogadores • ${game.rounds} rodadas</div>
              </div>
              <span class="history-winner">1º ${escapeHtml(winner.name)} (${winner.total})</span>
            </button>
          </li>
        `;
      })
      .join("");

    els.container.innerHTML = `<ul class="history-list">${itemsMarkup}</ul>`;

    // Corrigido: busca o jogo pelo ID em vez de serializar JSON no onclick
    els.container.querySelectorAll(".history-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        openModalById(btn.dataset.gameId);
      });
    });
  }

  function openModalById(gameId) {
    const { state, escapeHtml } = window.BlitzApp;
    const game = state.history.find((g) => g.id === gameId);
    if (!game) return;

    selectedGame = game;

    els.modalTitle.textContent = "Placar Final";
    els.modalDate.textContent = game.date;

    els.leaderboardList.innerHTML = game.results
      .map(
        (item, index) => `
          <li class="leaderboard-item ${index === 0 ? "first" : ""}">
            <span class="leaderboard-left">
              <span class="leaderboard-rank">${index + 1}º</span>
              <span>${escapeHtml(item.name)}</span>
            </span>
            <span class="leaderboard-score">${item.total} pts</span>
          </li>
        `
      )
      .join("");

    els.modal.classList.add("active");
  }

  function closeModal() {
    selectedGame = null;
    if (els.modal) els.modal.classList.remove("active");
  }

  function buildFullTableHtml(game) {
    const { escapeHtml } = window.BlitzApp;

    if (!game || !Array.isArray(game.players) || !Array.isArray(game.scores)) {
      return "";
    }

    const headerCells = game.players.map((p) => `<th>${escapeHtml(p)}</th>`).join("");

    let bodyRows = "";
    for (let round = 1; round <= game.rounds; round++) {
      const cells = game.players
        .map((_, pIndex) => {
          const val = game.scores[pIndex] ? game.scores[pIndex][round - 1] ?? 0 : 0;
          return `<td>${val}</td>`;
        })
        .join("");
      bodyRows += `<tr><td class="round-header">R${round}</td>${cells}</tr>`;
    }

    const totalCells = game.players
      .map((_, pIndex) => {
        const playerScores = game.scores[pIndex] || [];
        const total = playerScores.reduce((sum, s) => sum + (Number(s) || 0), 0);
        return `<td class="total-cell">${total}</td>`;
      })
      .join("");

    return `
      <h3 class="history-detail-section-title">Tabela Completa por Rodada</h3>
      <div class="history-table-wrap">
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
      </div>
    `;
  }

  function openClearModal() {
    const { state } = window.BlitzApp;
    if (!els.confirmClearModal || state.history.length === 0) return;

    if (els.confirmClearText) {
      const count = state.history.length;
      const label = count === 1 ? "1 partida salva será removida" : `${count} partidas salvas serão removidas`;
      els.confirmClearText.textContent = `${label} permanentemente deste navegador. Essa ação não pode ser desfeita.`;
    }

    els.confirmClearModal.classList.add("active");
  }

  function closeClearModal() {
    if (!els.confirmClearModal) return;
    els.confirmClearModal.classList.remove("active");
  }

  function clearAllHistory() {
    const { state, storage, settings } = window.BlitzApp;

    state.history = [];
    if (storage && storage.clearHistory) {
      storage.clearHistory();
    }

    closeClearModal();
    if (typeof closeModal === "function") {
      closeModal();
    }
    render();

    if (settings && settings.showToast) {
      settings.showToast("Histórico apagado.");
    }
  }

  function init() {
    if (els.btnBack) {
      els.btnBack.addEventListener("click", () => window.BlitzApp.nav.showHome(true));
    }
    if (els.btnCloseModal) {
      els.btnCloseModal.addEventListener("click", closeModal);
    }
    if (els.modal) {
      els.modal.addEventListener("click", (e) => {
        if (e.target === els.modal) closeModal();
      });
    }

    // Carrega o histórico salvo ao iniciar o app
    if (window.BlitzApp.storage && window.BlitzApp.storage.loadHistory) {
      window.BlitzApp.state.history = window.BlitzApp.storage.loadHistory();
    }

    render();

    if (els.btnHistoryFullTable) {
      els.btnHistoryFullTable.addEventListener("click", () => {
        if (selectedGame && window.BlitzApp.game && window.BlitzApp.game.openFullTableModal) {
          window.BlitzApp.game.openFullTableModal(selectedGame);
        }
      });
    }

    // Eventos do botão e modal de Apagar Histórico
    if (els.btnClearHistory) {
      els.btnClearHistory.addEventListener("click", openClearModal);
    }
    if (els.btnCancelClear) {
      els.btnCancelClear.addEventListener("click", closeClearModal);
    }
    if (els.btnConfirmClear) {
      els.btnConfirmClear.addEventListener("click", clearAllHistory);
    }
    if (els.confirmClearModal) {
      els.confirmClearModal.addEventListener("click", (e) => {
        if (e.target === els.confirmClearModal) closeClearModal();
      });
    }
  }

  window.BlitzApp.history = {
    init,
    render,
    openScreen,
    closeModal,
    closeClearModal,
  };
})();