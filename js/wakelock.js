(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  let sentinel = null;
  let isRequesting = false;

  // Verifica se o navegador e o contexto atual (HTTPS ou localhost) suportam Wake Lock
  function isSupported() {
    return (
      typeof navigator !== "undefined" &&
      "wakeLock" in navigator &&
      Boolean(navigator.wakeLock)
    );
  }

  // Só mantém a tela ligada quando a tela de jogo estiver ativa
  function isGameScreenActive() {
    const gameScreen = document.getElementById("game-screen");
    return Boolean(gameScreen && gameScreen.classList.contains("active"));
  }

  function shouldBeActive() {
    const state = window.BlitzApp.state;
    const enabled = Boolean(state && state.settings && state.settings.keepAwake === "on");
    return enabled && isGameScreenActive() && document.visibilityState === "visible";
  }

  async function acquire() {
    if (!isSupported() || sentinel || isRequesting) return false;

    isRequesting = true;
    try {
      const lock = await navigator.wakeLock.request("screen");
      sentinel = lock;

      // Limpa a referência se o sistema operacional liberar a trava
      lock.addEventListener("release", () => {
        if (sentinel === lock) {
          sentinel = null;
        }
      });

      // Garante que não fique travado caso o usuário tenha saído da tela durante a requisição
      if (!shouldBeActive()) {
        await release();
        return false;
      }

      return true;
    } catch (_err) {
      // Falha silenciosa esperada em economia extrema de bateria ou aba oculta
      sentinel = null;
      return false;
    } finally {
      isRequesting = false;
    }
  }

  async function release() {
    if (!sentinel) return;
    const current = sentinel;
    sentinel = null;

    try {
      await current.release();
    } catch (_err) {
      // Trava já liberada pelo navegador
    }
  }

  function sync() {
    if (shouldBeActive()) {
      acquire();
    } else {
      release();
    }
  }

  function init() {
    // Reativa automaticamente ao voltar para a aba do navegador durante a partida
    document.addEventListener("visibilitychange", () => {
      sync();
    });

    // Libera de forma limpa ao sair ou recarregar a página
    window.addEventListener("pagehide", () => {
      release();
    });

    sync();
  }

  window.BlitzApp.wakeLock = {
    init,
    sync,
    release,
    isSupported,
    isActive: () => sentinel !== null
  };
})();