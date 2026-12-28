import {readdirSync,writeFileSync} from 'node:fs'
const files=['/',...readdirSync('dist',{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>x.parentPath.slice(4).replaceAll('\\','/')+'/'+x.name).filter(x=>x!='/sw.js')]
writeFileSync('dist/sw.js',`
const id='friendly-${Date.now()}';
self.oninstall=e=>e.waitUntil(caches.open(id).then(c=>c.addAll(${JSON.stringify(files)}).then(()=>self.skipWaiting())))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('friendly-')&&k!==id).map(k=>caches.delete(k)))))
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))}
`)
