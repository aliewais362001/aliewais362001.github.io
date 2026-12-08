const C="hoda-v162-staging";
try{importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({apiKey:"AIzaSyAmdXhBAXsVJHf4wV2UYXRQNcU5R4AC8FE",authDomain:"hoda-baytuna.firebaseapp.com",projectId:"hoda-baytuna",storageBucket:"hoda-baytuna.firebasestorage.app",messagingSenderId:"332147594290",appId:"1:332147594290:web:0621fe69e28c7529d8182b"});
firebase.messaging().onBackgroundMessage(p=>{const n=(p&&p.notification)||{};self.registration.showNotification(n.title||"بيتنا",{body:n.body||"",icon:"1-baytuna-192.png",dir:"rtl",lang:"ar",data:{url:"./"}})})}catch(e){}
const PRE=["./","index.html","manifest.webmanifest","evidence.html","adhkar.js","1-baytuna-192.png","2-baytuna-512.png","3-baytuna-maskable-512.png","3-icon.svg","icon.svg","fonts/AmiriQuran.ttf"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^hoda-v\d+$/.test(x)&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const AC="hoda-audio-v1",AMAX=120;
function trimA(c){c.keys().then(ks=>{const ex=ks.length-AMAX;for(let i=0;i<ex;i++)c.delete(ks[i])}).catch(()=>{})}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
if(/\.mp3(\?.*)?$/.test(u.pathname)||/\/audio\//.test(u.pathname)){
e.respondWith(caches.open(AC).then(c=>c.match(r,{ignoreSearch:true}).then(m=>{if(m)return m;
const fr=r.headers.has("range")?new Request(u.href):r;
const alt=u.pathname.replace(/^\/hoda-staging\//,"/hoda/");
const gofq=req=>fetch(req).then(x=>{if(x&&x.status===404&&alt!==u.pathname)return fetch(u.origin+alt);return x});
return gofq(fr).then(x=>{if(x&&(x.status===200||x.type==="opaque")){const y=x.clone();c.put(u.href,y).then(()=>trimA(c)).catch(()=>{})}return x})})));return}
if(u.origin!==location.origin){
if(u.hostname==="api.aladhan.com"){e.respondWith(fetch(r).then(x=>{if(x&&x.ok){const y=x.clone();caches.open(C).then(cc=>cc.put(r,y)).catch(()=>{})}return x}).catch(()=>caches.match(r)))}
return}
e.respondWith(fetch(r).then(x=>{if(x&&x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y)).catch(()=>{})}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined))))});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.openWindow("./"))});
