const CACHE='aa-financas-v61-teste-1';
const CORE=['./','./index.html','./manifest.json','./aa-cover.png','./icon-512.png','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.8/dist/umd/supabase.min.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  const isAppShell=url.pathname.endsWith('index.html')||url.pathname.endsWith('/')||url.pathname.endsWith('sw.js');
  if(isAppShell){
    /* V61: network-first para o index.html (e o próprio sw.js) — o app sempre
       tenta baixar a versão nova primeiro e só usa o cache se estiver offline.
       Sem isso, o atalho (PWA) ficava preso na versão velha em cache. */
    event.respondWith(fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return response}).catch(()=>caches.match(event.request).then(hit=>hit||caches.match('./index.html'))));
    return;
  }
  /* Demais arquivos: cache-first com atualização em segundo plano. */
  event.respondWith(caches.match(event.request).then(hit=>hit||fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return response}).catch(()=>caches.match('./index.html'))));
});
