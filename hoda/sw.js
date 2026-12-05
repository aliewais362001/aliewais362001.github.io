const HOST=self.location.hostname;
const NEW_URL="https://hoda-baytuna.pages.dev/";
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
try{firebase.initializeApp({apiKey:"AIzaSyAmdXhBAXsVJHf4wV2UYXRQNcU5R4AC8FE",authDomain:"hoda-baytuna.firebaseapp.com",projectId:"hoda-baytuna",storageBucket:"hoda-baytuna.firebasestorage.app",messagingSenderId:"332147594290",appId:"1:332147594290:web:0621fe69e28c7529d8182b"});
firebase.messaging().onBackgroundMessage(p=>{const n=(p&&p.notification)||{};self.registration.showNotification(n.title||"بيتنا",{body:n.body||"",icon:"1-baytuna-192.png",dir:"rtl",lang:"ar",data:{url:NEW_URL}})})}catch(e){}
if(HOST==="aliewais362001.github.io"){
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).then(()=>clients.claim()))});
self.addEventListener("fetch",e=>{e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow(NEW_URL))});
}else{
const C="hoda-v26";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(["./","index.html","manifest.webmanifest","evidence.html","adhkar.js","1-baytuna-192.png","2-baytuna-512.png","3-baytuna-maskable-512.png","3-icon.svg","icon.svg"].map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("hoda-")&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{if(/\/audio\/|\.mp3/.test(e.request.url))return;e.respondWith(fetch(e.request).then(r=>{const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==="navigate"?caches.match("index.html"):undefined))))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("./"))});
}
