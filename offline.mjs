import {readdirSync,writeFileSync} from 'node:fs'
const files=['/',...readdirSync('dist',{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>x.parentPath.slice(4).replaceAll('\\','/')+'/'+x.name).filter(x=>x!='/sw.js'&&!x.startsWith('/library/')&&!x.startsWith('/_astro/App.'))]
writeFileSync('dist/sw.js',`
const id='friendly-${Date.now()}';
const publicFiles=${JSON.stringify(files)};
self.oninstall=e=>e.waitUntil(caches.open(id).then(c=>c.addAll(publicFiles)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('friendly-')&&k!==id).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||!publicFiles.includes(url.pathname))return
 e.respondWith(caches.open(id).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
}
`)
