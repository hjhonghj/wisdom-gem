// 화면 파일만 기기에 보관합니다. 아이들 기록은 여기에 저장하지 않습니다.
const VERSION='board-a16cc0a7d7',DICTIONARY='board-dictionary-1';
const FILES=['./','index.html','config.js','manifest.json','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('board-')&&k!==VERSION&&k!==DICTIONARY).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;
 if(url.pathname.endsWith('/dictionary.txt')){
  e.respondWith(caches.open(DICTIONARY).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const res=await fetch(e.request);if(res.ok)await c.put(e.request,res.clone());return res}));return;
 }
 const key=e.request.mode==='navigate'?'./':e.request;
 e.respondWith((async()=>{
  const cache=await caches.open(VERSION),saved=await cache.match(key,{ignoreSearch:true});
  const fresh=fetch(e.request,{cache:'no-cache'}).then(res=>{if(res.ok)e.waitUntil(cache.put(key,res.clone()));return res});
  if(!saved)return fresh;
  const slow=new Promise(ok=>setTimeout(()=>ok(saved),2500));
  return Promise.race([fresh.catch(()=>saved),slow]);
 })());
});
