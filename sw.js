// غيّر VERSION عند كل تحديث (يفعلها release.py تلقائيًا)
const VERSION='2.0.0';
const C='quran-shell-'+VERSION;
const SHELL=['./','./index.html','./extra.js','./extra.css','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  // لا نستخدم skipWaiting تلقائيًا: ننتظر موافقة المستخدم من رسالة التحديث
  e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'}))))));
});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('quran-shell')&&k!==C).map(k=>caches.delete(k)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin&&u.pathname.includes('/adhan/'))return; // الصوت يُدار من الصفحة
  const font=u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com';
  if(font){
    e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);c.put(e.request,r.clone());return r}));
  }else if(u.origin===location.origin){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'))));
  }
});
