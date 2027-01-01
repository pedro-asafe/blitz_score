(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  /* =========================================================
     1. ÍCONES E SCHEMA DAS CONFIGURAÇÕES
     Ordem: Entrada de Pontuação -> Partida -> Aparência -> Geral
     ========================================================= */
  const SECTION_ICONS = {
    input: `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="3"></rect>
        <line x1="8" y1="9" x2="8.01" y2="9"></line>
        <line x1="12" y1="9" x2="12.01" y2="9"></line>
        <line x1="16" y1="9" x2="16.01" y2="9"></line>
        <line x1="8" y1="13" x2="8.01" y2="13"></line>
        <line x1="12" y1="13" x2="12.01" y2="13"></line>
        <line x1="16" y1="13" x2="16.01" y2="13"></line>
        <line x1="9" y1="17" x2="15" y2="17"></line>
      </svg>
    `,
    match: `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
        <path d="M4 22h16"></path>
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
        <path d="M14 14.66V17c0 .55-.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>
      </svg>
    `,
    appearance: `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"></circle>
        <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"></circle>
        <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"></circle>
        <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"></circle>
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.96-4.49-9-10-9z"></path>
      </svg>
    `,
    general: `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="2" y1="12" x2="22" y2="12"></line>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
      </svg>
    `
  };

  const SETTINGS_SCHEMA = [
    /* ================= 1. ENTRADA DE PONTUAÇÃO ================= */
    {
      id: "sec-input",
      title: "Entrada de Pontuação",
      icon: "input",
      iconTone: "green",
      accentClass: "is-active--green",
      items: [
        {
          key: "inputMode",
          label: "Tipo de Teclado",
          type: "stepper",
          defaultValue: "virtual",
          options: [
            {
              value: "virtual",
              label: "Virtual",
              fullLabel: "Teclado Virtual",
              description: "Pop-up numérico próprio com botão negativo (−) garantido e avanço rápido para o próximo jogador."
            },
            {
              value: "numeric",
              label: "Numérico",
              fullLabel: "Teclado Numérico (±)",
              description: "Abre o teclado numérico 3×4 no celular com botão ± ao lado do campo para inverter o sinal."
            },
            {
              value: "text",
              label: "Texto",
              fullLabel: "Teclado de Texto",
              description: "Abre o teclado completo padrão do aparelho, aceitando apenas números inteiros e sinal negativo."
            }
          ]
        },
        {
          key: "autoAdvance",
          label: "Avanço Automático",
          type: "stepper",
          defaultValue: "on",
          options: [
            {
              value: "off",
              label: "Desligado",
              description: "Confirma e fecha o teclado virtual (ou sai do campo no PC) sem pular para o próximo jogador."
            },
            {
              value: "on",
              label: "Ligado",
              description: "Passa automaticamente para o próximo jogador ao confirmar no teclado virtual ou pressionar Enter."
            }
          ]
        },
        {
          key: "extremeWarning",
          label: "Aviso de Pontos Extremos",
          type: "stepper",
          defaultValue: "warn",
          options: [
            {
              value: "off",
              label: "Desligado",
              description: "Aceita qualquer valor numérico sem exibir alertas de conferência."
            },
            {
              value: "warn",
              label: "Ligado",
              description: "Mostra um aviso visual quando o valor ficar abaixo de -20 ou acima de 40, mas permite confirmar."
            },
            {
              value: "block",
              label: "Bloquear",
              description: "Impede confirmar pontuações fora do limite padrão do Dutch Blitz (-20 a 40)."
            }
          ]
        }
      ]
    },

    /* ================= 2. PARTIDA ================= */
    {
      id: "sec-match",
      title: "Partida",
      icon: "match",
      iconTone: "red",
      accentClass: "is-active--red",
      items: [
        {
          key: "defaultRounds",
          label: "Rodadas Padrão",
          type: "stepper",
          defaultValue: "4",
          options: [
            {
              value: "3",
              label: "3 Rodadas",
              description: "Inicia novas partidas clássicas pré-configuradas para 3 rodadas."
            },
            {
              value: "4",
              label: "4 Rodadas",
              description: "Duração equilibrada padrão para a maioria das mesas com amigos."
            },
            {
              value: "5",
              label: "5 Rodadas",
              description: "Partidas mais longas com maior margem para viradas no placar."
            }
          ]
        },
        {
          key: "freeModeGoal",
          label: "Meta de Pontos (Modo Livre)",
          type: "stepper",
          defaultValue: "75",
          disabled: true,
          badge: { text: "Em breve", tone: "soon" },
          options: [
            {
              value: "off",
              label: "Desligado",
              description: "Disponível quando o Modo Livre for lançado — permitirá jogar sem meta fixa de pontos."
            },
            {
              value: "50",
              label: "50 Pontos",
              description: "Disponível quando o Modo Livre for lançado — partida rápida até 50 pontos."
            },
            {
              value: "75",
              label: "75 Pontos",
              description: "Disponível quando o Modo Livre for lançado — meta oficial do Dutch Blitz (75 pontos)."
            },
            {
              value: "100",
              label: "100 Pontos",
              description: "Disponível quando o Modo Livre for lançado — partida estendida até 100 pontos."
            }
          ]
        },
        {
          key: "calcMode",
          label: "Modo de Cálculo",
          type: "stepper",
          defaultValue: "direct",
          disabled: true,
          badge: { text: "Em breve", tone: "soon" },
          options: [
            {
              value: "direct",
              label: "Saldo Direto",
              description: "Em desenvolvimento para versões futuras — hoje utiliza apenas saldo direto da rodada."
            },
            {
              value: "piles",
              label: "Por Pilhas",
              description: "Permitirá informar cartas jogadas (+1) e cartas na pilha Blitz (−2)."
            }
          ]
        },
        {
          key: "highlightLeader",
          label: "Destaque do Líder",
          type: "stepper",
          defaultValue: "on",
          options: [
            {
              value: "off",
              label: "Desligado",
              description: "Mantém todos os jogadores com o mesmo visual durante as rodadas."
            },
            {
              value: "on",
              label: "Ligado",
              description: "Destaca quem está em 1º lugar no placar acumulado durante a partida."
            }
          ]
        },
        {
          key: "confirmExit",
          label: "Confirmar Saída da Partida",
          type: "stepper",
          defaultValue: "on",
          options: [
            {
              value: "off",
              label: "Desligado",
              description: "Volta imediatamente para o início ao clicar em sair durante uma partida."
            },
            {
              value: "on",
              label: "Ligado",
              description: "Pede confirmação antes de sair de uma partida em andamento para evitar toques acidentais."
            }
          ]
        }
      ]
    },

    /* ================= 3. APARÊNCIA ================= */
    {
      id: "sec-appearance",
      title: "Aparência",
      icon: "appearance",
      iconTone: "blue",
      accentClass: "",
      items: [
        {
          key: "visualTheme",
          label: "Tema Visual",
          type: "stepper",
          defaultValue: "light",
          options: [
            {
              value: "light",
              label: "Claro",
              description: "Fundo branco limpo com contraste equilibrado e destaque nas cores do baralho."
            },
            {
              value: "paper",
              label: "Papel Suave",
              description: "Tom creme suave para reduzir o brilho em partidas longas."
            },
            {
              value: "green",
              label: "Verde Mesa",
              description: "Visual inspirado em mesa de cartas de feltro verde com painéis de fácil leitura."
            },
            {
              value: "dark",
              label: "Escuro",
              description: "Fundo grafite escuro confortável para ambientes com pouca luz."
            }
          ]
        },
        {
          key: "cardAnimation",
          label: "Animação das Cartas",
          type: "stepper",
          defaultValue: "full",
          options: [
            {
              value: "full",
              label: "Completa",
              description: "Exibe todas as cartas girando suavemente em 2D durante a rolagem da tela inicial."
            },
            {
              value: "soft",
              label: "Suave",
              description: "Reduz a distância e o giro das cartas para uma transição mais curta e leve."
            },
            {
              value: "off",
              label: "Desligada",
              description: "Oculta a tela de introdução e abre direto nos botões principais."
            }
          ]
        }
      ]
    },

    /* ================= 4. GERAL ================= */
    {
      id: "sec-general",
      title: "Geral",
      icon: "general",
      iconTone: "yellow",
      accentClass: "is-active--yellow",
      items: [
        {
          key: "keepAwake",
          label: "Manter Tela Ligada",
          type: "stepper",
          defaultValue: "off",
          options: [
            {
              value: "off",
              label: "Desligado",
              description: "Segue o tempo normal de bloqueio automático do celular ou tablet."
            },
            {
              value: "on",
              label: "Ligado",
              description: "Evita que a tela apague sozinha enquanto a partida estiver aberta na mesa."
            }
          ]
        },
        {
          key: "language",
          label: "Idioma",
          type: "select",
          defaultValue: "pt-BR",
          disabled: true,
          badge: { text: "Em teste", tone: "test" },
          getDescription: (opt) =>
            `Em fase de testes — tradução completa da interface será ativada em breve. Atual: ${opt.label}.`,
          options: [
            { value: "pt-BR", label: "Português (Brasil)" },
            { value: "pt-PT", label: "Português (Portugal)" },
            { value: "en-US", label: "English (US)" },
            { value: "en-GB", label: "English (UK)" },
            { value: "es-419", label: "Español (América Latina)" },
            { value: "es-ES", label: "Español (España)" },
            { value: "fr-FR", label: "Français" },
            { value: "de-DE", label: "Deutsch" },
            { value: "it-IT", label: "Italiano" },
            { value: "nl-NL", label: "Nederlands" },
            { value: "ja-JP", label: "日本語" },
            { value: "ko-KR", label: "한국어" }
          ]
        },
        {
          key: "haptics",
          label: "Vibração ao Tocar",
          type: "stepper",
          defaultValue: "on",
          badge: { text: "Em teste", tone: "test" },
          options: [
            {
              value: "off",
              label: "Desligado",
              description: "Desativa o retorno tátil por vibração no celular."
            },
            {
              value: "on",
              label: "Ligado",
              description: "Emite uma vibração leve ao tocar nas teclas do teclado virtual (quando suportado pelo aparelho)."
            }
          ]
        }
      ]
    }
  ];

  /* =========================================================
     2. REFERÊNCIAS E ESTADO AUXILIAR
     ========================================================= */
  const itemMetaByKey = new Map();
  let returnScreenId = "home-screen";
  let toastTimer = null;

  const els = {
    root: document.getElementById("settings-root"),
    btnHeaderSave: document.getElementById("header-settings-save"),
    btnRestore: document.getElementById("btn-settings-restore"),
    btnBack: document.getElementById("btn-settings-back"),
    homeModePill: document.getElementById("home-mode-pill"),
    toast: document.getElementById("app-toast")
  };

  function showToast(message, options = {}) {
    if (!els.toast) return;

    const { actionLabel = "", onAction = null, duration = null } =
      typeof options === "object" && options !== null ? options : {};

    els.toast.innerHTML = "";
    const textSpan = document.createElement("span");
    textSpan.textContent = message;
    els.toast.appendChild(textSpan);

    if (actionLabel && typeof onAction === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "app-toast__action";
      btn.textContent = actionLabel;
      btn.addEventListener("click", () => {
        clearTimeout(toastTimer);
        els.toast.classList.remove("is-visible", "has-action");
        onAction();
      });
      els.toast.appendChild(btn);
      els.toast.classList.add("has-action");
    } else {
      els.toast.classList.remove("has-action");
    }

    els.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    const ms = duration || (actionLabel ? 4500 : 2000);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-visible", "has-action");
    }, ms);
  }

  function getOptionDescription(item, option) {
    if (!option) return "";
    return typeof item.getDescription === "function"
      ? item.getDescription(option)
      : option.description || "";
  }

  function get(key) {
    return window.BlitzApp.state.settings[key];
  }

  function getInputModeMeta() {
    const meta = itemMetaByKey.get("inputMode");
    const val = get("inputMode");
    if (!meta) return { label: "Virtual", fullLabel: "Teclado Virtual" };
    return meta.item.options.find((o) => o.value === val) || meta.item.options[0];
  }

  function updateHomeModePill() {
    if (!els.homeModePill) return;
    const mode = getInputModeMeta();
    els.homeModePill.innerHTML = `Teclado: <strong>${mode.label}</strong>`;
  }

  function applyAppearance() {
    const { settings } = window.BlitzApp.state;
    const theme = settings.visualTheme || "light";

    if (theme === "light") {
      document.body.removeAttribute("data-theme");
    } else {
      document.body.setAttribute("data-theme", theme);
    }

    if (window.BlitzApp.intro && window.BlitzApp.intro.applyAnimationMode) {
      window.BlitzApp.intro.applyAnimationMode();
    }

    const THEME_BAR_COLORS = {
      light: "#ffffff",
      paper: "#faf5ea",
      green: "#0d311e",
      dark: "#121822"
    };

    const metaTheme = document.getElementById("meta-theme-color");
    if (metaTheme) {
      metaTheme.setAttribute("content", THEME_BAR_COLORS[theme] || "#ffffff");
    }
  }

  function persistSettings() {
    const storage = window.BlitzApp.storage;
    if (!storage || !storage.saveSettings) return;
    storage.saveSettings(window.BlitzApp.state.settings);
  }

  function loadPersistedSettings() {
    const storage = window.BlitzApp.storage;
    if (!storage || !storage.loadSettings) return;

    const saved = storage.loadSettings();
    if (!saved) return;

    const { settings } = window.BlitzApp.state;
    let needsCleanup = false;

    SETTINGS_SCHEMA.forEach((section) => {
      section.items.forEach((item) => {
        if (item.disabled) return;

        const candidate = saved[item.key];
        if (candidate === undefined) return;

        const isValidOption = item.options.some((opt) => opt.value === candidate);
        if (isValidOption) {
          settings[item.key] = candidate;
        } else {
          // Valor antigo ou inválido (ex.: "number" removido) -> ignora e limpa depois
          needsCleanup = true;
        }
      });
    });

    if (needsCleanup) {
      persistSettings();
    }
  }


  /* =========================================================
     3. RENDERIZAÇÃO E INTERAÇÃO
     ========================================================= */
  function renderBadge(badge) {
    if (!badge) return "";
    const toneCls = badge.tone === "test" ? "setting-badge--test" : "setting-badge--soon";
    return `<span class="setting-badge ${toneCls}">${badge.text}</span>`;
  }

  function render() {
    if (!els.root) return;
    const { settings } = window.BlitzApp.state;

    els.root.innerHTML = SETTINGS_SCHEMA.map((section) => {
      const itemsMarkup = section.items
        .map((item) => {
          const currentValue = settings[item.key];
          const activeIndex = Math.max(
            0,
            item.options.findIndex((opt) => opt.value === currentValue)
          );
          const activeOption = item.options[activeIndex];
          const desc = getOptionDescription(item, activeOption);
          const disabledCls = item.disabled ? "is-disabled" : "";
          const badgeHtml = renderBadge(item.badge);

          if (item.type === "select") {
            const optsHtml = item.options
              .map(
                (opt) =>
                  `<option value="${opt.value}" ${opt.value === currentValue ? "selected" : ""}>${opt.label}</option>`
              )
              .join("");

            return `
              <div class="setting-item ${disabledCls}">
                <div class="setting-row">
                  <div class="setting-label-wrap">
                    <div class="setting-label-row">
                      <label class="setting-label" for="setting-select-${item.key}">${item.label}</label>
                      ${badgeHtml}
                    </div>
                  </div>
                  <div class="setting-select-wrap">
                    <select
                      id="setting-select-${item.key}"
                      class="setting-select"
                      data-select-key="${item.key}"
                      ${item.disabled ? "disabled" : ""}
                    >${optsHtml}</select>
                    <span class="setting-select-chevron" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </span>
                  </div>
                </div>
                <p class="setting-desc" data-desc-key="${item.key}">${desc}</p>
              </div>
            `;
          }

          const barsHtml = item.options
            .map((opt, idx) => {
              const cls = idx === activeIndex ? `is-active ${section.accentClass}` : "";
              return `
                <button
                  type="button"
                  class="stepper__bar ${cls}"
                  data-bar-key="${item.key}"
                  data-bar-index="${idx}"
                  aria-label="Selecionar ${opt.label} em ${item.label}"
                  tabindex="-1"
                  ${item.disabled ? "disabled" : ""}
                ></button>
              `;
            })
            .join("");

          return `
            <div class="setting-item ${disabledCls}">
              <div class="setting-row">
                <div class="setting-label-wrap">
                  <div class="setting-label-row">
                    <span class="setting-label" id="setting-label-${item.key}">${item.label}</span>
                    ${badgeHtml}
                  </div>
                </div>
                <div
                  class="stepper"
                  data-stepper-key="${item.key}"
                  tabindex="${item.disabled ? "-1" : "0"}"
                  role="spinbutton"
                  aria-labelledby="setting-label-${item.key}"
                  aria-valuetext="${activeOption.label}"
                  aria-disabled="${item.disabled ? "true" : "false"}"
                >
                  <button
                    type="button"
                    class="stepper__btn stepper__btn--prev"
                    data-step-key="${item.key}"
                    data-step-dir="-1"
                    aria-label="Opção anterior de ${item.label}"
                    tabindex="-1"
                    ${item.disabled ? "disabled" : ""}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                  </button>

                  <div class="stepper__center">
                    <span class="stepper__value" data-value-key="${item.key}">${activeOption.label}</span>
                    <div class="stepper__bars">${barsHtml}</div>
                  </div>

                  <button
                    type="button"
                    class="stepper__btn stepper__btn--next"
                    data-step-key="${item.key}"
                    data-step-dir="1"
                    aria-label="Próxima opção de ${item.label}"
                    tabindex="-1"
                    ${item.disabled ? "disabled" : ""}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </div>
              </div>
              <p class="setting-desc" data-desc-key="${item.key}">${desc}</p>
            </div>
          `;
        })
        .join("");

      return `
        <section class="settings-section" id="${section.id}">
          <div class="settings-section__header">
            <span class="settings-section__icon settings-section__icon--${section.iconTone}">
              ${SECTION_ICONS[section.icon]}
            </span>
            <h3 class="settings-section__title">${section.title}</h3>
          </div>
          <div class="setting-list">${itemsMarkup}</div>
        </section>
      `;
    }).join("");
  }

  function updateItemUI(key) {
    const meta = itemMetaByKey.get(key);
    if (!meta || !els.root) return;

    const { item, section } = meta;
    const currentValue = window.BlitzApp.state.settings[key];
    const activeIndex = Math.max(
      0,
      item.options.findIndex((opt) => opt.value === currentValue)
    );
    const activeOption = item.options[activeIndex];
    const desc = getOptionDescription(item, activeOption);

    if (item.type === "select") {
      const sel = els.root.querySelector(`[data-select-key="${key}"]`);
      if (sel) sel.value = currentValue;
    } else {
      const valEl = els.root.querySelector(`[data-value-key="${key}"]`);
      if (valEl) valEl.textContent = activeOption.label;

      const stepperEl = els.root.querySelector(`[data-stepper-key="${key}"]`);
      if (stepperEl) stepperEl.setAttribute("aria-valuetext", activeOption.label);

      els.root.querySelectorAll(`[data-bar-key="${key}"]`).forEach((bar, idx) => {
        const match = idx === activeIndex;
        bar.classList.toggle("is-active", match);
        if (section.accentClass) {
          bar.classList.toggle(section.accentClass, match);
        }
      });
    }

    const descEl = els.root.querySelector(`[data-desc-key="${key}"]`);
    if (descEl) descEl.textContent = desc;

    if (key === "inputMode") {
      updateHomeModePill();
    }
  }

  function setValue(key, newValue, notify = true) {
    const meta = itemMetaByKey.get(key);
    if (!meta || meta.item.disabled) return;

    const opt = meta.item.options.find((o) => o.value === newValue);
    if (!opt) return;

    window.BlitzApp.state.settings[key] = newValue;
    updateItemUI(key);
    persistSettings();

    if (key === "visualTheme" || key === "cardAnimation") {
      applyAppearance();
    }

    if (key === "keepAwake") {
      const wake = window.BlitzApp.wakeLock;
      if (newValue === "on" && wake && !wake.isSupported()) {
        if (notify) {
          showToast("Manter Tela Ligada requer navegador compatível e HTTPS.");
        }
        return;
      }
      if (wake && wake.sync) {
        wake.sync();
      }
    }

    if (key === "haptics" && newValue === "on") {
      if (navigator.vibrate) {
        navigator.vibrate(14);
      } else if (notify) {
        showToast("Vibração ligada (indisponível neste aparelho/navegador).");
        return;
      }
    }

    if (notify) {
      showToast(`${meta.item.label}: ${opt.label}`);
    }
  }

  function stepValue(key, dir) {
    const meta = itemMetaByKey.get(key);
    if (!meta || meta.item.disabled) return;

    const opts = meta.item.options;
    const currentIdx = Math.max(
      0,
      opts.findIndex((o) => o.value === window.BlitzApp.state.settings[key])
    );
    const nextIdx = (currentIdx + dir + opts.length) % opts.length;
    setValue(key, opts[nextIdx].value, true);
  }

  function restoreDefaults() {
    SETTINGS_SCHEMA.forEach((section) => {
      section.items.forEach((item) => {
        window.BlitzApp.state.settings[item.key] = item.defaultValue;
        updateItemUI(item.key);
      });
    });
    updateHomeModePill();
    applyAppearance();
    persistSettings();
    if (window.BlitzApp.wakeLock && window.BlitzApp.wakeLock.sync) {
      window.BlitzApp.wakeLock.sync();
    }
    showToast("Configurações restauradas para o padrão.");
  }

  function openScreen(fromScreen = "home-screen") {
    returnScreenId = fromScreen;
    window.BlitzApp.nav.showScreen("settings-screen");
  }

  function saveAndExit() {
    persistSettings();
    updateHomeModePill();

    if (returnScreenId === "game-screen") {
      window.BlitzApp.game.renderCurrentRound();
      window.BlitzApp.nav.showScreen("game-screen");
    } else {
      window.BlitzApp.nav.showHome(true);
    }

    showToast("Configurações salvas!");
  }

  function init() {
    const { settings } = window.BlitzApp.state;

    SETTINGS_SCHEMA.forEach((section) => {
      section.items.forEach((item) => {
        itemMetaByKey.set(item.key, { item, section });
        if (settings[item.key] === undefined) {
          settings[item.key] = item.defaultValue;
        }
      });
    });

    loadPersistedSettings();

    render();
    updateHomeModePill();
    applyAppearance();

    if (els.root) {
      els.root.addEventListener("click", (e) => {
        const stepBtn = e.target.closest("[data-step-key]");
        if (stepBtn && !stepBtn.disabled) {
          stepValue(stepBtn.dataset.stepKey, parseInt(stepBtn.dataset.stepDir, 10));
          return;
        }

        const barBtn = e.target.closest("[data-bar-key]");
        if (barBtn && !barBtn.disabled) {
          const meta = itemMetaByKey.get(barBtn.dataset.barKey);
          const idx = parseInt(barBtn.dataset.barIndex, 10);
          if (meta && !meta.item.disabled && meta.item.options[idx]) {
            setValue(barBtn.dataset.barKey, meta.item.options[idx].value, true);
          }
        }
      });

      els.root.addEventListener("change", (e) => {
        const selectEl = e.target.closest("[data-select-key]");
        if (selectEl && !selectEl.disabled) {
          setValue(selectEl.dataset.selectKey, selectEl.value, true);
        }
      });

      els.root.addEventListener("keydown", (e) => {
        const stepper = e.target.closest("[data-stepper-key]");
        if (!stepper || stepper.getAttribute("aria-disabled") === "true") return;

        if (e.key === "ArrowLeft") {
          e.preventDefault();
          stepValue(stepper.dataset.stepperKey, -1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          stepValue(stepper.dataset.stepperKey, 1);
        }
      });
    }

    if (els.btnHeaderSave) {
      els.btnHeaderSave.addEventListener("click", saveAndExit);
    }
    if (els.btnRestore) {
      els.btnRestore.addEventListener("click", restoreDefaults);
    }
    if (els.btnBack) {
      els.btnBack.addEventListener("click", saveAndExit);
    }
  }

  window.BlitzApp.settings = {
    init,
    openScreen,
    saveAndExit,
    get,
    getInputModeMeta,
    restoreDefaults,
    showToast,
    applyAppearance
  };
})();
