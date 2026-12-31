(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  // Chave versionada para facilitar evoluções futuras sem conflito
  const KEYS = {
    settings: "blitz_score_settings_v1"
  };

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

  window.BlitzApp.storage = {
    KEYS,
    isAvailable,
    loadSettings,
    saveSettings,
    clearSettings
  };
})();