const cacheName='minigames-98f932a9f665',assets=["manifest.json","icon192.png","icon512.png","icon.svg","index.html","grid-pulse/index.html","dual-signal-sequence/index.html","geo-flip-pairs/index.html","pathfinder-recall/index.html","spot-the-shift/index.html","orbit-tracker/index.html","echo-match/index.html","brick-fit/index.html","circuit-recall/index.html","key-vault/index.html"];
const base=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(assets.map(path=>new Request(new URL(path,base),{cache:'reload'})));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('minigames-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>event.waitUntil((async()=>{
 if(event.data!=='status')return;
 const cache=await caches.open(cacheName);
 const ready=(await Promise.all(assets.map(p=>cache.match(new URL(p,base))))).every(Boolean);
 event.ports[0].postMessage(ready);
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(base))return;
 const url=new URL(event.request.url);
 url.search='';if(url.pathname.endsWith('/'))url.pathname+='index.html';
 if(!assets.includes(url.href.slice(base.length)))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  return (await cache.match(url))||fetch(event.request);
 })());
});
