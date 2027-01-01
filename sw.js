const CACHE_NAME = "blitz-score-v1";

// Arquivos essenciais do aplicativo para funcionar 100% offline
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/assets/logo.svg",
  "/assets/icon-180.png",
  "/assets/icon-192.png",
  "/assets/icon-512.png",
  "/styles/base.css",
  "/styles/header.css",
  "/styles/intro.css",
  "/styles/home.css",
  "/styles/setup.css",
  "/styles/game.css",
  "/styles/history.css",
  "/styles/settings.css",
  "/styles/keypad.css",
  "/styles/themes.css",
  "/js/state.js",
  "/js/storage.js",
  "/js/navigation.js",
  "/js/intro.js",
  "/js/wakelock.js",
  "/js/settings.js",
  "/js/keypad.js",
  "/js/setup.js",
  "/js/game.js",
  "/js/history.js",
  "/js/main.js"
];

// 1. Instalação: salva o núcleo do app no cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// 2. Ativação: remove caches de versões antigas automaticamente
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

// 3. Interceptação de requisições
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Ignora métodos que não sejam GET e extensões do navegador
  if (request.method !== "GET") return;
  if (!request.url.startsWith("http")) return;

  const url = new URL(request.url);

  // Fontes do Google Fonts: Cache-First (rápido e funciona offline depois do 1º acesso)
  if (
    url.origin === "https://fonts.googleapis.com" ||
    url.origin === "https://fonts.gstatic.com"
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
      })
    );
    return;
  }

  // Arquivos do próprio site: Network-First com fallback para Cache
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => {
            if (cached) return cached;
            // Fallback para navegação offline voltar ao index.html
            if (request.mode === "navigate") {
              return caches.match("/index.html");
            }
          })
        )
    );
  }
});