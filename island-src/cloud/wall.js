// Cloudflare Pages (advanced mode). Only /wall/* is routed to this worker.
// No public account signup. An owner retrieves the random invitation in D1.
import {space} from './space.js'
import {music} from './music.js'
import {tomatoFeed} from './tomato.js'
const lifetime=30*86400
const maxBytes=1400000
const cap=300
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
const headers={
  'Cache-Control':'private, no-store, max-age=0',
  'X-Content-Type-Options':'nosniff',
  'Cross-Origin-Resource-Policy':'same-origin',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"
}
function reply(data,status=200,cookie){
  return Response.json(data,{status,headers:cookie?{...headers,'Set-Cookie':cookie}:headers})
}
const sessionCookie=(value,age)=>'__Host-qywall='+value+'; Secure; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age
const fail=(status,error)=>reply({error},status)
const prepare=(db,sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql)
const keyShape=/^[a-f0-9]{32}$/
async function initialize(db){
  await db.batch([
    prepare(db,'CREATE TABLE IF NOT EXISTS qy_access (id INTEGER PRIMARY KEY CHECK(id=1), code TEXT NOT NULL)'),
    prepare(db,'INSERT OR IGNORE INTO qy_access(id,code) VALUES(1,?)',token()),
    prepare(db,'CREATE TABLE IF NOT EXISTS qy_sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)'),
    prepare(db,'CREATE TABLE IF NOT EXISTS qy_wall (id TEXT PRIMARY KEY, created INTEGER NOT NULL, photo BLOB NOT NULL)'),
    prepare(db,'CREATE TRIGGER IF NOT EXISTS qy_disconnect AFTER UPDATE OF code ON qy_access BEGIN DELETE FROM qy_sessions; END')
  ])
}
async function handle(req,db,url,ctx){
  const path=url.pathname.slice('/wall/'.length)
  const {method}=req
  const origin=req.headers.get('Origin')
  if((origin&&origin!==url.origin)||req.headers.get('Sec-Fetch-Site')==='cross-site')return fail(403,'origin')
  if(method!=='GET'&&!(method==='HEAD'&&path.startsWith('music/'))&&(origin!==url.origin||req.headers.get('X-Qingyu')!=='wall'))return fail(403,'origin')
  if(path.startsWith('music/'))return music(req,path,reply,fail)
  if(path.startsWith('tomato/'))return tomatoFeed(req,path,reply,fail,ctx)
  if(!db)return path==='status'&&method==='GET'?reply({configured:false,connected:false}):fail(503,'unbound')
  if(path.startsWith('space/'))return space(req,db,path.slice(6),{prepare,token,headers,reply,fail,lifetime})
  const now=Math.floor(Date.now()/1000)
  const session=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-qywall=([0-9a-f]{32})(?:;|$)/)?.[1]
  if(path==='logout'&&method==='POST'){
    if(session)await prepare(db,'DELETE FROM qy_sessions WHERE id=?',session).run()
    return reply({ok:true},200,sessionCookie('',0))
  }
  if(path==='status'||path==='login'){
    const exists=await prepare(db,"SELECT name FROM sqlite_master WHERE type='table' AND name='qy_wall'").first()
    if(!exists)await initialize(db)
  }
  if(path==='login'&&method==='POST'){
    const size=Number(req.headers.get('Content-Length'))
    if(size!==32)return fail(401,'denied')
    const code=await req.text()
    if(!keyShape.test(code)||!await prepare(db,'SELECT id FROM qy_access WHERE id=1 AND code=?',code).first())return fail(401,'denied')
    const sid=token()
    await db.batch([
      prepare(db,'DELETE FROM qy_sessions WHERE expires<=?',now),
      prepare(db,'INSERT INTO qy_sessions(id,expires) SELECT ?,? FROM qy_access WHERE id=1 AND code=?',sid,now+lifetime,code)
    ])
    return reply({ok:true},200,sessionCookie(sid,lifetime))
  }
  const granted=!!session&&!!await prepare(db,'SELECT id FROM qy_sessions WHERE id=? AND expires>?',session,now).first()
  if(path==='status'&&method==='GET')return reply({configured:true,connected:granted})
  if(!granted)return fail(401,'denied')
  if(path==='photos'&&method==='GET'){
    const rows=await prepare(db,'SELECT id,created FROM qy_wall ORDER BY created DESC,id DESC').all()
    return reply({items:rows.results})
  }
  const id=path.match(/^photos\/([0-9a-f]{32})$/)?.[1]
  if(!id)return fail(404,'missing')
  if(method==='GET'){
    const row=await prepare(db,'SELECT photo FROM qy_wall WHERE id=?',id).first()
    if(!row)return fail(404,'missing')
    // D1 materializes a BLOB as a number array. Always return actual bytes.
    return new Response(new Uint8Array(row.photo),{headers:{...headers,'Content-Type':'image/jpeg'}})
  }
  if(method==='PUT'){
    const size=Number(req.headers.get('Content-Length'))
    if(!Number.isInteger(size)||size<4||size>maxBytes)return fail(413,'large')
    if(req.headers.get('Content-Type')!=='image/jpeg')return fail(415,'invalid')
    const bytes=await req.arrayBuffer()
    const b=new Uint8Array(bytes)
    if(b.length!==size||b[0]!==255||b[1]!==216||b[2]!==255||b[b.length-2]!==255||b[b.length-1]!==217)return fail(415,'invalid')
    // A retry after an interrupted response never duplicates or overwrites a photo.
    await prepare(db,'INSERT OR IGNORE INTO qy_wall(id,created,photo) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM qy_wall)<?',id,Date.now(),bytes,cap).run()
    const photo=await prepare(db,'SELECT id,created FROM qy_wall WHERE id=?',id).first()
    return photo?reply(photo):fail(409,'full')
  }
  if(method==='DELETE'){
    await prepare(db,'DELETE FROM qy_wall WHERE id=?',id).run()
    return reply({ok:true})
  }
  return fail(405,'method')
}
export default {
  async fetch(request,env,ctx){
    const url=new URL(request.url)
    if(!url.pathname.startsWith('/wall/'))return env.ASSETS.fetch(request)
    try{return await handle(request,env.QY_ALBUM,url,ctx)}
    catch{return fail(503,'unavailable')}
  }
}
