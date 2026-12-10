// Sintonia: tiene in memoria solo i file dell'app, cosi' si apre anche senza rete.
// Le richieste a Spotify e all'archivio della Centrale non passano mai dalla cache.
// Con la rete chiede sempre la versione nuova (niente copie vecchie del browser); senza rete usa quella salvata.
const V='sintonia-v3.0.0';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./uso.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sintonia-')&&x!==V).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const scope=new URL(self.registration.scope);
  if(!u.pathname.startsWith(scope.pathname))return;
  // Il ritorno da Spotify (?code=...) va sempre alla pagina vera, mai a una copia salvata con quei parametri.
  const chiave=u.search?new Request(scope.href):e.request;
  e.respondWith(fetch(u.href,{cache:'no-cache',credentials:'same-origin'}).then(r=>{if(r.ok&&!u.search){const c=r.clone();caches.open(V).then(x=>x.put(chiave,c));}return r;}).catch(()=>caches.match(chiave)));
});
