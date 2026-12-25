(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  const els = {
    container: document.getElementById("history-content"),
    btnBack: document.getElementById("btn-history-back"),
    modal: document.getElementById("history-modal"),
    modalTitle: document.getElementById("modal-title"),
    modalDate: document.getElementById("modal-date"),
    leaderboardList: document.getElementById("leaderboard-list"),
    btnCloseModal: document.getElementById("btn-close-history-modal")
  };

  function openScreen() {
    render();
    window.BlitzApp.nav.showScreen("history-screen");
  }

  function render() {
    const { state, escapeHtml } = window.BlitzApp;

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
    if (els.modal) els.modal.classList.remove("active");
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
    render();
  }

  window.BlitzApp.history = {
    init,
    render,
    openScreen,
    closeModal
  };
})();