const C='tuhfa-v106m1',AC='tuhfa-audio',CAP=300*1048576;
const isAud=p=>p.indexOf('/antar/')===0||p.indexOf('/jazariyya/jsh/')===0||p==='/jazariyya/1-ghamdi.mp3';
async function prune(){try{const c=await caches.open(AC),ks=await c.keys(),L=[];let t=0;for(const k of ks){const r=await c.match(k);const n=r?+(r.headers.get('content-length')||0):0;L.push([k,n]);t+=n}for(let i=0;i<L.length&&t>CAP;i++){await c.delete(L[i][0]);t-=L[i][1]}}catch(_){}}
async function saveAud(key,fr){const c=await caches.open(AC);await c.put(key,fr);await prune()}
const CORE=['/','/index.html','/tashkeel.html','/manifest.webmanifest','/3-kids-192.png','/4-kids-512.png'];
const MEDIA=['/audio/1-sheikh.m4a','/1-tuhfa_guide_v11.mp4'].concat(Array.from({length:61},(_,i)=>'/sharhaudio/'+(i+1)+'-'+String(i+1).padStart(2,'0')+'.opus'));
const OK=u=>u.origin===location.origin||u.hostname==='cdn.jsdelivr.net';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(f=>c.add(new Request(f,{cache:'reload'}))))))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==C&&k!==AC&&k!=='tuhfa-v96'&&k!=='jaz-v19').map(async k=>{try{if(k.indexOf('tuhfa-v1')===0){const o=await caches.open(k),a=await caches.open(AC);for(const q of await o.keys()){const p=new URL(q.url).pathname;if(isAud(p)&&!(await a.match(q))){const r=await o.match(q);if(r)await a.put(q,r)}}}}catch(_){}return caches.delete(k)}));await prune();await self.clients.claim();try{const c=await caches.open(C);for(const f of MEDIA){try{if(!(await c.match(f)))await c.add(new Request(f,{cache:'reload'}))}catch(_){}}}catch(_){}})())});
self.addEventListener('fetch',e=>{
  const rq=e.request;if(rq.method!=='GET')return;const u=new URL(rq.url);if(!OK(u))return;if(u.pathname==='/sw.js')return;
  if(u.pathname.indexOf('/antar/')===0||u.pathname.indexOf('/jazariyya/jsh/')===0||u.pathname==='/jazariyya/1-ghamdi.mp3'){e.respondWith((async()=>{
    const c=await caches.open(C),key=u.pathname;
    const m=await c.match(key)||await caches.match(key);
    if(m){
      const b=await m.blob(),h=rq.headers.get('range'),H={'Content-Type':key.slice(-4)==='.mp3'?'audio/mpeg':'audio/ogg','Accept-Ranges':'bytes'};
      if(!h){H['Content-Length']=b.size;return new Response(b,{status:200,headers:H})}
      const mm=/bytes=(\d*)-(\d*)/.exec(h)||[],st=mm[1]?+mm[1]:0;let en=mm[2]?+mm[2]:b.size-1;en=Math.min(en,b.size-1);H['Content-Range']='bytes '+st+'-'+en+'/'+b.size;H['Content-Length']=en-st+1;return new Response(b.slice(st,en+1),{status:206,headers:H});
    }
    e.waitUntil(fetch(key).then(fr=>{if(fr.ok&&fr.status===200)return saveAud(key,fr)}).catch(()=>{}));
    return fetch(rq);
  })());return}
  if(u.pathname==='/1-tuhfa_guide_v11.mp4'){e.respondWith(caches.open(C).then(c=>c.match('/1-tuhfa_guide_v11.mp4')).then(async m=>{if(!m)return fetch(rq);const b=await m.blob(),h=rq.headers.get('range'),H={'Content-Type':'video/mp4','Accept-Ranges':'bytes'};if(!h){H['Content-Length']=b.size;return new Response(b,{status:200,headers:H})}const mm=/bytes=(\d*)-(\d*)/.exec(h)||[],st=mm[1]?+mm[1]:0;let en=mm[2]?+mm[2]:b.size-1;en=Math.min(en,b.size-1);H['Content-Range']='bytes '+st+'-'+en+'/'+b.size;H['Content-Length']=en-st+1;return new Response(b.slice(st,en+1),{status:206,headers:H})}));return}
  if(rq.mode==='navigate'){e.respondWith((async()=>{
    const c=await caches.open(C);
    const isApp=u.pathname==='/'||u.pathname==='/index.html'||u.pathname==='/tashkeel.html';
    const m=await c.match(rq,{ignoreSearch:true})||(isApp?await c.match('/index.html'):null);
    const net=fetch(rq,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const cp=r.clone();c.put(rq,cp).catch(()=>{})}return r}).catch(()=>null);
    if(m){e.waitUntil(net);return m}
    const tmo=new Promise(res=>setTimeout(()=>res('t'),3500));
    let r=await Promise.race([net,tmo]);
    if(r&&r!=='t')return r;
    const any=await caches.match(rq,{ignoreSearch:true})||(isApp?await caches.match('/index.html'):null);
    if(any)return any;
    r=await net;if(r)return r;
    return fetch(rq);
  })());return}
  const net=fetch(rq).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(rq,cp)).catch(()=>{})}return r});
  const cached=()=>caches.match(rq,{ignoreSearch:true});
  const timeout=new Promise(res=>setTimeout(()=>res(null),3000));
  e.respondWith(Promise.race([net.catch(()=>null),timeout]).then(r=>r||cached().then(m=>m||net)).then(r=>r||cached()))
});
self.addEventListener('push',e=>{e.waitUntil(self.registration.showNotification('تسميع التحفة',{body:'وقت المراجعة اليومية',icon:'/3-kids-192.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{var m=cs.find(c=>c.url.indexOf(self.location.origin+'/')===0);return m?m.focus():clients.openWindow('/')}))});
