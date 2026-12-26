// Bump this version every time you upload a changed file, so your phone picks up the update.
const C='todays-workout-v3';
const EXTRA=['stamina.js','watch.js']; // the app still works if you leave either of these out
const FILES=['./','index.html','app.js','plan.js','clips.js','manifest.json','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))).then(()=>Promise.all(EXTRA.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{}))))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('todays-workout')&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Saved copy first, so the gym's bad signal never matters. Anything missing is fetched once and saved.
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url),font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==location.origin&&!font)return;
 e.respondWith(caches.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:!font}).then(r=>r||fetch(e.request).then(n=>{if(n.ok||font&&n.type==='opaque'){const c=n.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request.mode==='navigate'?'index.html':e.request,c)))}return n})));
});
