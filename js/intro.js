(() => {
  "use strict";

  window.BlitzApp = window.BlitzApp || {};

  /* =========================================================
     1. CONFIGURAÇÕES (TROCA FÁCIL DE LOGO, CARTAS E ANIMAÇÃO)
     ========================================================= */
  const LOGO_IMAGE_URL = "/assets/logo.svg"; // Se estiver vazio, usa SVG interno

  // Presets de animação 2D conforme a configuração "Animação das Cartas"
  const ANIMATION_PRESETS = {
    full: {
      travelX: 250,
      travelY: 90,
      spinDegrees: 78,
      endScale: 0.74,
      fadeStart: 0.24,
      fadeEnd: 0.94,
      centerLiftY: 36,
      centerScaleDrop: 0.08
    },
    soft: {
      travelX: 110,
      travelY: 36,
      spinDegrees: 22,
      endScale: 0.9,
      fadeStart: 0.14,
      fadeEnd: 0.84,
      centerLiftY: 18,
      centerScaleDrop: 0.04
    }
  };

  const SUIT_COLORS = {
    green:  { bg: "#2f8f46", accent: "#226f35" },
    blue:   { bg: "#1f7cc4", accent: "#165c94" },
    red:    { bg: "#dc4a38", accent: "#b03425" },
    yellow: { bg: "#f2cc39", accent: "#cfa819" }
  };

  // Para usar imagens próprias depois, basta preencher imageUrl em cada carta
  const CARDS_CONFIG = [
    // --- LADO ESQUERDO ---
    { side: "left",  type: "face", color: "green",  number: "10", x: 18, y: 27, mX: 9,  mY: 15, rot: -14, z: 3, imageUrl: "" },
    { side: "left",  type: "face", color: "yellow", number: "8",  x: 26, y: 23, mX: 22, mY: 11, rot: 11,  z: 2, imageUrl: "" },
    { side: "left",  type: "face", color: "blue",   number: "6",  x: 13, y: 49, mX: 2,  mY: 27, rot: -17, z: 2, imageUrl: "" },
    { side: "left",  type: "face", color: "red",    number: "2",  x: 20, y: 55, mX: 16, mY: 85, rot: 12,  z: 4, imageUrl: "" },
    { side: "left",  type: "back", color: "blue",   symbol: "carriage", x: 24, y: 74, mX: 24, mY: 90, rot: 15, z: 1, imageUrl: "" },
    { side: "left",  type: "face", color: "green",  number: "4",  x: 17, y: 79, mX: 4,  mY: 74, rot: -16, z: 3, imageUrl: "" },
    { side: "left",  type: "face", color: "yellow", number: "1",  x: 26, y: 83, mX: 12, mY: 82, rot: 13,  z: 5, imageUrl: "" },

    // --- LADO DIREITO ---
    { side: "right", type: "face", color: "red",    number: "1",  x: 74, y: 25, mX: 78, mY: 12, rot: -12, z: 4, imageUrl: "" },
    { side: "right", type: "face", color: "blue",   number: "10", x: 81, y: 29, mX: 91, mY: 17, rot: 14,  z: 3, imageUrl: "" },
    { side: "right", type: "back", color: "green",  symbol: "pump",     x: 85, y: 37, mX: 98, mY: 28, rot: 21, z: 1, imageUrl: "" },
    { side: "right", type: "face", color: "yellow", number: "9",  x: 79, y: 52, mX: 95, mY: 73, rot: -10, z: 4, imageUrl: "" },
    { side: "right", type: "face", color: "green",  number: "3",  x: 86, y: 57, mX: 84, mY: 85, rot: 15,  z: 2, imageUrl: "" },
    { side: "right", type: "back", color: "red",    symbol: "bucket",   x: 76, y: 70, mX: 75, mY: 90, rot: -14, z: 1, imageUrl: "" },
    { side: "right", type: "face", color: "blue",   number: "5",  x: 73, y: 81, mX: 88, mY: 82, rot: -15, z: 5, imageUrl: "" },
    { side: "right", type: "back", color: "yellow", symbol: "plow",     x: 82, y: 78, mX: 97, mY: 80, rot: 16, z: 3, imageUrl: "" }
  ];

  const els = {
    header: document.getElementById("app-header"),
    headerLogo: document.getElementById("header-logo"),
    introLogo: document.getElementById("intro-logo"),
    stage: document.getElementById("intro-stage"),
    center: document.getElementById("intro-center"),
    scrollHint: document.getElementById("intro-scroll-hint"),
    cardsLayer: document.getElementById("intro-cards-layer"),
    spacer: document.getElementById("intro-spacer"),
    appContainer: document.getElementById("app-container")
  };

  /* =========================================================
     2. SVGs DA LOGO E DAS CARTAS ESTILO DUTCH BLITZ
     ========================================================= */
  function createLogoSVG() {
    return `
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="18" y="14" width="60" height="82" rx="10" transform="rotate(-10 18 14)" fill="#2f8f46" stroke="#1b222c" stroke-width="4"/>
        <rect x="40" y="16" width="60" height="82" rx="10" transform="rotate(9 40 16)" fill="#1f7cc4" stroke="#1b222c" stroke-width="4"/>
        <rect x="30" y="18" width="60" height="84" rx="10" fill="#dc4a38" stroke="#1b222c" stroke-width="4"/>
        <circle cx="60" cy="60" r="22" fill="#ffffff" stroke="#1b222c" stroke-width="3.5"/>
        <path d="M64 40L49 62H60L55 80L72 57H61L64 40Z" fill="#f2cc39" stroke="#1b222c" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>
    `;
  }

  // Frente estilo Dutch Blitz: cor vibrante, medalhão circular com roseta de corações e números nos polos
  function createDutchBlitzFrontSVG(card) {
    const palette = SUIT_COLORS[card.color] || SUIT_COLORS.green;
    const strokeDark = "#181c22";

    return `
      <svg class="db-card__svg" viewBox="0 0 120 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="120" height="170" fill="${palette.bg}" />

        <!-- Ornamentos sutis nos 4 cantos (inspirados nas silhuetas folclóricas) -->
        <g fill="${strokeDark}" opacity="0.9">
          <circle cx="17" cy="20" r="3.5"/>
          <path d="M12 31 L17 24 L22 31 L19 31 L19 37 L15 37 L15 31 Z"/>
          <circle cx="103" cy="20" r="3.5"/>
          <path d="M98 31 L103 24 L108 31 L105 31 L105 37 L101 37 L101 31 Z"/>
          <g transform="rotate(180 60 85)">
            <circle cx="17" cy="20" r="3.5"/>
            <path d="M12 31 L17 24 L22 31 L19 31 L19 37 L15 37 L15 31 Z"/>
            <circle cx="103" cy="20" r="3.5"/>
            <path d="M98 31 L103 24 L108 31 L105 31 L105 37 L101 37 L101 31 Z"/>
          </g>
        </g>

        <!-- Número superior e inferior invertido -->
        <text x="60" y="34" text-anchor="middle" font-family="Georgia, serif" font-size="25" font-weight="700" fill="${strokeDark}">
          ${card.number}
        </text>
        <text x="60" y="34" text-anchor="middle" font-family="Georgia, serif" font-size="25" font-weight="700" fill="${strokeDark}" transform="rotate(180 60 85)">
          ${card.number}
        </text>

        <!-- Medalhão central branco com roseta folclórica -->
        <circle cx="60" cy="85" r="40" fill="#ffffff" stroke="${strokeDark}" stroke-width="3" />
        <circle cx="60" cy="85" r="35" fill="none" stroke="${strokeDark}" stroke-width="1.2" stroke-dasharray="3 2.5" opacity="0.55" />

        <!-- 4 pétalas/corações simétricos na cor da carta -->
        <g transform="translate(60 85)">
          ${[0, 90, 180, 270]
            .map(
              (deg) => `
            <g transform="rotate(${deg})">
              <path d="M0 -6 C-6 -14 -14 -21 -8 -28 C-4 -32 0 -27 0 -24 C0 -27 4 -32 8 -28 C14 -21 6 -14 0 -6 Z"
                    fill="${palette.bg}" stroke="${strokeDark}" stroke-width="1.4" />
            </g>
          `
            )
            .join("")}
          <!-- 4 hastes diagonais -->
          ${[45, 135, 225, 315]
            .map(
              (deg) => `
            <g transform="rotate(${deg})">
              <line x1="0" y1="-8" x2="0" y2="-28" stroke="${strokeDark}" stroke-width="1.5" />
              <circle cx="0" cy="-29" r="3.4" fill="#181c22" />
            </g>
          `
            )
            .join("")}
          <circle cx="0" cy="0" r="5" fill="#ffffff" stroke="${strokeDark}" stroke-width="2" />
        </g>
      </svg>
    `;
  }

  // Verso estilo Dutch Blitz: fundo claro e emblema clássico dos 4 decks
  function createDutchBlitzBackSVG(card) {
    const palette = SUIT_COLORS[card.color] || SUIT_COLORS.blue;
    const strokeDark = "#181c22";
    const isPlow = card.symbol === "plow";

    const symbols = {
      carriage: `
        <rect x="-20" y="-12" width="40" height="18" rx="4" fill="${palette.bg}" stroke="${strokeDark}" stroke-width="2.2"/>
        <circle cx="-12" cy="11" r="7" fill="#ffffff" stroke="${strokeDark}" stroke-width="2.2"/>
        <circle cx="12" cy="11" r="7" fill="#ffffff" stroke="${strokeDark}" stroke-width="2.2"/>
        <circle cx="-12" cy="11" r="2" fill="${strokeDark}"/>
        <circle cx="12" cy="11" r="2" fill="${strokeDark}"/>
      `,
      pump: `
        <rect x="-7" y="-16" width="14" height="32" rx="3" fill="${palette.bg}" stroke="${strokeDark}" stroke-width="2.2"/>
        <path d="M7 -8 H20 V-2 H7" fill="${palette.bg}" stroke="${strokeDark}" stroke-width="2.2"/>
        <path d="M-7 -6 L-20 -16" stroke="${strokeDark}" stroke-width="3" stroke-linecap="round"/>
        <rect x="-15" y="14" width="30" height="5" rx="2" fill="${strokeDark}"/>
      `,
      bucket: `
        <path d="M-15 -10 H15 L11 16 H-11 Z" fill="${palette.bg}" stroke="${strokeDark}" stroke-width="2.2"/>
        <path d="M-13 -10 C-13 -24 13 -24 13 -10" fill="none" stroke="${strokeDark}" stroke-width="2.4"/>
        <line x1="-13" y1="0" x2="13" y2="0" stroke="${strokeDark}" stroke-width="1.8"/>
      `,
      plow: `
        <path d="M-20 8 H12 L22 -4" fill="none" stroke="${strokeDark}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-8 8 L4 18 H18 L8 8 Z" fill="${palette.bg}" stroke="${strokeDark}" stroke-width="2.2"/>
        <circle cx="-14" cy="13" r="6" fill="#ffffff" stroke="${strokeDark}" stroke-width="2.2"/>
      `
    };

    const emblem = symbols[card.symbol] || symbols.carriage;

    return `
      <svg class="db-card__svg" viewBox="0 0 120 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="120" height="170" fill="#fdfbf5" />

        <!-- Medalhão central do verso -->
        <g transform="${isPlow ? "translate(60 73) scale(1.3)" : "translate(60 85) scale(1.3)"}">
          ${emblem}
        </g>

        <text x="60" y="38" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="11" font-weight="800" letter-spacing="1.5" fill="${strokeDark}">
          BLITZ
        </text>
        <text x="60" y="38" text-anchor="middle" font-family="Baloo 2, sans-serif" font-size="11" font-weight="800" letter-spacing="1.5" fill="${strokeDark}" transform="rotate(180 60 85)">
          BLITZ
        </text>
      </svg>
    `;
  }

  function createCardMarkup(card) {
    if (card.imageUrl) {
      return `<img class="db-card__img" src="${card.imageUrl}" alt="Carta Blitz" draggable="false" />`;
    }
    return card.type === "back"
      ? createDutchBlitzBackSVG(card)
      : createDutchBlitzFrontSVG(card);
  }

  function renderLogos() {
    const markup = LOGO_IMAGE_URL
      ? `<img src="${LOGO_IMAGE_URL}" alt="Logo Blitz! Score" />`
      : createLogoSVG();

    if (els.introLogo) els.introLogo.innerHTML = markup;
    if (els.headerLogo) els.headerLogo.innerHTML = markup;
  }

  let cardNodes = [];
  let ticking = false;

  function buildCards() {
    if (!els.cardsLayer) return;
    els.cardsLayer.innerHTML = "";
    cardNodes = CARDS_CONFIG.map((config) => {
      const el = document.createElement("div");
      el.className = "db-card";
      el.style.zIndex = String(config.z);
      el.innerHTML = createCardMarkup(config);
      els.cardsLayer.appendChild(el);
      return { el, config };
    });
  }

  /* =========================================================
     3. MODO DE ANIMAÇÃO (COMPLETA / SUAVE / DESLIGADA)
     ========================================================= */
  function getAnimationMode() {
    const state = window.BlitzApp.state;
    return (state && state.settings && state.settings.cardAnimation) || "full";
  }

  function applyAnimationMode() {
    const mode = getAnimationMode();
    document.body.setAttribute("data-card-anim", mode);

    if (mode === "off") {
      if (els.header) {
        els.header.style.opacity = "1";
        els.header.style.transform = "translateY(0)";
        els.header.style.pointerEvents = "auto";
        els.header.setAttribute("aria-hidden", "false");
      }
      if (els.appContainer) {
        els.appContainer.style.opacity = "1";
        els.appContainer.style.transform = "none";
      }
      return;
    }

    applyBasePositions();
    updateScrollAnimation();
  }

  /* =========================================================
     4. POSICIONAMENTO RESPONSIVO E ANIMAÇÃO 2D NO SCROLL
     ========================================================= */
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  function rangeProgress(progress, start, end) {
    if (end <= start) return progress >= end ? 1 : 0;
    return clamp((progress - start) / (end - start), 0, 1);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function applyBasePositions() {
    const isMobile = window.innerWidth <= 767;
    const isTablet = window.innerWidth > 767 && window.innerWidth <= 1024;

    cardNodes.forEach(({ el, config }) => {
      let posX = isMobile ? config.mX : config.x;
      const posY = isMobile ? config.mY : config.y;

      if (isTablet) {
        posX = config.side === "left" ? posX - 5 : posX + 5;
      }

      el.style.left = `${posX}%`;
      el.style.top = `${posY}%`;
    });
  }

  function updateScrollAnimation() {
    ticking = false;

    // Se a animação estiver desligada ou em outra tela (setup, jogo, histórico, resultados), não anima a intro
    const mode = getAnimationMode();
    if (mode === "off" || document.body.classList.contains("is-subpage")) {
      return;
    }

    if (!els.stage || !els.spacer) return;

    const preset = ANIMATION_PRESETS[mode] || ANIMATION_PRESETS.full;
    const distance = Math.max(els.spacer.offsetHeight, 1);
    const p = clamp(window.scrollY / distance, 0, 1);
    const isMobile = window.innerWidth <= 767;
    const travelFactor = isMobile ? 0.65 : 1;

    // 1) Aviso de rolagem some primeiro
    if (els.scrollHint) {
      const hintFade = rangeProgress(p, 0, 0.22);
      els.scrollHint.style.opacity = String(1 - hintFade);
      els.scrollHint.style.transform = `translate(-50%, ${(hintFade * 16).toFixed(1)}px)`;
    }

    // 2) Cartas giram e saem em 2D (Completa ou Suave)
    const cardMotion = easeOutCubic(rangeProgress(p, 0.04, 0.96));
    const cardFade = rangeProgress(p, preset.fadeStart, preset.fadeEnd);

    cardNodes.forEach(({ el, config }) => {
      const dirX = config.side === "left" ? -1 : 1;
      const baseY = isMobile ? config.mY : config.y;
      const dirY = (baseY - 50) / 50;

      const moveX = dirX * cardMotion * preset.travelX * travelFactor;
      const moveY = dirY * cardMotion * preset.travelY * travelFactor;
      const rot = config.rot + dirX * cardMotion * preset.spinDegrees;
      const scale = 1 - cardMotion * (1 - preset.endScale);

      el.style.transform = `translate3d(${moveX.toFixed(1)}px, ${moveY.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = String(1 - cardFade);
    });

    // 3) Logo, título e subtítulo centrais desaparecem suavemente
    if (els.center) {
      const centerP = easeOutCubic(rangeProgress(p, 0.12, 0.72));
      els.center.style.opacity = String(1 - centerP);
      els.center.style.transform = `translate3d(0, ${(-centerP * preset.centerLiftY).toFixed(1)}px, 0) scale(${(1 - centerP * preset.centerScaleDrop).toFixed(3)})`;
    }

    // 4) Palco da introdução sai de cena no final da rolagem
    const stageFade = rangeProgress(p, 0.62, 1);
    els.stage.style.opacity = String(1 - stageFade);
    els.stage.style.visibility = stageFade >= 1 ? "hidden" : "visible";

    // 5) Header surge suavemente
    if (els.header) {
      const headerP = easeOutCubic(rangeProgress(p, 0.58, 0.96));
      els.header.style.opacity = String(headerP);
      els.header.style.transform = `translateY(${(-18 * (1 - headerP)).toFixed(1)}px)`;
      const interactive = headerP > 0.5;
      els.header.style.pointerEvents = interactive ? "auto" : "none";
      els.header.setAttribute("aria-hidden", String(!interactive));
    }

    // 6) Bloco principal (Novo Jogo / Histórico) surge suavemente
    if (els.appContainer) {
      const mainP = easeOutCubic(rangeProgress(p, 0.55, 1));
      els.appContainer.style.opacity = String(mainP);
      els.appContainer.style.transform = `translateY(${(28 * (1 - mainP)).toFixed(1)}px)`;
    }
  }

  function requestUpdate() {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollAnimation);
      ticking = true;
    }
  }

  function init() {
    renderLogos();
    buildCards();
    applyAnimationMode();

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", () => {
      if (getAnimationMode() !== "off") {
        applyBasePositions();
        requestUpdate();
      }
    });
  }

  window.BlitzApp.intro = {
    init,
    applyAnimationMode,
    refresh: () => {
      applyAnimationMode();
    }
  };
})();