(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const app = window.BlitzApp;

    app.intro.init();
    app.setup.init();
    app.game.init();
    app.history.init();

    // Botões da tela principal (Home)
    const btnNewGame = document.getElementById("btn-new-game");
    const btnHistory = document.getElementById("btn-history");
    const headerHomeBtn = document.getElementById("header-home-btn");

    if (btnNewGame) {
      btnNewGame.addEventListener("click", () => app.setup.openConfig());
    }

    if (btnHistory) {
      btnHistory.addEventListener("click", () => app.history.openScreen());
    }

    if (headerHomeBtn) {
      headerHomeBtn.addEventListener("click", () => app.nav.showHome(true));
    }

    // Fechar modais com Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        app.history.closeModal();
        app.game.closeFullTableModal();
      }
    });
  });
})();