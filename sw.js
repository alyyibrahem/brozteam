const C='kashier-v26';
const ASSETS=['/','/index.html','/dashboard/','/dashboard/index.html','/desk/','/desk/index.html','/logo.png','/manifest.webmanifest','/icon-192.png','/icon-512.png','/icon-mask.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin) return;
  if(req.mode==='navigate'){
    const key=url.pathname==='/'?'/index.html':url.pathname;
    e.respondWith(
      fetch(req).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(key,cp));return r;})
        .catch(()=>caches.match(key).then(h=>h||caches.match('/index.html')).then(h=>h||caches.match('/')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit=>hit||fetch(req).then(r=>{
      if(r&&r.status===200){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp));}
      return r;
    }).catch(()=>hit))
  );
});
