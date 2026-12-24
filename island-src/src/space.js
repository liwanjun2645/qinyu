import {computed,ref,onMounted,onBeforeUnmount} from 'vue'
import {request,wallPhoto} from './wall'
import {cleanPhotos} from './client'
import {blank,today} from './model'

export const identities=[{name:'小白',face:'white'},{name:'小金毛',face:'gold'}]
const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('')
const newId=()=>hex(crypto.getRandomValues(new Uint8Array(16)))
async function derive(password,salt){
  if(!crypto.subtle)throw Error('请在支持安全连接的系统浏览器里打开晴屿。')
  const encode=s=>new TextEncoder().encode(s)
  const key=await crypto.subtle.importKey('raw',encode(password),'PBKDF2',false,['deriveBits'])
  const proof=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:encode('qingyu/v1/'+salt)},key,256)
  return hex(new Uint8Array(proof))
}
const help={
  future:'请选择北京时间明天或更晚的日期。',early:'还没到开启日，请再等等。',missingCapsule:'这枚胶囊已被移除。',
  planConflict:'内容已变化，或附件已失效。请保留文字后重新打开。',
  badInvite:'邀请码不匹配或已使用，请核对身份。开通过的账户请直接登录。',
  badPassword:'身份或密码不正确，首次使用请先开通。',signedOut:'登录已过期，请重新登录。',slow:'尝试次数过多，请在 10 分钟后再试。',
  changed:'此浏览器的身份已更改，请刷新页面。',conflict:'内容已更新，或照片上传已过期。请复制文字后重新打开记录。',
  unbound:'此站点还没有连接云端。',unavailable:'暂时无法连接云端，请稍后重试。',invalid:'请检查填写的内容和照片格式。',
  photoLimit:'个人相册最多保存 160 张，请先备份后整理。',missing:'该照片已移除或取消分享。',large:'照片太大，请换一张。'
}
function hydrate(row){
  if(row.photos)for(const p of row.photos)p.url='/wall/space/picture/'+row.id+'/'+p.id
  return row
}
export function useSpace({rows,modal,busy,draft,viewer,problem,working,toast,release,reset}){
  const slot=ref(0),people=ref([]),letters=ref([]),offline=ref(false),checking=ref(false),serverDay=ref(today())
  const unread=computed(()=>letters.value.filter(m=>m.owner!==slot.value&&!m.opened))
  const partner=computed(()=>people.value.find(p=>p.slot!==slot.value))
  const defaults=computed(()=>slot.value?{...blank('prefs'),id:'prefs'+slot.value,...identities[slot.value-1],likes:[],samples:false,since:'2024-09-23'}:blank('prefs'))
  let version=null,alive=true,seq=0,timer
  const rowIds=new WeakMap(),pictureIds=new WeakMap()
  function clear(entering=false){
    ++seq
    release()
    draft.value=null
    viewer.value=null
    modal.value=''
    problem.value=''
    working.value=''
    reset(entering)
    cleanPhotos([])
    rows.value=[]
    people.value=[]
    letters.value=[]
    slot.value=0
    offline.value=false
    version=null
  }
  async function api(path,method='GET',body,jpeg=false){
    try{
      const headers={'X-Qy-Slot':String(slot.value)}
      if(path==='status'&&version!==null)headers['X-Qy-Version']=slot.value+'-'+version
      return await request('space/'+path,method,body instanceof Blob?body:body&&JSON.stringify(body),jpeg,headers)
    }catch(e){
      if(e.message==='changed'||e.message==='signedOut'){clear();toast(help[e.message])}
      if(['conflict','missingCapsule','planConflict','early'].includes(e.message)){
        version=null
        setTimeout(()=>{if(alive&&slot.value)sync()},0)
      }
      throw Error(help[e.message]||'网络连接中断，请检查网络后重试。')
    }
  }
  function receive(data){
    if(data.unchanged)return
    if(data.slot!==slot.value){
      if(slot.value){clear();toast('登录状态已更改，请重新打开个人空间。');return}
      if(!data.slot)return
      clear(true)
      slot.value=data.slot
    }
    if(!slot.value)return
    people.value=data.people.map(p=>({...p,name:p.name||identities[p.slot-1].name,face:p.face||identities[p.slot-1].face}))
    letters.value=data.letters
    serverDay.value=data.today||today()
    rows.value=data.items.map(hydrate)
    version=data.version
    if(viewer.value){
      const v=viewer.value
      const existing=new Set(rows.value.flatMap(r=>(r.photos||[]).map(p=>p.id)))
      if(v.sequence.some(({r,i})=>!existing.has(r.photos[i].id)))viewer.value=null
    }
    if(['detail','plan'].includes(modal.value)){
      const updated=rows.value.find(r=>r.id===draft.value.id)
      if(!updated){draft.value=null;modal.value=''}
      else draft.value=updated
    }
  }
  async function sync(initial=false){
    if(busy.value||!alive)return
    const stamp=++seq
    if(initial)checking.value=true
    try{
      const data=await api('status')
      if(stamp!==seq||busy.value||!alive)return
      offline.value=false
      if(!slot.value&&data.slot&&(rows.value.length||draft.value)){
        toast('检测到已登录账户，请先备份临时内容再刷新。')
        return
      }
      receive(data)
    }catch{if(stamp===seq)offline.value=true}
    finally{checking.value=false}
  }
  async function enter({identity,password,invite}){
    if(busy.value)return
    if(rows.value.length&&!confirm('登录后本次体验内容会清空，不会自动上传。需要保留请先取消并备份。继续吗？'))return
    busy.value=true;problem.value=''
    ++seq
    try{
      const status=await api('status')
      if(!status.slot){
        const proof=await derive(password,status.salts[identity-1])
        await api('enter','POST',{slot:identity,proof,invite})
      }
      const data=await api('status')
      if(!data.slot)throw Error('账户已验证，请允许浏览器使用 Cookie 后登录。')
      receive(data)
      toast('欢迎回来，'+people.value[slot.value-1].name)
    }catch(e){problem.value=e.message}
    finally{busy.value=false}
  }
  async function logout(){
    if(busy.value||!confirm('退出个人空间？云端记录会保留，音乐相册需在相册内单独退出。'))return
    ++seq
    busy.value=true;problem.value=''
    try{await api('logout','POST');clear();toast('已退出个人空间')}
    catch(e){problem.value=e.message}
    finally{busy.value=false}
  }
  async function persist(row){
    if(row.readonly)throw Error('只有作者可以修改。')
    ++seq
    const id=row.id||rowIds.get(row)||((row.kind==='capsule'?'cap':'')+newId())
    rowIds.set(row,id)
    const data={...row,id}
    if(row.photos){
      data.photos=[]
      for(const [i,p] of row.photos.entries()){
        let photo=p.id
        if(p.file){
          working.value='上传照片 '+(i+1)+' / '+row.photos.length
          const converted=await wallPhoto(p.file)
          photo=pictureIds.get(p)||converted.id
          pictureIds.set(p,photo)
          await api('picture/'+id+'/'+photo,'PUT',converted.photo)
        }
        data.photos.push({id:photo,favorite:!!p.favorite})
      }
    }
    working.value='保存中…'
    return hydrate(await api(row.kind==='capsule'?'seal':row.kind==='wish'?'wish':'save','POST',data))
  }
  const erase=row=>{++seq;return api(row.kind==='capsule'?'discard':'remove','POST',{id:row.id,rev:row.rev})}
  async function act(row){
    ++seq
    return row.kind==='wish'?await api('fulfill','POST',{id:row.id,rev:row.rev,done:!row.doneOn}):hydrate(await api('unseal','POST',{id:row.id}))
  }
  const image=(r,p)=>api('picture/'+r.id+'/'+p.id,'GET',undefined,true)
  async function letter(action,args){
    if(busy.value)return false
    ++seq
    busy.value=true;problem.value=''
    try{
      await api(action,'POST',args)
      version=null
      try{receive(await api('status'));offline.value=false}catch{offline.value=true}
      return true
    }catch(e){problem.value=e.message;return false}
    finally{busy.value=false}
  }
  const send=(id,text)=>letter('send',{id,text})
  async function read(){
    if(unread.value.length)await letter('read',{ids:unread.value.slice(0,500).map(m=>m.id)})
  }
  const recall=id=>confirm('从你们的信箱里撤回这条悄悄话？')&&letter('recall',{id})
  function check(){if(slot.value&&!document.hidden)sync()}
  onMounted(()=>{
    if(!window.isSecureContext)return
    sync(true)
    timer=setInterval(check,20000)
    document.addEventListener('visibilitychange',check)
    window.addEventListener('online',check)
    window.addEventListener('pageshow',check)
  })
  onBeforeUnmount(()=>{
    alive=false
    clearInterval(timer)
    document.removeEventListener('visibilitychange',check)
    window.removeEventListener('online',check)
    window.removeEventListener('pageshow',check)
  })
  return {slot,partner,letters,unread,checking,offline,defaults,sync,enter,logout,persist,erase,image,send,read,recall,newId,act,serverDay}
}
