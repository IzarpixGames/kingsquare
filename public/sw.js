// Prima la rete, poi la copia salvata: con internet si apre sempre l'ultima versione, senza internet si gioca lo stesso.
const C='kingsquare',FILES=['./','manifest.webmanifest','icons/180.png','icons/192.png','icons/512.png','img/light.jpg','img/dark.jpg','img/hero.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
  const page=e.request.mode==='navigate',key=page?'./':u.origin+u.pathname;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    const net=fetch(page?'./?t='+Date.now():e.request,{cache:'no-store'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(!old)return net;
    const slow=new Promise(k=>setTimeout(()=>k(old),4000));
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),slow]);
  })());
});
