/* StockSolver service worker. Caches app files only; never touches IndexedDB records. */
const V="stockpilot-app-v3",C="https://cdnjs.cloudflare.com/ajax/libs/";
const LIBS=["firebase/10.12.0/firebase-app-compat.min.js","firebase/10.12.0/firebase-auth-compat.min.js","firebase/10.12.0/firebase-firestore-compat.min.js","react/18.3.1/umd/react.production.min.js","react-dom/18.3.1/umd/react-dom.production.min.js","htm/3.1.1/htm.umd.min.js"].map(x=>C+x);
const FILES=["./","./index.html",...LIBS],OPT=["./manifest.json","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png"];
/* some hosts redirect /index.html to /: a redirected copy cannot open a page, so store a clean one */
const clean=async r=>r.redirected?new Response(await r.blob(),{status:r.status,headers:r.headers}):r;
const ensure=()=>caches.open(V).then(c=>Promise.all([...FILES.map(async f=>{if(await c.match(f))return;const r=await fetch(f);if(!r.ok)throw Error(f);await c.put(f,await clean(r))}),...OPT.map(async f=>{try{if(await c.match(f))return;const r=await fetch(f);if(r.ok)await c.put(f,await clean(r))}catch(e){}})]));
self.addEventListener("install",e=>e.waitUntil(ensure().then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("stockpilot-app-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url),nav=r.mode==="navigate";
 if(LIBS.includes(r.url))return e.respondWith(caches.match(r.url).then(x=>x||fetch(r)));
 if(u.origin!==location.origin)return;
 const net=fetch(r).then(async n=>{if(n.ok){const copy=await clean(n.clone());caches.open(V).then(k=>k.put(r,copy))}return n});
 /* each time the app opens online, put back anything the phone has removed */
 if(nav)e.waitUntil(net.then(ensure).catch(()=>{}));
 e.respondWith(net.catch(async()=>await caches.match(r,{ignoreSearch:true})||(nav&&(await caches.match("./index.html")||await caches.match("./")))||Response.error()))});
