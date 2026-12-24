// @vitest-environment node
import {breedCount} from '../src/breedCount.js'
import {DatabaseSync} from 'node:sqlite'
import {afterEach,beforeEach,expect,test,vi} from 'vitest'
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
    batch(queries){return queries.map(q=>q.all())}
  }
})
afterEach(()=>{vi.useRealTimers();sqlite.close()})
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

const as=(slot,cookie,path='status',body,headers={})=>send('space/'+path,
  body instanceof Uint8Array?'PUT':body?'POST':'GET',cookie,body instanceof Uint8Array?body:body&&JSON.stringify(body),{'X-Qy-Slot':String(slot),...headers})
const snapshot=async user=>(await as(user.slot,user.cookie)).json()
async function activate(slot){
  await as(0,'')
  const {invite}=sqlite.prepare('SELECT invite FROM qy_members WHERE slot=?').get(slot)
  const params={slot,invite,proof:String(slot).repeat(64)}
  const r=await as(0,'','enter',params)
  expect(r.status).toBe(200)
  expect(r.headers.get('set-cookie')).toContain('Secure; Path=/; HttpOnly; SameSite=Strict')
  return {slot,cookie:r.headers.get('set-cookie').split(';')[0],params}
}
const entry={id,kind:'entry',text:'私密',date:'2026-01-01',couple:false,recipe:'滤镜',location:'海边',mood:'开心',photos:[]}
test('相册码不能打开日记。邀请码绑定身份且只能使用一次，密码派生凭证可以再次登录',async()=>{
  const album=await login()
  const guest=await (await as(0,album)).json()
  expect(Object.keys(guest).sort()).toEqual(['salts','slot'])
  expect(guest.slot).toBe(0)
  expect((await as(1,album,'save',entry)).status).toBe(401)
  const {cookie,params}=await activate(1)
  expect((await as(0,'','enter',params)).status).toBe(401)
  expect((await as(0,'','enter',{...params,slot:2})).status).toBe(401)
  expect((await as(2,cookie,'save',entry)).status).toBe(409)
  expect((await as(1,cookie,'save',entry,{origin:'https://visitor.test'})).status).toBe(403)
  expect((await as(1,cookie,'logout',{})).status).toBe(200)
  expect((await as(1,cookie,'save',entry)).status).toBe(401)
  expect((await as(0,'','enter',{slot:1,proof:'0'.repeat(64)})).status).toBe(401)
  expect((await as(0,'','enter',{slot:1,proof:params.proof})).status).toBe(200)
})
test('只有作者能分享、修改、取消分享或删除，照片继承日记权限，旧版本不能覆盖',async()=>{
  const a=await activate(1),b=await activate(2)
  const pic='e'.repeat(32),path='picture/'+id+'/'+pic
  const previous=(await snapshot(b)).version
  const own=(p,data)=>as(1,a.cookie,p,data)
  const other=(p,data)=>as(2,b.cookie,p,data)
  expect((await own(path,bytes)).status).toBe(200)
  expect((await own(path)).status).toBe(404)
  const data={...entry,photos:[{id:pic,favorite:true}],owner:2,shared:1}
  const saved=await (await own('save',data)).json()
  expect(saved.owner).toBe(1)
  expect((await snapshot(b)).items).toEqual([])
  expect((await snapshot(b)).version).toBe(previous)
  expect((await other(path)).status).toBe(404)
  expect((await own(path)).status).toBe(200)
  expect((await other('save',{...data,id:'a'.repeat(32)})).status).toBe(409)
  expect((await other('save',saved)).status).toBe(409)
  const shared=await (await own('save',{...saved,couple:true})).json()
  expect(shared.rev).toBe(2)
  expect((await own('save',saved)).status).toBe(409)
  expect((await other(path)).status).toBe(200)
  expect((await snapshot(b)).items[0]).toMatchObject({readonly:true,photos:[{favorite:false}]})
  expect((await other('remove',shared)).status).toBe(409)
  const hidden=await (await own('save',{...shared,couple:false})).json()
  expect((await other(path)).status).toBe(404)
  expect((await own('remove',hidden)).status).toBe(200)
  expect((await own(path)).status).toBe(404)
  expect(sqlite.prepare('SELECT COUNT(*) n FROM qy_pictures').get().n).toBe(0)
})
test('只显示对方昵称和头像，读信和撤回分别受收件人和作者限制',async()=>{
  const a=await activate(1),b=await activate(2)
  const profile={id:'prefs1',kind:'prefs',face:'white',name:'晴晴',letter:'私密信',since:'2024-09-23',likes:[],couple:true}
  expect((await as(1,a.cookie,'save',profile)).status).toBe(200)
  const peer=await snapshot(b)
  expect(peer.people[0].name).toBe('晴晴')
  expect(JSON.stringify(peer)).not.toContain('私密信')
  expect((await as(1,a.cookie,'send',{id,text:'风景很好'})).status).toBe(200)
  await as(1,a.cookie,'read',{ids:[id]})
  await as(2,b.cookie,'recall',{id})
  expect((await snapshot(a)).letters[0].opened).toBeNull()
  await as(2,b.cookie,'read',{ids:[id]})
  expect((await snapshot(a)).letters[0].opened).toBeGreaterThan(0)
  await as(1,a.cookie,'recall',{id})
  expect((await snapshot(b)).letters).toEqual([])
})

