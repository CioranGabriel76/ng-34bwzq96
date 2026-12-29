// NexusGym service worker: offline + actualizări automate
// index.html și restul fișierelor aplicației: "rețea întâi" (mereu ultima versiune când ești online), cu rezervă din cache offline.
// Imaginile de execuție: "cache întâi" (după prima vizualizare rămân disponibile offline).
const V='ng-shell-v4';
const IMG='ng-img';
const SHELL=['./','index.html','lang.js','manifest.webmanifest','icon-180.png','icon-512.png','zxing.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ng-shell')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname==='cdn.jsdelivr.net'||(u.origin===location.origin&&u.pathname.includes('/img/ex/'))){
    e.respondWith(caches.open(IMG).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>h))));
    return;
  }
  if(u.origin===location.origin&&u.pathname.includes('/ocr/')){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));
    return;
  }
  if(u.origin===location.origin){
    e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok){const cp=x.clone();caches.open(V).then(c=>c.put(r,cp))}return x}).catch(()=>caches.match(r).then(h=>h||caches.match('index.html'))));
  }
});
