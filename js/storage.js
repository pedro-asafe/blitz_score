(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  // Chaves versionadas para facilitar evoluções futuras sem conflito
  const KEYS = {
    settings: "blitz_score_settings_v1",
    history: "blitz_score_history_v1"
  };

  // 200 partidas completas ocupam ~140 KB (menos de 3% dos 5 MB do localStorage)
  const MAX_HISTORY_ITEMS = 200;

  function isAvailable() {
    try {
      const testKey = "__blitz_storage_test__";
      window.localStorage.setItem(testKey, "1");
      window.localStorage.removeItem(testKey);
      return true;
    } catch (_err) {
      return false;
    }
  }

  /* =========================================================
     CONFIGURAÇÕES
     ========================================================= */
  function loadSettings() {
    try {
      const raw = window.localStorage.getItem(KEYS.settings);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return null;
      }

      return parsed;
    } catch (_err) {
      return null;
    }
  }

  function saveSettings(settingsObj) {
    if (!settingsObj || typeof settingsObj !== "object") return false;

    try {
      window.localStorage.setItem(KEYS.settings, JSON.stringify(settingsObj));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function clearSettings() {
    try {
      window.localStorage.removeItem(KEYS.settings);
      return true;
    } catch (_err) {
      return false;
    }
  }

  /* =========================================================
     HISTÓRICO DE PARTIDAS (COM TABELA COMPLETA)
     ========================================================= */
  function isValidGameRecord(item) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    if (!Array.isArray(item.players) || item.players.length === 0) return false;
    if (!Array.isArray(item.scores) || item.scores.length !== item.players.length) return false;
    if (typeof item.rounds !== "number" || item.rounds < 1) return false;
    if (!Array.isArray(item.results) || item.results.length === 0) return false;
    return true;
  }

  function loadHistory() {
    try {
      const raw = window.localStorage.getItem(KEYS.history);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      // Filtra apenas partidas íntegras para blindar contra dados corrompidos
      const validItems = parsed.filter(isValidGameRecord).slice(0, MAX_HISTORY_ITEMS);

      if (validItems.length !== parsed.length) {
        saveHistory(validItems);
      }

      return validItems;
    } catch (_err) {
      return [];
    }
  }

  function saveHistory(historyArray) {
    if (!Array.isArray(historyArray)) return false;

    const trimmed = historyArray.filter(isValidGameRecord).slice(0, MAX_HISTORY_ITEMS);

    try {
      window.localStorage.setItem(KEYS.history, JSON.stringify(trimmed));
      return true;
    } catch (_err) {
      // Fallback caso o armazenamento do aparelho esteja quase cheio:
      // tenta preservar as 50 partidas mais recentes
      try {
        window.localStorage.setItem(KEYS.history, JSON.stringify(trimmed.slice(0, 50)));
        return true;
      } catch (_retryErr) {
        return false;
      }
    }
  }

  function clearHistory() {
    try {
      window.localStorage.removeItem(KEYS.history);
      return true;
    } catch (_err) {
      return false;
    }
  }

  window.BlitzApp.storage = {
    KEYS,
    MAX_HISTORY_ITEMS,
    isAvailable,
    loadSettings,
    saveSettings,
    clearSettings,
    loadHistory,
    saveHistory,
    clearHistory
  };
})();