test('愿望只有作者能编辑或删除，双方都能完成或撤销，过期操作会被拒绝',async()=>{
  const a=await activate(1),b=await activate(2)
  const wish={id,date:'',category:'旅行',title:'去看看海',text:'和你一起',doneOn:'1999-01-01'}
  const saved=await (await as(1,a.cookie,'wish',wish)).json()
  expect(saved.doneOn).toBeUndefined()
  expect((await snapshot(b)).items[0].title).toBe(wish.title)
  expect((await as(2,b.cookie,'wish',saved)).status).toBe(409)
  expect((await as(2,b.cookie,'remove',saved)).status).toBe(409)
  const done=await (await as(2,b.cookie,'fulfill',{...saved,done:true})).json()
  expect(done.by).toBe(2)
  expect(done.doneOn).toBe((await snapshot(a)).today)
  expect((await as(1,a.cookie,'fulfill',{...saved,done:true})).status).toBe(409)
  const updated=await (await as(1,a.cookie,'wish',{...done,title:'一起去海边',doneOn:null})).json()
  expect(updated.doneOn).toBe(done.doneOn)
  const undo=await (await as(1,a.cookie,'fulfill',{...updated,done:false})).json()
  expect(undo.doneOn).toBeNull()
  expect((await as(1,a.cookie,'remove',undo)).status).toBe(200)
  expect((await snapshot(b)).items).toHaveLength(0)
})
test('北京时间跨日，双方独立开启，正文和照片不随未开启的记录返回',async()=>{
  vi.useFakeTimers({toFake:['Date']})
  vi.setSystemTime(new Date('2027-06-18T15:59:59Z'))
  const a=await activate(1),b=await activate(2)
  const pic='a'.repeat(32),cid='cap'+id,picture='picture/'+cid+'/'+pic
  const item={id:cid,title:'第1000天',date:'2027-06-19',text:'只在那天拆开',photos:[{id:pic}],couple:true}
  expect((await as(1,a.cookie,picture,bytes)).status).toBe(200)
  expect((await as(1,a.cookie,'seal',{...item,date:'2027-06-18'})).status).toBe(400)
  expect((await as(2,b.cookie,'seal',item)).status).toBe(409)
  const sealed=await (await as(1,a.cookie,'seal',item)).json()
  expect(sealed.ready).toBe(false)
  expect(sealed.text).toBeUndefined()
  const before=await snapshot(a)
  for(const u of [a,b]){
    const data=JSON.stringify(await snapshot(u))
    expect(data).not.toContain(item.text)
    expect(data).not.toContain(pic)
    expect((await as(u.slot,u.cookie,'unseal',{id:cid,today:'2090-01-01'})).status).toBe(403)
    expect((await as(u.slot,u.cookie,picture)).status).toBe(404)
  }
  vi.setSystemTime(new Date('2027-06-18T16:00:00Z'))
  const now=await (await as(1,a.cookie,'status',null,{'X-Qy-Version':'1-'+before.version})).json()
  expect(now.items[0].ready).toBe(true)
  expect(now.items[0].text).toBeUndefined()
  const opened=await (await as(2,b.cookie,'unseal',{id:cid})).json()
  expect(opened.text).toBe(item.text)
  expect((await as(2,b.cookie,picture)).status).toBe(200)
  expect((await as(1,a.cookie,picture)).status).toBe(404)
  expect((await snapshot(a)).items[0].text).toBeUndefined()
  expect((await as(2,b.cookie,'discard',{id:cid})).status).toBe(404)
  expect((await as(1,a.cookie,'discard',{id:cid})).status).toBe(200)
  expect((await as(2,b.cookie,picture)).status).toBe(404)
  expect(sqlite.prepare('SELECT COUNT(*) n FROM qy_pictures').get().n).toBe(0)
})
test('私人胶囊不暴露标题、内容或活动，旧的双人账户保留原有身份',async()=>{
  const a=await activate(1),b=await activate(2)
  sqlite.exec('DROP TABLE qy_capsules')
  const before=await snapshot(b)
  const item={id:'cap'+id,title:'写给自己',text:'仅本人',date:'2099-01-01',photos:[],couple:false}
  expect((await as(1,a.cookie,'seal',item)).status).toBe(200)
  expect((await snapshot(a)).items[0].title).toBe(item.title)
  expect((await snapshot(b)).version).toBe(before.version)
  expect((await snapshot(b)).items).toHaveLength(0)
  expect((await as(2,b.cookie,'unseal',item)).status).toBe(404)
  expect((await as(0,'','unseal',item)).status).toBe(401)
  expect((await as(2,b.cookie,'discard',item)).status).toBe(404)
})

