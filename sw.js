/* Service Worker de l'application Contrôle Matériel Secours (V6, démonstration).
   À enregistrer sous le nom « sw.js », dans le même dossier que index.html (site en HTTPS).
   Il garde une copie de l'application pour qu'elle s'ouvre aussi sans réseau. */
const CACHE_NAME = "appli-secours-v6";
const FICHIERS_APPLI = ["./", "./index.html"];

/* 1. Installation : mise en cache de l'application, puis prise de contrôle immédiate.
   Chaque fichier est ajouté séparément : si l'un manque, l'installation continue quand même. */
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(FICHIERS_APPLI.map(f => cache.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

/* Activation : suppression des anciennes copies (autres versions), puis contrôle des pages ouvertes. */
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms.filter(n => n !== CACHE_NAME).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

/* 2. Message envoyé par index.html : { type: "mettre-en-cache", url }
   On enregistre l'adresse de la page (sans le ?lot=...) dans le cache. */
self.addEventListener("message", event => {
  const data = event.data || {};
  if (data.type !== "mettre-en-cache" || typeof data.url !== "string") return;
  let url;
  try { url = new URL(data.url, self.location.href); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.add(url.origin + url.pathname)).catch(() => {})
  );
});

/* 3. Requêtes : le réseau d'abord (et mise à jour du cache),
   la copie enregistrée si le réseau est coupé (mode avion / hors-ligne).
   ignoreSearch: true permet aux liens ?lot=... de fonctionner aussi hors-ligne. */
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then(reponse => {
        if (reponse && reponse.ok) {
          const copie = reponse.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(url.origin + url.pathname, copie)).catch(() => {});
        }
        return reponse;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then(r => r || (req.mode === "navigate"
            ? caches.match("./index.html").then(r2 => r2 || caches.match("./"))
            : undefined))
          .then(r => r || Response.error())
      )
  );
});
