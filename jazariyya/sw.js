const C='jaz-v16';
const FILES=['/jazariyya/','/jazariyya/index.html','/jazariyya/manifest.webmanifest','/jazariyya/1-ghamdi.mp3','/jazariyya/jsh/2-j01.m4a','/jazariyya/jsh/3-j02.m4a','/jazariyya/jsh/4-j03.m4a','/jazariyya/jsh/5-j04.m4a','/jazariyya/jsh/6-j05.m4a','/jazariyya/jsh/7-j06.m4a','/jazariyya/jsh/8-j07.m4a','/jazariyya/jsh/9-j08.m4a','/jazariyya/jsh/10-j09.m4a','/jazariyya/jsh/11-j10.m4a','/jazariyya/jsh/12-j11.m4a','/jazariyya/jsh/13-j12.m4a','/jazariyya/jsh/14-j13.m4a','/jazariyya/jsh/15-j14.m4a','/jazariyya/jsh/16-j15.m4a','/3-kids-192.png','/4-kids-512.png'];
const OK=u=>u.origin===location.origin&&(u.pathname.startsWith('/jazariyya/')||/^\/[34]-kids/.test(u.pathname));
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const rq=e.request;if(rq.method!=='GET')return;const u=new URL(rq.url);if(!OK(u))return;
  if(u.pathname==='/jazariyya/1-ghamdi.mp3'){e.respondWith(caches.open(C).then(c=>c.match('/jazariyya/1-ghamdi.mp3')).then(async m=>{if(!m)return fetch(rq);const b=await m.blob(),h=rq.headers.get('range'),H={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'};if(!h){H['Content-Length']=b.size;return new Response(b,{status:200,headers:H})}const mm=/bytes=(\d*)-(\d*)/.exec(h)||[],st=mm[1]?+mm[1]:0;let en=mm[2]?+mm[2]:b.size-1;en=Math.min(en,b.size-1);H['Content-Range']='bytes '+st+'-'+en+'/'+b.size;H['Content-Length']=en-st+1;return new Response(b.slice(st,en+1),{status:206,headers:H})}));return}
  const net=fetch(rq).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(C).then(c=>c.put(rq,cp)).catch(()=>{})}return r});
  const cached=()=>caches.match(rq,{ignoreSearch:true}).then(m=>m||(rq.mode==='navigate'?caches.match('/jazariyya/index.html'):undefined));
  const timeout=new Promise(res=>setTimeout(()=>res(null),3000));
  e.respondWith(Promise.race([net.catch(()=>null),timeout]).then(r=>r||cached().then(m=>m||net)).then(r=>r||cached()))
});
