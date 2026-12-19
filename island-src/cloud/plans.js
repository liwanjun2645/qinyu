import {identifier,unpack} from './records.js'

export const serverDay=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
const day=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
const capId=/^cap[a-f0-9]{32}$/
const text=(s,n)=>typeof s==='string'&&s.length<=n
const categories=['约会','旅行','美食','日常','成长','其他']

// Separate table: pre-v1.5 diary clients and generic record reads never see
// sealed payloads. No changes to members, stored albums or existing records.
export async function initCapsules(db,q){
  if(await q("SELECT name FROM sqlite_master WHERE type='table' AND name='qy_capsules'").first())return
  await db.batch([
    q('CREATE TABLE IF NOT EXISTS qy_capsules(id TEXT PRIMARY KEY,owner INTEGER NOT NULL,shared INTEGER NOT NULL,title TEXT NOT NULL,day TEXT NOT NULL,created INTEGER NOT NULL,contents TEXT NOT NULL,seen1 INTEGER,seen2 INTEGER)'),
    q("CREATE TRIGGER IF NOT EXISTS cap_create AFTER INSERT ON qy_capsules BEGIN UPDATE qy_pictures SET staged=0 WHERE parent=NEW.id AND owner=NEW.owner AND id IN (SELECT value FROM json_each(NEW.contents,'$.photos')); UPDATE qy_clock SET version=version+1 WHERE id=NEW.owner OR NEW.shared=1; END"),
    q('CREATE TRIGGER IF NOT EXISTS cap_erase AFTER DELETE ON qy_capsules BEGIN DELETE FROM qy_pictures WHERE parent=OLD.id AND owner=OLD.owner; UPDATE qy_clock SET version=version+1 WHERE id=OLD.owner OR OLD.shared=1; END'),
    ...[1,2].map(n=>q('CREATE TRIGGER IF NOT EXISTS cap_read'+n+' AFTER UPDATE OF seen'+n+' ON qy_capsules BEGIN UPDATE qy_clock SET version=version+1 WHERE id='+n+'; END'))
  ])
}

// Keep the gate in SQL. Both a due date and an explicit open by this reader
// are required. The clock, identity and access scope are all server values.
const seen=slot=>slot===1?'seen1':'seen2'
export function capsules(q,slot,today,id){
  const col=seen(slot)
  const sql='SELECT id,owner,shared,title,day,created,'+col+' AS opened,CASE WHEN day<=? AND '+col+' IS NOT NULL THEN contents END AS payload FROM qy_capsules WHERE (owner=? OR shared=1)'
  return id?q(sql+' AND id=?',today,slot,id):q(sql+' ORDER BY created DESC',today,slot)
}
export function describe(r,slot,today){
  const body=r.payload?JSON.parse(r.payload):null
  return {kind:'capsule',id:r.id,title:r.title,date:r.day,created:r.created,owner:r.owner,couple:!!r.shared,
    readonly:r.owner!==slot,ready:r.day<=today,opened:body?r.opened:null,
    ...(body?{text:body.text,photos:body.photos.map(id=>({id}))}:{})}
}
export function capsulePhoto(q,slot,parent,id){
  return q("SELECT p.photo FROM qy_pictures p JOIN qy_capsules c ON c.id=p.parent AND c.owner=p.owner WHERE p.id=? AND c.id=? AND (c.owner=? OR c.shared=1) AND c.day<=? AND c."+seen(slot)+" IS NOT NULL AND p.staged=0 AND p.id IN (SELECT value FROM json_each(c.contents,'$.photos'))",id,parent,slot,serverDay()).first()
}

export async function plans(path,slot,{read,q,reply,fail}){
  const r=await read()
  const {id,rev=0,title,date}=r
  const today=serverDay(),now=Date.now()
  if(typeof id!=='string')return fail(400,'invalid')
  if(path==='wish'||path==='fulfill'){
    if(!identifier.test(id)||!Number.isSafeInteger(rev)||rev<0)return fail(400,'invalid')
    const ret=' RETURNING id,owner,kind,rev,data,updated'
    let row
    if(path==='fulfill'){
      if(typeof r.done!=='boolean')return fail(400,'invalid')
      row=await q("UPDATE qy_records SET data=json_set(data,'$.doneOn',?,'$.by',?),updated=?,rev=rev+1 WHERE kind='wish' AND shared=1 AND id=? AND rev=?"+ret,r.done?today:null,r.done?slot:null,now,id,rev).first()
    }else{
      if(!text(title,60)||!title.trim()||!text(r.text,500)||!categories.includes(r.category)||(date!==''&&!day(date)))return fail(400,'invalid')
      const data=JSON.stringify({title:title.trim(),category:r.category,text:r.text.trim(),date,couple:true})
      // Only the author edits wording. Editing never resets a completion.
      row=rev?await q("UPDATE qy_records SET data=json_patch(data,?),updated=?,rev=rev+1 WHERE kind='wish' AND id=? AND owner=? AND rev=?"+ret,data,now,id,slot,rev).first():
        await q("INSERT OR IGNORE INTO qy_records(id,owner,kind,data,shared,updated) VALUES (?,?,'wish',?,1,?)"+ret,id,slot,data,now).first()
    }
    return row?reply(unpack(row,slot)):fail(409,'planConflict')
  }
  if(!capId.test(id))return fail(400,'invalid')
  if(path==='seal'){
    if(!day(date)||date<=today)return fail(400,'future')
    if(!text(title,60)||!title.trim()||!text(r.text,4000)||!Array.isArray(r.photos)||r.photos.length>3||(!r.text.trim()&&!r.photos.length))return fail(400,'invalid')
    const ids=r.photos.map(p=>p?.id)
    if(!ids.every(s=>typeof s==='string'&&identifier.test(s))||new Set(ids).size!==ids.length)return fail(400,'invalid')
    const contents=JSON.stringify({text:r.text.trim(),photos:ids})
    const result=await q("INSERT OR IGNORE INTO qy_capsules(id,owner,shared,title,day,created,contents) SELECT ?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM qy_pictures WHERE parent=? AND owner=? AND staged=1 AND id IN (SELECT value FROM json_each(?,'$.photos')))=? RETURNING id",
      id,slot,r.couple===true?1:0,title.trim(),date,now,contents,id,slot,contents,ids.length).first()
    if(!result)return fail(409,'planConflict')
  }else if(path==='unseal'){
    const col=seen(slot)
    const opened=await q('UPDATE qy_capsules SET '+col+'=? WHERE id=? AND (owner=? OR shared=1) AND day<=? AND '+col+' IS NULL RETURNING id',now,id,slot,today).first()
    if(!opened){
      const old=await capsules(q,slot,today,id).first()
      if(!old)return fail(404,'missingCapsule')
      if(!old.payload)return fail(403,'early')
      return reply(describe(old,slot,today))
    }
  }else if(path==='discard'){
    const result=await q('DELETE FROM qy_capsules WHERE id=? AND owner=? RETURNING id',id,slot).first()
    return result?reply({ok:true}):fail(404,'missingCapsule')
  }else return fail(404,'missing')
  const item=await capsules(q,slot,today,id).first()
  return item?reply(describe(item,slot,today)):fail(404,'missingCapsule')
}
