// Run after Vite. Keep the Cloudflare Pages folder independent of npm at deploy time.
import { readFile, readdir, cp, unlink, lstat } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('.',import.meta.url))
const build = resolve(root,'dist')
const dest = resolve(root,'../qingyu-demo')
const page = await readFile(join(build,'index.html'),'utf8')
const old = await readFile(join(dest,'index.html'),'utf8')
const assets = html => [...html.matchAll(/(?:href|src)="\/(assets\/index-[\w-]+\.(?:js|css))"/g)].map(m=>m[1])
assert(page.includes("connect-src 'none'") && assets(page).length===2)
const files = (await readdir(build,{recursive:true, withFileTypes:true})).filter(f=>!f.isDirectory())
const publicFile = /^(?:index\.html|robots\.txt|island\.svg|assets\/index-[\w-]+\.(?:js|css)|art\/[a-z]+\.(?:svg|webp)|type\/[a-z]+\.(?:ttf|txt)|sample\/(?:[a-z]+\.jpg|sources\.txt)|pets\/(?:\d+-[01]\.jpg|sources\.txt))$/
for(const f of files){
  const file=join(f.parentPath,f.name)
  const name=file.slice(build.length+1).replaceAll('\\','/')
  assert(f.isFile() && publicFile.test(name),'Check public file: '+name)
  if(/\.(js|css|html)$/.test(name)){
    assert.doesNotMatch(await readFile(file,'utf8'),/\.chatgpt\.site|\/api\/|signin-with-chatgpt|sourceMappingURL=/)
  }
}
for(const name of assets(page))assert((await lstat(join(build,name))).isFile())
await cp(build,dest,{recursive:true})
// Retire only bundles referenced by the previous generated page.
for(const name of assets(old)){
  if(!assets(page).includes(name))await unlink(join(dest,name)).catch(e=>{if(e.code!=='ENOENT')throw e})
}
console.log('Verified and copied', files.length,'files to qingyu-demo')
