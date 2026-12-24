import {breedCount} from '../src/breedCount.js'
// Project client data onto an explicit schema. Ownership, revisions, sharing,
// and image URLs are never taken from the browser's view of a record.
import {bookURL,sources,topics} from '../src/fiction.js'
export const identifier=/^[0-9a-f]{32}$/
const date=d=>typeof d==='string'&&/^(19|20|21)\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
const text=(s,n,required=false)=>typeof s==='string'&&s.length<=n&&(!required||!!s.trim())
const number=n=>Number.isInteger(n)&&n>=0&&n<=999999
const unique=(a,n)=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length
export function validate(r){
  const {kind,title,date:day}=r
  if(kind==='taste'){
    const validList=values=>unique(values,topics.length)&&values.every(t=>topics.includes(t))
    if(!validList(r.likes)||!validList(r.avoid)||r.likes.some(t=>r.avoid.includes(t)))return
    if(!['first','all',...Object.keys(sources)].includes(r.source)||typeof r.finished!=='boolean')return
    if(!unique(r.skip,750)||!r.skip.every(id=>bookURL(id)))return
    return {likes:r.likes,avoid:r.avoid,source:r.source,finished:r.finished,skip:r.skip}
  }
  if(kind==='prefs'){
    if(!text(r.name,12,true)||!date(r.since)||r.since>new Date(Date.now()+28800000).toISOString().slice(0,10)||!text(r.letter,1800,true))return
    if(!['white','gold','cat','kitten'].includes(r.face))return
    if(!unique(r.likes,breedCount)||!r.likes.every(i=>number(i)&&i<breedCount))return
    return {name:r.name,since:r.since,letter:r.letter,face:r.face,likes:r.likes,dateChosen:true,samples:false}
  }
  if(!date(day))return
  if(kind==='entry'){
    if(!text(r.text,5000)||!text(r.location,90)||!text(r.recipe,500)||!['','开心','平静','感动','疲惫','难过'].includes(r.mood))return
    if(!Array.isArray(r.photos)||!r.photos.every(p=>typeof p?.id==='string'&&identifier.test(p.id))||!unique(r.photos.map(p=>p.id),9))return
    if(!r.text.trim()&&!r.mood&&!r.photos.length)return
    return {date:day,text:r.text,mood:r.mood,location:r.location,recipe:r.recipe,couple:r.couple===true,photos:r.photos.map(p=>({id:p.id,favorite:p.favorite===true}))}
  }
  if(!text(title,90,true))return
  if(kind==='event'&&['生日','纪念日','相识','约会','其他'].includes(r.category))
    return {date:day,title,category:r.category,repeat:r.repeat===true,couple:r.couple===true}
  if(kind==='book'){
    if(!['影视','综艺','小说','漫剧'].includes(r.type)||!['想看','在看','看完','搁置'].includes(r.state))return
    if(!number(r.value)||!number(r.total)||(r.total&&r.total<r.value)||!number(r.score)||r.score>5)return
    if(!unique(r.tags,10)||!r.tags.every(t=>text(t,16,true))||!text(r.role,90)||!text(r.text,5000))return
    const data={date:day,title,type:r.type,state:r.state,score:r.score,total:r.total,value:r.value,tags:r.tags,role:r.role,text:r.text}
    if(r.type==='小说'){
      if(r.fictionId&&!bookURL(r.fictionId))return
      if(r.author&&!text(r.author,60))return
      if(r.fictionId)data.fictionId=r.fictionId
      if(r.author)data.author=r.author
    }
    return data
  }
}

export function unpack(row,slot){
  const result={...JSON.parse(row.data),id:row.id,kind:row.kind,rev:row.rev,updated:row.updated,owner:row.owner,readonly:row.owner!==slot}
  if(result.readonly&&result.photos)for(const photo of result.photos)photo.favorite=false
  return result
}

