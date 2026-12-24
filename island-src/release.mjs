// Run after Vite. Keep the Cloudflare Pages folder independent of npm at deploy time.
import { readFile, readdir, cp, copyFile, unlink, lstat } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import {build as bundle} from 'esbuild'
const root = fileURLToPath(new URL('.',import.meta.url))
const build = resolve(root,'dist')
const dest = resolve(root,'../qingyu-demo')
const page = await readFile(join(build,'index.html'),'utf8')
const old = await readFile(join(dest,'index.html'),'utf8')
const assets = html => [...html.matchAll(/(?:href|src)="\/(assets\/index-[\w-]+\.(?:js|css))"/g)].map(m=>m[1])
assert(page.includes("connect-src 'self'") && assets(page).length===2)
await bundle({entryPoints:[join(root,'cloud/wall.js')],bundle:true,platform:'neutral',format:'esm',target:'es2022',outfile:join(build,'_worker.js')})
await copyFile(join(root,'cloud/_routes.json'),join(build,'_routes.json'))
const files = (await readdir(build,{recursive:true, withFileTypes:true})).filter(f=>!f.isDirectory())
const publicFile = /^(?:_worker\.js|_routes\.json|novels\.json|audio\/breeze\.mp3|index\.html|robots\.txt|island\.svg|assets\/index-[\w-]+\.(?:js|css)|assets\/tengwang-[\w-]+\.js|art\/[a-z]+\.(?:svg|webp)|type\/[a-z]+\.(?:ttf|otf|txt)|sample\/(?:[a-z]+\.jpg|sources\.txt)|pets\/(?:\d+-[012]\.jpg|\d+\.mp4|sources\.txt)|assets\/Pets-[\w-]+\.(?:css|js))$/
async function bundles(dir,html){
  const list=assets(html)
  const main=await readFile(join(dir,list.find(f=>f.endsWith('.js'))),'utf8')
  for(const [,file] of main.matchAll(/import\("\.\/(tengwang-[\w-]+\.js)"\)/g)){
    list.push('assets/'+file)
  }
  for(const file of await readdir(join(dir,'assets'))){
    if(/^Pets-[\w-]+\.(?:js|css)$/.test(file))list.push('assets/'+file)
  }
  return list
}
for(const f of files){
  const file=join(f.parentPath,f.name)
  const name=file.slice(build.length+1).replaceAll('\\','/')
  assert(f.isFile() && publicFile.test(name),'Check public file: '+name)
  if(/\.(js|css|html)$/.test(name)){
    const code=await readFile(file,'utf8')
    // The catalog is contacted by the worker only. Keep the client same-origin.
    const checked=name==='_worker.js'?code.replaceAll('https://music.163.com/api/search/get?', ''):code
    assert.doesNotMatch(checked,/\.chatgpt\.site|\/api\/|signin-with-chatgpt|sourceMappingURL=/)
  }
}
const before=await bundles(dest,old),after=await bundles(build,page)
assert(after.length===5,'Missing the lazy audio or pet bundles')
for(const name of after)assert((await lstat(join(build,name))).isFile())
await cp(build,dest,{recursive:true})
// Retire only bundles referenced by the previous generated page.
for(const name of before){
  if(!after.includes(name))await unlink(join(dest,name)).catch(e=>{if(e.code!=='ENOENT')throw e})
}
console.log('Verified and copied', files.length,'files to qingyu-demo')
