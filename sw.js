const CACHE='portfolio-v1';
const SHELL=['./','index.html','login.html','dashboard.html','css/theme.css','css/pages.css','js/config.js','js/api.js','js/auth.js','js/theme.js','js/navbar.js','js/pages/index.js','js/pages/login.js','js/pages/dashboard.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return; // API calls never cached
  e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res;}).catch(()=>caches.match(r)));
});
