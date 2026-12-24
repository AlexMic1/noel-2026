// Hors connexion : réseau d'abord pour la page (mises à jour immédiates), cache si pas de réseau.
const CACHE='arianegotchi-v9';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./fonts/rubik.woff2',
  ...['bleach','captain','naruto','akatsuki','hokage','zelda','mushu','onepiece'].map(k=>`./decor/${k}.webp`)];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const same=new URL(e.request.url).origin===location.origin;
  const put=r=>{if(r&&r.ok&&same){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;};
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(put).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(put).catch(()=>hit);
    return hit||net;
  }));
});
