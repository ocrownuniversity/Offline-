/* StockPilot service worker. Caches app files only; never touches IndexedDB records. */
const V="stockpilot-app-v1",C="https://cdnjs.cloudflare.com/ajax/libs/";
const LIBS=["firebase/10.12.0/firebase-app-compat.min.js","firebase/10.12.0/firebase-auth-compat.min.js","firebase/10.12.0/firebase-firestore-compat.min.js","react/18.3.1/umd/react.production.min.js","react-dom/18.3.1/umd/react-dom.production.min.js","htm/3.1.1/htm.umd.min.js"].map(x=>C+x);
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(["./","./index.html",...LIBS])).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("stockpilot-app-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(LIBS.includes(r.url))return e.respondWith(caches.match(r.url).then(x=>x||fetch(r)));
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(r).then(n=>{if(n.ok){const c=n.clone();caches.open(V).then(k=>k.put(r,c))}return n}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match("./index.html"):Response.error()))))});