test('阅读偏好与小说书架仅本人可见，跨端修改检查版本和作品链接',async()=>{
  const a=await activate(1),b=await activate(2)
  const save=data=>as(1,a.cookie,'save',data)
  const taste={kind:'taste',id:'taste1',likes:['重生'],avoid:['甜宠'],skip:['f7576818518012726296'],source:'f',finished:false,couple:true}
  const book={id,kind:'book',title:'小岛日记',type:'小说',state:'想看',author:'试读',fictionId:'f7123456789012345678',
    value:0,total:0,score:0,tags:['重生'],role:'',text:'',date:'2026-01-01',couple:true}
  for(const x of [{...taste,id:'taste2'},{...taste,avoid:['重生']},{...taste,skip:['javascript:1']},{...book,fictionId:'https://example.test/'}]){
    expect((await save(x)).status).toBe(400)
  }
  const saved=await (await save(taste)).json()
  expect(saved).toMatchObject({rev:1,owner:1,source:'f',skip:taste.skip})
  expect((await save({...saved,finished:true})).status).toBe(200)
  expect((await save(saved)).status).toBe(409)
  expect((await save(book)).status).toBe(200)
  const items=(await snapshot(a)).items
  expect(items.find(x=>x.kind==='taste')).toMatchObject({rev:2,finished:true})
  expect(items.find(x=>x.kind==='book')).toMatchObject({fictionId:book.fictionId,author:book.author})
  expect((await snapshot(b)).items).toEqual([])
})
test('所有图鉴收藏只属于当前身份，拒绝重复、负数和未知品种',async()=>{
  const a=await activate(1),b=await activate(2)
  const likes=Array.from({length:breedCount},(_,i)=>i)
  const profile={id:'prefs1',kind:'prefs',face:'white',name:'晴晴',letter:'私密信',since:'2024-09-23',likes}
  expect((await as(1,a.cookie,'save',profile)).status).toBe(200)
  expect((await snapshot(a)).items.find(r=>r.kind==='prefs').likes).toEqual(likes)
  expect((await snapshot(b)).items).toEqual([])
  for(const invalid of [[0,0],[-1],[breedCount],[1.5],['1']]){
    expect((await as(1,a.cookie,'save',{...profile,likes:invalid})).status).toBe(400)
  }
  expect((await snapshot(a)).items.find(r=>r.kind==='prefs').likes).toEqual(likes)
})
