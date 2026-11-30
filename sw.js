/* =====================================================================
   sw.js  —  SERVICE WORKER: hace que la app funcione SIN INTERNET
   ---------------------------------------------------------------------
   Un Service Worker es un script que el navegador ejecuta "en segundo
   plano" y que se mete en el medio de cada pedido de archivos.
     • install  → descarga y guarda en una "caché" todos los archivos de la app.
     • activate → borra las cachés de versiones viejas.
     • fetch    → cada vez que se pide un archivo: primero intenta internet
                  (para tener siempre lo último) y si no hay conexión usa la copia guardada.
   Esto es lo que convierte la página en una PWA (app instalable).
   ===================================================================== */

importScripts("pictos.js");     // trae la tabla AR para saber qué pictogramas guardar

// Si se cambia algo de la app, hay que subir este número para que los dispositivos actualicen la caché.
const V = "pv3-5";

// Archivos que se guardan para usar sin internet.
const ARCHIVOS = [
  "./", "index.html", "styles.css", "pictos.js", "fondo.svg", "manifest.json", "icon.svg",
  "js/datos.js", "js/utilidades.js", "js/estado.js", "js/voz.js", "js/sonidos.js", "js/dibujos.js",
  "js/pantallas.js", "js/frases.js", "js/cuidador.js", "js/ajustes.js", "js/juegos.js", "js/barrido.js", "js/main.js",
  ...new Set(Object.values(AR).map(id => "pictos/" + id + ".png"))   // todos los pictogramas (sin repetir)
];

self.addEventListener("install", e => e.waitUntil(
  caches.open(V).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())
));

self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(claves => Promise.all(claves.filter(x => x !== V).map(x => caches.delete(x))))
    .then(() => self.clients.claim())
));

self.addEventListener("fetch", e => {
  if(e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(V).then(x => x.put(e.request, copia)); return r })   // hay internet: se usa y se actualiza la copia
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))                      // sin internet: copia guardada
  );
});
