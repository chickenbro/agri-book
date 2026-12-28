const CACHE='nongky-v7';
const CORE=['/','/app.js?v=0.7.0','/platform.js?v=0.7.0','/i18n.js?v=0.7.0','/knowledge.js?v=0.7.0','/admin.js?v=0.7.0','/pwa.js?v=0.7.0','/ux.js?v=0.7.0','/iot.js?v=0.7.0','/style.css?v=0.7.0','/manifest.webmanifest','/icon.svg','/farm.jpg','/icon-192.png','/icon-512.png','/icon-maskable.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nongky-v')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 // Only cache the static app shell, not future authenticated API responses.
 if(req.mode==='navigate'){
  event.respondWith(fetch(req).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put('/',copy))}return r}).catch(()=>caches.match('/').then(r=>r||Response.error())));
 }else if(CORE.includes(url.pathname+url.search)){
  event.respondWith(caches.open(CACHE).then(async cache=>{const cached=await cache.match(req);if(cached)return cached;const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response}));
 }
});
