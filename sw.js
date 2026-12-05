// Service worker: abre sem internet; a página sempre busca a versão nova primeiro.
const CACHE='caixa-v6';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),same=u.origin===location.origin;
  if(!same&&!/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.host))return;
  const page=r.mode==='navigate'||(same&&/\/(index\.html)?$/.test(u.pathname));
  e.respondWith(caches.open(CACHE).then(async c=>{
    if(page){ // rede primeiro: sempre a versão mais nova; cache só se estiver offline
      try{const res=await fetch(u.origin===location.origin?u.pathname+u.search:r.url,{cache:'no-store',credentials:'same-origin'});if(res.ok)c.put('./index.html',res.clone());return res}
      catch(_){return (await c.match('./index.html'))||(await c.match('./'))}}
    const hit=await c.match(r);
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
