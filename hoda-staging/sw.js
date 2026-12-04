const HOST=self.location.hostname;
const NEW_URL="https://hoda-baytuna.pages.dev/";
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
try{firebase.initializeApp({apiKey:"AIzaSyAmdXhBAXsVJHf4wV2UYXRQNcU5R4AC8FE",authDomain:"hoda-baytuna.firebaseapp.com",projectId:"hoda-baytuna",storageBucket:"hoda-baytuna.firebasestorage.app",messagingSenderId:"332147594290",appId:"1:332147594290:web:0621fe69e28c7529d8182b"});
firebase.messaging().onBackgroundMessage(p=>{const n=(p&&p.notification)||{};self.registration.showNotification(n.title||"بيتنا",{body:n.body||"",icon:"icon-192.png",dir:"rtl",lang:"ar",data:{url:NEW_URL}})})}catch(e){}
const AC="aud-v1";
async function audioResp(req){const url=req.url;const cache=await caches.open(AC);let r=await cache.match(url);
if(!r){try{const f=await fetch(url,{mode:"cors",credentials:"omit"});if(f.status!==200)return fetch(req);try{await cache.put(url,f.clone())}catch(x){return f}r=await cache.match(url);if(!r)return f}catch(x){return fetch(req)}}
const rh=req.headers.get("range");if(!rh)return r;const m=/bytes=(\d*)-(\d*)/.exec(rh);if(!m)return r;const b=await r.blob();let s=m[1]?+m[1]:0,e=m[2]?+m[2]:b.size-1;if(!m[1]&&m[2]){s=Math.max(0,b.size-(+m[2]));e=b.size-1}e=Math.min(e,b.size-1);if(s>e)return new Response("",{status:416,headers:{"Content-Range":"bytes */"+b.size}});
return new Response(b.slice(s,e+1),{status:206,headers:{"Content-Type":r.headers.get("content-type")||"audio/mpeg","Content-Range":"bytes "+s+"-"+e+"/"+b.size,"Content-Length":String(e-s+1),"Accept-Ranges":"bytes"}})}
const C="hoda-v25";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(["./","index.html","manifest.webmanifest","evidence.html","adhkar.js","1-icon-192.png","2-icon-512.png","3-icon-maskable-512.png","icon.svg"].map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("hoda-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{if(/\/audio\/|\.mp3/.test(e.request.url)){if(e.request.method==="GET")e.respondWith(audioResp(e.request));return}e.respondWith(fetch(e.request).then(r=>{const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==="navigate"?caches.match("index.html"):undefined))))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("./"))});
