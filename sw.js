'use strict';
const KEY='stupid-cats-v29-pull-refresh';
const files=['./','./index.html','./style.css?v=18','./loop-score.js?v=10','./bedtime.css?v=1','./bedtime.js?v=2','./sleep-riley.webp','./game.js?v=27','./riley-seasons.js?v=2','./riley-santa.js?v=1','./riley-weather.js?v=2','./riley-christmas.js?v=1','./riley-news.css?v=2','./riley-news.js?v=7','./icon.png','./apple-touch-icon.png','./icon-192.png','./manifest.webmanifest','./riley.webp','./orange-cat.webp','./purple-cat.webp','./cat-boss.webp','./umbrella-cat.webp','./box-cat.webp','./sockball.webp','./deflated-cat.webp','./riley-run-a.webp','./riley-run-b.webp','./riley-duck.webp','./riley-cheer.webp','./silly-weather.mp3','./cat-scribble.woff','./cast.js?v=5','./cameo-card-guest.webp','./crowd-paul.webp','./crowd-ben.webp?v=2','./crowd-na.webp?v=2','./crowd-maddie.webp','./crowd-oscar.webp','./crowd-hollie.webp','./online-scores.js?v=1'];
self.addEventListener('install',e=>e.waitUntil(caches.open(KEY).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('stupid-cats-')&&k!==KEY).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function musicRange(request){
 const cached=await caches.match('./silly-weather.mp3');if(!cached)return fetch(request);
 const bytes=await cached.arrayBuffer(),length=bytes.byteLength;
 const match=/^bytes=(\d*)-(\d*)$/i.exec(request.headers.get('Range')||'');
 if(!match||(!match[1]&&!match[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
 let start=match[1]?Number(match[1]):Math.max(0,length-Number(match[2]));
 let end=match[1]&&match[2]?Math.min(length-1,Number(match[2])):length-1;
 if(start>=length||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
 return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+length,'Content-Length':String(end-start+1)}});
}
self.addEventListener('fetch',e=>{
 if(new URL(e.request.url).pathname.startsWith('/api/'))return;
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(new URL(e.request.url).pathname.endsWith('/silly-weather.mp3')&&e.request.headers.has('Range')){e.respondWith(musicRange(e.request));return;}
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));
 else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