export async function records(path,method,slot,req,{q,fail,reply,headers,read,capsulePhoto}){
  const picture=path.match(/^picture\/((?:cap)?[a-f0-9]{32})\/([a-f0-9]{32})$/)
  if(picture){
    const [,parent,id]=picture
    if(method==='GET'){
      // The parent must still be visible and reference this exact picture.
      const row=parent.startsWith('cap')?await capsulePhoto(q,slot,parent,id):
        await q("SELECT p.photo FROM qy_pictures p JOIN qy_records r ON p.parent=r.id AND p.owner=r.owner WHERE p.id=? AND p.parent=? AND (r.owner=? OR r.shared=1) AND EXISTS (SELECT 1 FROM json_each(r.data,'$.photos') WHERE json_extract(value,'$.id')=p.id)",id,parent,slot).first()
      return row?new Response(new Uint8Array(row.photo),{headers:{...headers,'Content-Type':'image/jpeg'}}):fail(404,'missing')
    }
    if(method==='PUT'){
      const size=Number(req.headers.get('Content-Length'))
      if(!Number.isInteger(size)||size<5||size>1400000)return fail(413,'large')
      if(req.headers.get('Content-Type')!=='image/jpeg')return fail(415,'invalid')
      const buf=await req.arrayBuffer(),b=new Uint8Array(buf)
      if(b.length!==size||b[0]!==255||b[1]!==216||b[2]!==255||b[size-2]!==255||b[size-1]!==217)return fail(415,'invalid')
      // Staged uploads stay unreadable until the diary is committed.
      await q('DELETE FROM qy_pictures WHERE staged=1 AND created<?',Date.now()-86400000).run()
      await q('INSERT OR IGNORE INTO qy_pictures(id,parent,owner,photo,created) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM qy_pictures WHERE owner=?)<160',id,parent,slot,buf,Date.now(),slot).run()
      return await q('SELECT id FROM qy_pictures WHERE id=? AND parent=? AND owner=?',id,parent,slot).first()?reply({id}):fail(409,'photoLimit')
    }
  }
  if(path==='save'&&method==='POST'){
    const r=await read()
    const data=validate(r)
    const {id,rev=0,kind}=r
    const singleton=kind==='prefs'||kind==='taste'
    if(!data||!number(rev)||typeof id!=='string'||(singleton?id!==kind+slot:!identifier.test(id)))return fail(400,'invalid')
    const json=JSON.stringify(data),changed=Date.now()
    const photos=data.photos||[]
    // Checking that every attachment belongs to this author and this entry
    // is part of the same write. An outdated edit cannot replace a newer one.
    const check="(SELECT COUNT(*) FROM qy_pictures WHERE owner=? AND parent=? AND id IN (SELECT json_extract(value,'$.id') FROM json_each(?,'$.photos')))=?"
    const args=[slot,id,json,photos.length]
    const returning=' RETURNING id,kind,owner,data,rev,updated'
    const write=rev?
      q('UPDATE qy_records SET data=?,shared=?,updated=?,rev=rev+1 WHERE id=? AND owner=? AND rev=? AND kind=? AND '+check+returning,json,data.couple?1:0,changed,id,slot,rev,kind,...args):
      q('INSERT OR IGNORE INTO qy_records(id,owner,kind,data,shared,updated) SELECT ?,?,?,?,?,? WHERE '+check+returning,id,slot,kind,json,data.couple?1:0,changed,...args)
    const row=await write.first()
    if(!row)return fail(409,'conflict')
    return reply(unpack(row,slot))
  }
  if(path==='remove'&&method==='POST'){
    const {id,rev}=await read()
    if(typeof id!=='string'||!identifier.test(id)||!number(rev))return fail(400,'invalid')
    const ok=await q('DELETE FROM qy_records WHERE id=? AND owner=? AND rev=? RETURNING id',id,slot,rev).first()
    return ok?reply({ok:true}):fail(409,'conflict')
  }
  if(path==='send'&&method==='POST'){
    const {text:note,id}=await read()
    if(!text(note,800,true)||typeof id!=='string'||!identifier.test(id))return fail(400,'invalid')
    await q('INSERT OR IGNORE INTO qy_letters(id,owner,message,created) VALUES (?,?,?,?)',id,slot,note.trim(),Date.now()).run()
    return reply({ok:true})
  }
  if(path==='read'&&method==='POST'){
    const {ids}=await read()
    if(!unique(ids,500)||!ids.every(id=>typeof id==='string'&&identifier.test(id)))return fail(400,'invalid')
    await q('UPDATE qy_letters SET opened=? WHERE owner<>? AND opened IS NULL AND id IN (SELECT value FROM json_each(?))',Date.now(),slot,JSON.stringify(ids)).run()
    return reply({ok:true})
  }
  if(path==='recall'&&method==='POST'){
    const {id}=await read()
    if(typeof id!=='string'||!identifier.test(id))return fail(400,'invalid')
    await q('DELETE FROM qy_letters WHERE owner=? AND id=?',slot,id).run()
    return reply({ok:true})
  }
  return fail(404,'missing')
}
