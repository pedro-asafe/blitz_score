(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const app = window.BlitzApp;

    app.settings.init();
    app.intro.init();
    if (app.wakeLock) app.wakeLock.init();
    app.keypad.init();
    app.setup.init();
    app.game.init();
    app.history.init();

    const btnNewGame = document.getElementById("btn-new-game");
    const btnHistory = document.getElementById("btn-history");
    const btnSettings = document.getElementById("btn-settings");
    const headerHomeBtn = document.getElementById("header-home-btn");

    if (btnNewGame) {
      btnNewGame.addEventListener("click", () => app.setup.openConfig());
    }

    if (btnHistory) {
      btnHistory.addEventListener("click", () => app.history.openScreen());
    }

    if (btnSettings) {
      btnSettings.addEventListener("click", () => app.settings.openScreen("home-screen"));
    }

    if (headerHomeBtn) {
      headerHomeBtn.addEventListener("click", () => {
        app.game.requestExitToHome();
      });
    }

    // Fechar modais com Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        app.history.closeModal();
        if (app.history.closeClearModal) app.history.closeClearModal();
        app.game.closeFullTableModal();
        app.game.closeExitModal();
      }
    });

    // Registra o Service Worker para habilitar instalação (PWA) e uso offline
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch((err) => {
          console.warn("Service Worker não registrado:", err);
        });
      });
    }
  });
})();