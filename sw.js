const C='tuhfa-v72';
const FILES=['/','/index.html','/tashkeel.html','/manifest.webmanifest','/3-kids-192.png','/4-kids-512.png','/audio/1-sheikh.m4a'].concat(Array.from({length:61},(_,i)=>'/sharhaudio/'+(i+1)+'-'+String(i+1).padStart(2,'0')+'.m4a'));
const OK=u=>u.origin===location.origin||u.hostname==='cdn.jsdelivr.net';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const rq=e.request;if(rq.method!=='GET')return;const u=new URL(rq.url);if(!OK(u))return;
  const net=fetch(rq).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(rq,cp)).catch(()=>{})}return r});
  const cached=()=>caches.match(rq,{ignoreSearch:true}).then(m=>m||(rq.mode==='navigate'?caches.match('/index.html'):undefined));
  const timeout=new Promise(res=>setTimeout(()=>res(null),3000));
  e.respondWith(Promise.race([net.catch(()=>null),timeout]).then(r=>r||cached().then(m=>m||net)).then(r=>r||cached()))
});
