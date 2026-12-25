// Service worker mínimo: Chrome lo usa para considerar que la web se puede instalar como app.
// No guarda nada en caché; solo deja pasar las peticiones de páginas a la red.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
    if (event.request.mode === "navigate") {
        event.respondWith(fetch(event.request));
    }
});
