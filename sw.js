const VERSION='tuhfa-pwa-v4';
const AUDIO='tuhfa-audio';
const LEGACY=['tuhfa-v106m5-stg'];
const CORE=['/','/index.html','/manifest.webmanifest','/tashkeel.html','/3-kids-192.png','/4-kids-512.png','/jazariyya/','/jazariyya/index.html','/jazariyya/1-ghamdi.mp3','/jazariyya/jaz_sharh.js'];
const isShellPath=p=>p==='/'||p==='/index.html'||p==='/tashkeel.html'||p==='/jazariyya/'||p==='/jazariyya/index.html';
const isAudioPath=p=>p.startsWith('/antar/')||p.startsWith('/audio/')||p.startsWith('/sharhaudio/')||p.startsWith('/jazariyya/jsh/')||p==='/jazariyya/1-ghamdi.mp3';
const isLessonMetadata=p=>p==='/antar/index.json'||p==='/antar/dur.json';
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(VERSION);
    await Promise.all(CORE.map(async path=>{const response=await fetch(path,{cache:'reload'});if(!response.ok)throw new Error('core asset unavailable: '+path);await cache.put(path,response)}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(name=>name.startsWith('tuhfa-pwa-')&&name!==VERSION&&!LEGACY.includes(name)).map(name=>caches.delete(name)));
    await self.clients.claim();
    const upgraded=names.some(name=>name.startsWith('tuhfa-pwa-')&&name!==VERSION);
    if(upgraded){const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});clients.forEach(client=>client.postMessage({type:'APP_UPDATED'}));}
  })());
});
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting()});
function rangeResponse(response,request){
  const range=request.headers.get('range');if(!range)return response;
  return response.arrayBuffer().then(buffer=>{const m=/bytes=(\d*)-(\d*)/.exec(range);if(!m)return new Response(buffer,{status:200,headers:response.headers});const start=m[1]?Number(m[1]):0;const end=Math.min(m[2]?Number(m[2]):buffer.byteLength-1,buffer.byteLength-1);if(start>end||start>=buffer.byteLength)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+buffer.byteLength}});return new Response(buffer.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('content-type')||'application/octet-stream','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+buffer.byteLength}})});
}
self.addEventListener('fetch',event=>{
  const request=event.request;if(request.method!=='GET')return;
  const url=new URL(request.url);if(url.origin!==self.location.origin)return;
  if(request.mode==='navigate'&&isShellPath(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(VERSION);
      try{const response=await fetch(request,{cache:'no-cache'});if(response.ok)cache.put(request,response.clone()).catch(()=>{});return response}catch(_){
        const cached=await cache.match(request,{ignoreSearch:true})||await cache.match(url.pathname==='/jazariyya/'?'/jazariyya/index.html':'/index.html');
        return cached||new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>تسميع التحفة والجزرية</title><body><main><h1>لا يوجد اتصال بالإنترنت</h1><p>افتح التطبيق مرة أخرى عند عودة الاتصال.</p></main></body></html>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});
      }
    })());return;
  }
  if(isLessonMetadata(url.pathname)){
    event.respondWith((async()=>{try{const response=await fetch(request,{cache:'no-cache'});if(response.ok){const cache=await caches.open(VERSION);cache.put(url.pathname,response.clone()).catch(()=>{})}return response}catch(_){const cache=await caches.open(VERSION);return await cache.match(url.pathname)||new Response('مواد الدروس تحتاج اتصالًا بالإنترنت للتحميل الأول.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})());return;
  }
  if(isAudioPath(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(AUDIO);const key=new Request(url.origin+url.pathname);const cached=await cache.match(key);
      if(cached)return rangeResponse(cached,request);
      try{const response=await fetch(key);if(response.ok){try{await cache.put(key,response.clone())}catch(_){ }return rangeResponse(response,request)}return response}catch(_){return new Response('هذا الدرس غير محفوظ على هذا الجهاز. اتصل بالإنترنت وشغّله مرة واحدة أولًا للاستماع دون إنترنت.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})}
    })());return;
  }
});
