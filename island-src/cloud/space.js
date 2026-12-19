import {records,unpack,identifier} from './records.js'
import {initCapsules,capsules,describe,serverDay,plans,capsulePhoto} from './plans.js'

const cookie=(sid,age)=>'__Host-qyspace='+sid+'; Secure; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('')

async function init(db,q,token){
  if(await q("SELECT name FROM sqlite_master WHERE type='table' AND name='qy_members'").first())return
  await db.batch([
    q('CREATE TABLE IF NOT EXISTS qy_members(slot INTEGER PRIMARY KEY CHECK(slot IN (1,2)), invite TEXT, salt TEXT NOT NULL, verifier TEXT)'),
    q('INSERT OR IGNORE INTO qy_members(slot,invite,salt) VALUES (1,?,?),(2,?,?)',token(),token(),token(),token()),
    q('CREATE TABLE IF NOT EXISTS qy_logins(sid TEXT PRIMARY KEY,slot INTEGER NOT NULL,expires INTEGER NOT NULL)'),
    q('CREATE TABLE IF NOT EXISTS qy_attempts(key TEXT PRIMARY KEY,n INTEGER,until INTEGER)'),
    q('CREATE TABLE IF NOT EXISTS qy_records(id TEXT PRIMARY KEY,owner INTEGER NOT NULL,kind TEXT NOT NULL,data TEXT NOT NULL,shared INTEGER NOT NULL,updated INTEGER NOT NULL,rev INTEGER NOT NULL DEFAULT 1)'),
    q('CREATE TABLE IF NOT EXISTS qy_pictures(id TEXT PRIMARY KEY,parent TEXT NOT NULL,owner INTEGER NOT NULL,photo BLOB NOT NULL,created INTEGER NOT NULL,staged INTEGER NOT NULL DEFAULT 1)'),
    q('CREATE INDEX IF NOT EXISTS qy_picture_parent ON qy_pictures(parent,owner)'),
    q('CREATE TABLE IF NOT EXISTS qy_letters(id TEXT PRIMARY KEY,owner INTEGER NOT NULL,message TEXT NOT NULL,created INTEGER NOT NULL,opened INTEGER)'),
    q('CREATE TABLE IF NOT EXISTS qy_clock(id INTEGER PRIMARY KEY,version INTEGER NOT NULL)'),
    q('INSERT OR IGNORE INTO qy_clock VALUES (1,0),(2,0)'),
    q('CREATE TRIGGER IF NOT EXISTS qy_lock AFTER UPDATE OF verifier,salt ON qy_members BEGIN DELETE FROM qy_logins WHERE slot=NEW.slot; UPDATE qy_clock SET version=version+1; END'),
    q('CREATE TRIGGER IF NOT EXISTS qy_erase AFTER DELETE ON qy_records BEGIN DELETE FROM qy_pictures WHERE parent=OLD.id AND owner=OLD.owner; END'),
    ...['INSERT','UPDATE'].map(op=>q("CREATE TRIGGER IF NOT EXISTS qy_attach_"+op+" AFTER "+op+" ON qy_records WHEN NEW.kind='entry' BEGIN DELETE FROM qy_pictures WHERE parent=NEW.id AND owner=NEW.owner AND staged=0 AND id NOT IN (SELECT json_extract(value,'$.id') FROM json_each(NEW.data,'$.photos')); UPDATE qy_pictures SET staged=0 WHERE parent=NEW.id AND owner=NEW.owner AND staged=1 AND id IN (SELECT json_extract(value,'$.id') FROM json_each(NEW.data,'$.photos')); END")),
    // A private edit must not even bump the other reader's refresh counter.
    ...['INSERT','UPDATE','DELETE'].map(op=>{
      const row=op==='DELETE'?'OLD':'NEW'
      const condition='id='+row+'.owner OR '+row+".shared=1 OR "+row+".kind='prefs'"+(op==='UPDATE'?' OR OLD.shared=1':'')
      return q('CREATE TRIGGER IF NOT EXISTS bump_records_'+op+' AFTER '+op+' ON qy_records BEGIN UPDATE qy_clock SET version=version+1 WHERE '+condition+'; END')
    }),
    ...['INSERT','UPDATE','DELETE'].map(op=>q('CREATE TRIGGER IF NOT EXISTS bump_letters_'+op+' AFTER '+op+' ON qy_letters BEGIN UPDATE qy_clock SET version=version+1; END'))
  ])
}

