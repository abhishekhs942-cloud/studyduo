const C='studyduo-v2',P='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const A=['./','./index.html','./features.js','./sync.js','./manifest.json','./icon-192.png','./icon-512.png',P+'pdf.min.js',P+'pdf.worker.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A))));
self.addEventListener('message',e=>e.data==='skip'&&self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('studyduo-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin&&!r.url.startsWith(P))return;e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)))});
