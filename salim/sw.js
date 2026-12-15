/* 살림 퀘스트 서비스 워커: 인터넷이 끊겨도 앱이 열리게 하고, 가족 알림을 띄워요.
   보드 데이터는 여기서 다루지 않아요(이 기기의 앱 안에서만 저장해요). */
const V='salim-v2';
const CORE=['./','./index.html','./config.js','./manifest.webmanifest','./vendor/supabase-2.120.0.js','./icon.svg','./icon-192.png','./apple-touch-icon.png','./fonts/pretendard/pretendard.css','./fonts/jua/jua.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('salim-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 const fixed=/\/(fonts|vendor)\//.test(u.pathname);
 e.respondWith((async()=>{
  const c=await caches.open(V);
  if(fixed){const hit=await c.match(r);if(hit)return hit}
  try{const res=await fetch(r);if(res&&res.ok&&res.type==='basic')c.put(r.mode==='navigate'?'./index.html':r,res.clone()).catch(()=>{});return res}
  catch(err){
   const hit=r.mode==='navigate'?(await c.match('./index.html'))||(await c.match('./')):await c.match(r,{ignoreSearch:true});
   if(hit)return hit;throw err}
 })());
});
self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(String(d.title||'🏡 살림 퀘스트').slice(0,60),{body:String(d.body||'').slice(0,200),tag:d.tag?String(d.tag).slice(0,80):undefined,icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const scope=self.registration.scope;let url=scope;
 try{const x=new URL((e.notification.data&&e.notification.data.url)||'./',scope);if(x.href.startsWith(scope))url=x.href}catch(err){}
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{
  for(const w of ws)if(w.url.startsWith(scope)&&'focus' in w){if('navigate' in w)w.navigate(url).catch(()=>{});return w.focus()}
  return self.clients.openWindow(url);
 }));
});
