const C="hoda-v27",A="hoda-audio-v1";
try{importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({apiKey:"AIzaSyAmdXhBAXsVJHf4wV2UYXRQNcU5R4AC8FE",authDomain:"hoda-baytuna.firebaseapp.com",projectId:"hoda-baytuna",storageBucket:"hoda-baytuna.firebasestorage.app",messagingSenderId:"332147594290",appId:"1:332147594290:web:0621fe69e28c7529d8182b"});
firebase.messaging().onBackgroundMessage(p=>{const n=(p&&p.notification)||{};self.registration.showNotification(n.title||"بيتنا",{body:n.body||"",icon:"1-baytuna-192.png",dir:"rtl",lang:"ar",data:{url:"./"}})})}catch(e){}
const PRE=["./","index.html","manifest.webmanifest","evidence.html","adhkar.js","1-baytuna-192.png","2-baytuna-512.png","3-baytuna-maskable-512.png","3-icon.svg","icon.svg"];
const BUSY=new Set();
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("hoda-")&&x!==C&&x!==A).map(x=>caches.delete(x)))).then(()=>clients.claim())));
async function audio(r){const c=await caches.open(A);const m=await c.match(r.url);
if(m){const h=r.headers.get("range");if(!h)return m;const b=await m.blob();const x=/bytes=(\d*)-(\d*)/.exec(h)||[];const s=+x[1]||0;let en=x[2]?+x[2]:b.size-1;if(en>=b.size)en=b.size-1;return new Response(b.slice(s,en+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Range":"bytes "+s+"-"+en+"/"+b.size,"Content-Length":String(en-s+1),"Accept-Ranges":"bytes"}})}
if(!BUSY.has(r.url)){BUSY.add(r.url);c.add(r.url).catch(()=>{}).then(()=>BUSY.delete(r.url))}
return fetch(r)}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
if(/\/audio\/.+\.mp3$/.test(u.pathname)){e.respondWith(audio(r).catch(()=>new Response("",{status:503})));return}
e.respondWith(fetch(r).then(x=>{if(x&&x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y)).catch(()=>{})}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined))))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("./"))});
