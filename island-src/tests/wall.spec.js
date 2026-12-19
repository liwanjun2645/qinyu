// @vitest-environment node
import {DatabaseSync} from 'node:sqlite'
import {afterEach,beforeEach,expect,test} from 'vitest'
import worker from '../cloud/wall.js'

let sqlite,db
const origin='https://island.test'
const id='b'.repeat(32)
const photo='photos/'+id
const bytes=new Uint8Array([255,216,255,224,0,255,217])
beforeEach(()=>{
  sqlite=new DatabaseSync(':memory:')
  db={
    prepare(sql){
      let values=[]
      const stmt=()=>sqlite.prepare(sql)
      return {
        bind(...args){values=args.map(v=>v instanceof ArrayBuffer?new Uint8Array(v):v);return this},
        first(){
          const row=stmt().get(...values)
          if(row?.photo)row.photo=Array.from(row.photo)
          return row
        },
        run(){return stmt().run(...values)},
        all(){return {results:stmt().all(...values)}}
      }
    },
    batch(queries){return queries.map(q=>q.run())}
  }
})
afterEach(()=>sqlite.close())
function send(path,method='GET',cookie='',body,custom={}){
  const headers={cookie,origin,'X-Qingyu':'wall',...custom}
  if(body){
    headers['Content-Length']=String(body.length)
    headers['Content-Type']=typeof body==='string'?'text/plain':'image/jpeg'
  }
  return worker.fetch(new Request(origin+'/wall/'+path,{method,headers,body}),{QY_ALBUM:db})
}
async function login(){
  await send('status')
  const {code}=sqlite.prepare('SELECT code FROM qy_access WHERE id=1').get()
  const response=await send('login','POST','',code)
  const cookie=response.headers.get('set-cookie')
  expect(cookie).toContain('Secure; Path=/; HttpOnly; SameSite=Strict')
  return cookie.split(';')[0]
}
test('missing binding leaves local mode available and rejects cloud operations',async()=>{
  db=null
  expect(await (await send('status')).json()).toEqual({configured:false,connected:false})
  expect((await send('photos')).status).toBe(503)
})
test('a stranger receives neither the invitation nor cloud photos',async()=>{
  expect(await (await send('status')).json()).toEqual({configured:true,connected:false})
  expect((await send('login','POST','','0'.repeat(32))).status).toBe(401)
  for(const method of ['GET','PUT','DELETE'])expect((await send(photo,method)).status).toBe(401)
  expect((await send('photos')).status).toBe(401)
})
test('two devices share private photo bytes, with no cross-site writes and no duplicate on retry',async()=>{
  const one=await login(),two=await login()
  expect(one).not.toEqual(two)
  expect((await send(photo,'PUT',one,bytes,{origin:'https://visitor.test'})).status).toBe(403)
  expect((await send(photo,'PUT',one,bytes,{'X-Qingyu':''})).status).toBe(403)
  expect((await send(photo,'PUT',one,new Uint8Array(12))).status).toBe(415)
  expect((await send(photo,'PUT',one,new Uint8Array(1400001))).status).toBe(413)
  for(let i=0;i<2;i++)expect((await send(photo,'PUT',one,bytes)).status).toBe(200)
  const {items}=await (await send('photos','GET',two)).json()
  expect(items).toEqual([{id,created:expect.any(Number)}])
  const img=await send(photo,'GET',two)
  expect(img.headers.get('Cache-Control')).toContain('no-store')
  expect(img.headers.get('Content-Type')).toBe('image/jpeg')
  expect(new Uint8Array(await img.arrayBuffer())).toEqual(bytes)
  expect((await send('logout','POST',two)).status).toBe(200)
  expect((await send(photo,'GET',two)).status).toBe(401)
  expect((await send(photo,'DELETE',one)).status).toBe(200)
  expect((await send(photo,'GET',one)).status).toBe(404)
})
test('expired sessions and sessions before a code change lose access',async()=>{
  const one=await login()
  sqlite.exec('UPDATE qy_sessions SET expires=0')
  expect((await send('photos','GET',one)).status).toBe(401)
  const two=await login()
  sqlite.exec('UPDATE qy_access SET code=lower(hex(randomblob(16))) WHERE id=1')
  expect((await send('photos','GET',two)).status).toBe(401)
})
