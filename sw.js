const V="qa-v11",FILES=["./","index.html","play.html","teacher.html","style.css","skin.css","tdash.css","art/dash/hero.webp","art/dash/library.webp","skin.js","art/falcon-hello.webp","art/hero.webp","art/title-plaque.webp","art/scene.svg","qlib.js","qparse.js","manifest.json","icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES).catch(()=>{})).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// الشبكة أولاً (حتى تصل التحديثات فوراً)، والنسخة المخزّنة عند ضعف الاتصال. لا نخزّن Firebase.
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))});