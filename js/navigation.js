(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  const els = {
    header: document.getElementById("app-header"),
    roundBadge: document.getElementById("header-round-badge"),
    spacer: document.getElementById("intro-spacer"),
    appContainer: document.getElementById("app-container"),
    settingsSaveBtn: document.getElementById("header-settings-save")
  };

  function updateRoundBadge(currentRound, totalRounds) {
    if (!els.roundBadge) return;
    els.roundBadge.textContent = `Round ${currentRound} / ${totalRounds}`;
  }

  function showScreen(screenId, options = {}) {
    const { skipIntro = true } = options;

    document.querySelectorAll(".screen").forEach((screen) => {
      screen.classList.remove("active");
    });

    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add("active");
    }

    const isHome = screenId === "home-screen";
    const isGame = screenId === "game-screen";
    const isSettings = screenId === "settings-screen";

    // Oculta a introdução fora da tela principal
    document.body.classList.toggle("is-subpage", !isHome);

    // Exibe o marcador de round no header apenas durante o jogo
    if (els.roundBadge) {
      els.roundBadge.hidden = !isGame;
    }

    if (els.settingsSaveBtn) {
      els.settingsSaveBtn.hidden = !isSettings;
    }

    if (isHome) {
      const animOff = window.BlitzApp.state.settings.cardAnimation === "off";

      if (animOff) {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else if (skipIntro && els.spacer) {
        window.scrollTo({ top: els.spacer.offsetHeight, behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }

      if (window.BlitzApp.intro && window.BlitzApp.intro.refresh) {
        window.BlitzApp.intro.refresh();
      }
    } else {
      // Nas outras telas, garante o conteúdo visível no topo sem opacidade da intro
      if (els.appContainer) {
        els.appContainer.style.opacity = "1";
        els.appContainer.style.transform = "none";
      }
      if (els.header) {
        els.header.setAttribute("aria-hidden", "false");
      }
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    // Ativa ou libera o Wake Lock conforme a tela exibida
    if (window.BlitzApp.wakeLock && window.BlitzApp.wakeLock.sync) {
      window.BlitzApp.wakeLock.sync();
    }
  }

  function showHome(skipIntro = true) {
    window.BlitzApp.resetGameState();
    showScreen("home-screen", { skipIntro });
  }

  window.BlitzApp.nav = {
    showScreen,
    showHome,
    updateRoundBadge
  };
})();