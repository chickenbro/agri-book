const CACHE='nongky-v162';
const CORE=['/offline-shell.html',...['routing','mock-store','auth-ui','pagination','covers','app','platform','i18n','knowledge','client-core','pwa','ux','iot','notifications','diagnosis','history','simulation','operations','finance','ai-live'].map(n=>'/'+n+'.js?v=0.16.2'),'/style.css?v=0.16.2','/manifest.webmanifest','/icon.svg','/farm.jpg','/icon-192.png','/icon-512.png','/icon-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nongky-v')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/workspace'||u.pathname.startsWith('/workspace/')))e.respondWith(fetch(req).catch(()=>caches.match('/offline-shell.html').then(r=>r||Response.error())));
 else if(CORE.includes(u.pathname+u.search))e.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(req);if(cached)return cached;const r=await fetch(req);if(r.ok)await c.put(req,r.clone());return r}));
});
