// 인터넷이 없어도 열리게 화면 파일을 저장해 둔다. 도장 기록은 여기서 다루지 않는다.
const CACHE='stampboard-1';
const FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const FONTS=['https://fonts.googleapis.com','https://fonts.gstatic.com'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('stampboard-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const keep=async(key,res)=>{if(res.ok)await(await caches.open(CACHE)).put(key,res.clone());return res};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(r.mode==='navigate'){
    // 새 버전을 먼저 찾고, 3초 안에 안 오면 저장해 둔 화면을 연다
    const net=fetch(r).then(res=>keep('./',res));
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(async()=>await caches.match('./')||net));
  }else if(u.origin===location.origin||FONTS.includes(u.origin)){
    e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>keep(r,res))));
  }
});