// A separate identity is required even when the music album is connected.
// The browser derives a credential with PBKDF2; only its digest is stored.
async function enter({req,q,token,read,reply,fail,now,lifetime}){
  const {slot,proof,invite}=await read()
  if(![1,2].includes(slot)||typeof proof!=='string'||!/^[a-f0-9]{64}$/.test(proof))return fail(400,'invalid')
  const key=await digest(slot+'|'+(req.headers.get('CF-Connecting-IP')||'local'))
  await q('DELETE FROM qy_attempts WHERE until<=?',now).run()
  const tries=await q('INSERT INTO qy_attempts VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1 WHERE n<8 RETURNING n',key,now+600).first()
  if(!tries)return fail(429,'slow')
  const hash=await digest(proof)
  if(invite!==undefined){
    if(typeof invite!=='string'||!identifier.test(invite))return fail(400,'invalid')
    const used=await q('UPDATE qy_members SET verifier=?,invite=NULL WHERE slot=? AND invite=? AND verifier IS NULL RETURNING slot',hash,slot,invite).first()
    if(!used)return fail(401,'badInvite')
  }
  const sid=token()
  const login=await q('INSERT INTO qy_logins SELECT ?,slot,? FROM qy_members WHERE slot=? AND verifier=? RETURNING slot',await digest(sid),now+lifetime,slot,hash).first()
  if(!login)return fail(401,'badPassword')
  await q('DELETE FROM qy_attempts WHERE key=?',key).run()
  await q('DELETE FROM qy_logins WHERE expires<=?',now).run()
  return reply({slot},200,cookie(sid,lifetime))
}

export async function space(req,db,path,helpers){
  const {prepare,reply,fail,token}=helpers
  const q=(sql,...args)=>prepare(db,sql,...args)
  const now=Math.floor(Date.now()/1000)
  const {method}=req
  const read=async()=>{
    if(Number(req.headers.get('Content-Length'))>48000)return {}
    const body=await req.text()
    if(body.length>48000)return {}
    try{return JSON.parse(body)||{}}catch{return {}}
  }
  const context={...helpers,q,req,read,now,db}
  if(path==='status'||path==='enter'){
    await init(db,q,token)
    await initCapsules(db,q)
  }
  const sid=req.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-qyspace=([0-9a-f]{32})(?:;|$)/)?.[1]
  const key=sid&&await digest(sid)
  const slot=key&&(await q('SELECT slot FROM qy_logins WHERE sid=? AND expires>?',key,now).first())?.slot
  if(path==='status'&&method==='GET'){
    if(!slot){
      const salts=(await q('SELECT salt FROM qy_members ORDER BY slot').all()).results.map(item=>item.salt)
      return reply({slot:0,salts})
    }
    const clock=await q('SELECT version FROM qy_clock WHERE id=?',slot).first()
    const today=serverDay()
    const version=clock.version+'.'+today
    if(req.headers.get('X-Qy-Version')===slot+'-'+version)return reply({slot,version,unchanged:true})
    const [sealed,items,letters,people]=await db.batch([
      capsules(q,slot,today),
      q('SELECT id,kind,owner,data,rev,updated FROM qy_records WHERE owner=? OR shared=1 ORDER BY updated DESC',slot),
      q('SELECT id,owner,message,created,opened FROM qy_letters ORDER BY created DESC,id DESC'),
      q("SELECT m.slot, m.verifier IS NOT NULL AS active, json_extract(r.data,'$.name') AS name,json_extract(r.data,'$.face') AS face FROM qy_members m LEFT JOIN qy_records r ON r.id='prefs'||m.slot ORDER BY m.slot")
    ])
    const visible=items.results.map(r=>unpack(r,slot))
    return reply({slot,version,today,people:people.results,items:visible.concat(sealed.results.map(r=>describe(r,slot,today))),letters:letters.results})
  }
  if(path==='enter'&&method==='POST')return slot?fail(409,'changed'):enter(context)
  if(!slot)return fail(401,'signedOut')
  if(method!=='GET'&&req.headers.get('X-Qy-Slot')!==String(slot))return fail(409,'changed')
  if(path==='logout'&&method==='POST'){
    await q('DELETE FROM qy_logins WHERE sid=?',key).run()
    return reply({ok:true},200,cookie('',0))
  }
  if(method==='POST'&&['seal','unseal','discard','wish','fulfill'].includes(path))return plans(path,slot,context)
  return records(path,method,slot,req,{...context,capsulePhoto})
}
