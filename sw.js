/* 點名系統 離線快取（12/22 修正：只管 /rollcall/ 自己的檔案；網頁照自己的網址存，不再全部存成 rollcall.html；被轉址或不是本站的回應一律不存） */
const C='rollcall-v52';
const BASE=new URL('./',self.location).href;            // https://xsos32-design.github.io/rollcall/
const CORE=['./','./rollcall.html','./art.png','./manifest.json','./expday.js?v=4'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function mine(u){return u.indexOf(BASE)===0;}
function okToStore(resp){return resp&&resp.ok&&!resp.redirected&&resp.type==='basic'&&mine(resp.url||'');}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=r.url.split('#')[0];if(!mine(u)||/\/staff\.js/.test(u))return;                       // 其他網站、其他資料夾都不碰
  const isDoc=r.mode==='navigate'||r.destination==='document';
  const key=u.split('?')[0];
  if(isDoc){e.respondWith(fetch(r).then(resp=>{if(okToStore(resp)){const cp=resp.clone();caches.open(C).then(c=>c.put(key,cp));}return resp})
     .catch(()=>caches.match(key).then(m=>m||caches.match(BASE+'rollcall.html'))));}
  else{e.respondWith(caches.match(r).then(m=>m||fetch(r).then(resp=>{if(okToStore(resp)){const cp=resp.clone();caches.open(C).then(c=>c.put(r,cp));}return resp})))}
});
