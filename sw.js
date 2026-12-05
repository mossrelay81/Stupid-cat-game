'use strict';
const KEY='stupid-cats-v1';
const files=['./','./index.html','./style.css?v=1','./game.js?v=1','./icon.png','./icon-192.png','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(KEY).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('stupid-cats-')&&k!==KEY).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
