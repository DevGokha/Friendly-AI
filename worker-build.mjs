import {existsSync} from 'node:fs'
import {build} from 'esbuild'
import {mkdir,unlink,readFile,readdir,rename,cp} from 'node:fs/promises'
import {extname} from 'node:path'
await rename('dist','web-output')
await mkdir('dist/server',{recursive:true})
await rename('web-output','dist/client')
if(existsSync('.openai/hosting.json'))await cp('.openai/hosting.json','dist/.openai/hosting.json')
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png','.txt':'text/plain'}
const library=await readFile('dist/client/library/index.html','utf8')
await unlink('dist/client/library/index.html')
const files={}
for(const f of await readdir('dist/client',{recursive:true,withFileTypes:true})){
 if(!f.isFile())continue
 const path=f.parentPath+'/'+f.name
 const url=path.replaceAll('\\','/').replace(/^dist\/client/,'')
 if(!types[extname(path)])throw Error('Missing content type '+url)
 files[url]=[types[extname(path)],(await readFile(path)).toString('base64')]
 if(url.startsWith('/_astro/App.')&&url.endsWith('.js'))await unlink(path)
}
await build({entryPoints:['worker.mjs'],bundle:true,format:'esm',platform:'browser',target:'es2022',outfile:'dist/server/index.js',minify:true,define:{LESSON_HTML:JSON.stringify(library),STATIC_FILES:JSON.stringify(files)}})
