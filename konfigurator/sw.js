const CACHE='kuhn-v20261208f';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==location.origin)return;
  const isPage=r.mode==='navigate'||r.destination==='document'||/\.(html|json|webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/');
  if(isPage){ // Seiten immer zuerst frisch aus dem Netz, Cache nur ohne Netz
    e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res;}).catch(()=>caches.match(r).then(m=>m||caches.match(u.pathname.endsWith('/')?u.pathname:'./'))));
  }else{ // Bilder/PDF: Cache zuerst, im Hintergrund aktualisieren
    e.respondWith(caches.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));}return res;}).catch(()=>m);return m||f;}));
  }
});
