(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  const PLAYER_COLORS = ["#2f8f46", "#1f7cc4", "#dc4a38", "#f2cc39"];

  // Faixa matemática padrão de uma rodada de Dutch Blitz (-20 a 40)
  const SCORE_LIMITS = {
    min: -20,
    max: 40
  };

  // Estado central em memória
  const state = {
    playersCount: 4,
    players: [],
    rounds: 4,
    currentRound: 1,
    maxReachedRound: 1,
    currentPlayerIndex: 0,
    gameScores: {},
    history: [],
    currentGame: null,
    settings: {
      // Etapa 1 — Entrada de Pontuação
      inputMode: "virtual",       // "virtual" | "numeric" | "text"
      autoAdvance: "on",          // "off" | "on"
      extremeWarning: "warn",     // "off" | "warn" | "block"

      // Etapa 2 — Partida
      defaultRounds: "4",         // "3" | "4" | "5"
      freeModeGoal: "75",         // Em breve (Modo Livre)
      calcMode: "direct",         // Em breve
      highlightLeader: "on",      // "off" | "on"
      confirmExit: "on",          // "off" | "on"

      // Etapa 3 — Aparência
      visualTheme: "light",       // "light" | "paper" | "green" | "dark"
      cardAnimation: "full",      // "full" | "soft" | "off"

      // Etapa 4 — Geral
      language: "pt-BR",          // Em teste
      haptics: "on",              // Em teste
      keepAwake: "off"            // "off" | "on"
    }
  };

  function resetGameState() {
    state.currentPlayerIndex = 0;
    state.players = [];
    state.gameScores = {};
    state.currentRound = 1;
    state.maxReachedRound = 1;
    state.currentGame = null;
  }

  function isExtremeScore(score) {
    return score < SCORE_LIMITS.min || score > SCORE_LIMITS.max;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
  }

  window.BlitzApp.PLAYER_COLORS = PLAYER_COLORS;
  window.BlitzApp.SCORE_LIMITS = SCORE_LIMITS;
  window.BlitzApp.state = state;
  window.BlitzApp.resetGameState = resetGameState;
  window.BlitzApp.isExtremeScore = isExtremeScore;
  window.BlitzApp.escapeHtml = escapeHtml;
})();