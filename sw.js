'use strict';
const KEY='stupid-cats-v2';
const files=['./','./index.html','./style.css?v=2','./game.js?v=2','./icon.png','./icon-192.png','./manifest.webmanifest','./riley.webp','./orange-cat.webp','./purple-cat.webp','./cat-boss.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(KEY).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('stupid-cats-')&&k!==KEY).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
