import {computed,onBeforeUnmount,onMounted,ref,shallowRef} from 'vue'
import {zipSync} from 'fflate'
import {today} from './model'

// The photo store is separate from the device's soundtrack library.
// A local photo never leaves this browser until its owner asks to share it.
function localStore(operation){
  return new Promise((resolve,reject)=>{
    if(!window.indexedDB)return reject(Error('无法使用本机存储，请用普通浏览模式打开。'))
    const req=window.indexedDB.open('qingyu-music',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id'})
    req.onerror=()=>reject(Error('无法打开本机相册。'))
    req.onsuccess=()=>{
      const db=req.result
      const tx=db.transaction('photos','readwrite')
      tx.onabort=()=>{db.close();reject(Error('保存失败，请检查浏览器的可用空间。'))}
      const task=operation(tx.objectStore('photos'))
      tx.oncomplete=()=>{db.close();resolve(task.result)}
    }
  })
}
// No music files, listening history or search terms go into the shared D1 album.
export function soundStore(action,record){
  return new Promise((resolve,reject)=>{
    const req=window.indexedDB.open('qingyu-soundtracks',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('tracks',{keyPath:'id'})
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const db=req.result
      try{
        const tx=db.transaction('tracks',action==='list'?'readonly':'readwrite'),store=tx.objectStore('tracks')
        const job=action==='list'?store.getAll():action==='drop'?store.delete(record):store.put(record)
        tx.oncomplete=()=>resolve(job.result)
        tx.onabort=()=>reject(tx.error)
      }catch(e){reject(e)}finally{db.close()}
    }
  })
}
export async function wallPhoto(file){
  if(file.size>30*1024*1024)throw Error('单张照片不能超过 30 MB。')
  const img=new Image(),url=URL.createObjectURL(file)
  const canvas=document.createElement('canvas')
  try{
    await new Promise((resolve,reject)=>{
      img.onload=resolve
      img.onerror=()=>reject(Error('照片无法读取，请换用 JPG 或 PNG。'))
      img.src=url
    })
    // Re-encode pixels on the device to drop EXIF, names and GPS information.
    for(const [max,quality] of [[1920,.88],[1600,.8],[1280,.74]]){
      const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight))
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
      canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='white'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.drawImage(img,0,0,canvas.width,canvas.height)
      const photo=await new Promise(res=>canvas.toBlob(res,'image/jpeg',quality))
      if(photo&&photo.size<=1400000){
        const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
        return {id,created:Date.now(),photo}
      }
    }
    throw Error('照片太大，请换一张。')
  }finally{
    canvas.width=canvas.height=1
    URL.revokeObjectURL(url)
  }
}

let catalog
export function loadNovels(){
  if(!catalog)catalog=fetch('/novels.json',{credentials:'omit',redirect:'error'}).then(async r=>{
    if(!r.ok)throw Error('catalog')
    const data=await r.json()
    if(!data.books?.length)throw Error('catalog')
    return data
  }).catch(e=>{catalog=null;throw e})
  return catalog
}
export async function request(path,method='GET',body,jpeg=false,extra={},signal){
  const ctrl=new AbortController(),limit=setTimeout(()=>ctrl.abort(),30000)
  const cancel=()=>ctrl.abort()
  signal?.addEventListener('abort',cancel,{once:true})
  try{
    const r=await fetch('/wall/'+path,{method,body,credentials:'same-origin',redirect:'error',
      signal:ctrl.signal,cache:'no-store',headers:{'X-Qingyu':'wall',...extra}})
    if(jpeg && r.ok && r.headers.get('content-type')?.includes('image/jpeg'))return await r.blob()
    if(!r.headers.get('content-type')?.includes('application/json'))throw Error('unbound')
    const data=await r.json()
    if(!r.ok)throw Error(data.error)
    return data
  }finally{clearTimeout(limit);signal?.removeEventListener('abort',cancel)}
}
export function useWall(){
  const local=shallowRef([]),cloud=shallowRef([])
  const connected=ref(false),status=ref('checking'),busy=ref(''),message=ref(''),issue=ref('')
  const saved=ref('')
  const localViews=new Map()
  const pending=computed(()=>local.value.filter(p=>!cloud.value.some(c=>c.id===p.id)))
  const photos=computed(()=>[...pending.value,...cloud.value].sort((a,b)=>b.created-a.created))
  let alive=true,timer,version=0
  const clearBackup=()=>{if(saved.value)URL.revokeObjectURL(saved.value);saved.value=''}
  function invalidate(){
    connected.value=false
    cloud.value=[]
    clearBackup()
  }
  function explain(e){
    if(e.message==='denied'){invalidate();status.value='locked'}
    return ({denied:'相册码无效或连接已过期，请重新连接。',unbound:'云相册尚未绑定，照片可先存本机。',
      full:'云相册已满，请先备份后整理。',large:'照片过大。',invalid:'请上传有效的 JPEG 照片。',
      missing:'这张照片已移除，请刷新。'})[e.message]||'同步失败，请检查网络后重试。'
  }
  async function refresh(check=false){
    if(busy.value)return
    const batch=++version
    try{
      if(check||!connected.value){
        const info=await request('status')
        if(!alive||batch!==version)return
        if(!info.connected){invalidate();status.value=info.configured===false?'unbound':'locked';return}
      }
      const {items}=await request('photos')
      if(!alive||batch!==version)return
      cloud.value=items.map(p=>({...p,remote:true,url:'/wall/photos/'+p.id}))
      connected.value=true
      status.value='ready'
    }catch(e){
      if(!alive||batch!==version)return
      if(e.message==='denied'){invalidate();status.value='locked'}
      else status.value=e.message==='unbound'?'unbound':'offline'
    }
  }
  function showLocal(item){
    if(!alive)return
    const url=URL.createObjectURL(item.photo)
    localViews.set(item.id,url)
    local.value=[{...item,url},...local.value]
  }
  async function removeLocal(id){
    await localStore(store=>store.delete(id))
    local.value=local.value.filter(p=>p.id!==id)
    const url=localViews.get(id)
    if(url)URL.revokeObjectURL(url)
    localViews.delete(id)
  }
  function begin(label){
    ++version
    busy.value=label
    issue.value=message.value=''
    clearBackup()
  }
  async function access(code){
    if(busy.value)return
    begin('连接中')
    const wasConnected=connected.value
    try{
      if(wasConnected){
        await request('logout','POST')
        invalidate()
        status.value='locked'
        message.value='这台设备已退出共享相册'
      }else{
        await request('login','POST',code.trim().toLowerCase())
        busy.value=''
        await refresh(true)
        if(connected.value)message.value='已连接。之后添加的照片会自动同步。'
        else issue.value='连接未完成，请允许本站使用 Cookie 后重试。'
      }
    }catch(e){issue.value=explain(e)}
    finally{busy.value=''}
  }
  async function transfer(item){
    const result=await request('photos/'+item.id,'PUT',item.photo)
    if(result.id!==item.id)throw Error('invalid')
    cloud.value=[{...result,remote:true,url:'/wall/photos/'+item.id},...cloud.value.filter(p=>p.id!==item.id)]
    await removeLocal(item.id)
  }
  async function add(files,share){
    if(!files.length||busy.value)return
    if(files.length>9){issue.value='每次最多选 9 张照片。';return}
    let n=0,uploaded=0
    begin('准备照片')
    for(const [i,file] of files.entries()){
      if(!alive)break
      busy.value='添加 '+(i+1)+' / '+files.length
      try{
        const item=await wallPhoto(file)
        await localStore(store=>store.put(item))
        showLocal(item)
        n++
        if(share&&connected.value){
          try{await transfer(item);uploaded++}
          catch(e){issue.value=explain(e);if(e.message!=='denied')status.value='offline'}
        }
      }catch(e){issue.value=e.message}
    }
    busy.value=''
    if(n)message.value=[uploaded?'已同步 '+uploaded+' 张':'',n>uploaded?'仅本机 '+(n-uploaded)+' 张':''].filter(Boolean).join(' · ')
  }
  async function sendLocal(){
    if(!connected.value||busy.value||!pending.value.length)return
    const batch=pending.value
    if(!confirm('把本机的 '+batch.length+' 张音乐相册照片同步给另一半？'))return
    begin('正在同步')
    try{
      for(const [i,item] of batch.entries()){
        if(!alive)return
        busy.value='同步 '+(i+1)+' / '+batch.length
        await transfer(item)
      }
      message.value='已同步 '+batch.length+' 张照片'
      status.value='ready'
    }catch(e){issue.value=explain(e)}
    finally{busy.value=''}
  }
  async function remove(item){
    if(!item||busy.value||!confirm(item.remote?'从共享相册中删除这张照片？双方都将无法再看到它。':'从本机删除这张照片？'))return
    begin('正在删除')
    try{
      if(item.remote){
        await request('photos/'+item.id,'DELETE')
        cloud.value=cloud.value.filter(p=>p.id!==item.id)
      }
      if(localViews.has(item.id))await removeLocal(item.id)
      message.value='已删除'
    }catch(e){issue.value=explain(e)}
    finally{busy.value=''}
  }
  async function backup(start){
    if(busy.value||!photos.value.length)return
    begin('整理照片')
    const part=photos.value.slice(start,start+20),files={}
    try{
      for(const [i,p] of part.entries()){
        if(!alive)return
        busy.value='备份 '+(i+1)+' / '+part.length
        const blob=p.remote?await request('photos/'+p.id,'GET',undefined,true):p.photo
        files['Qingyu-'+(start+i+1)+'.jpg']=new Uint8Array(await blob.arrayBuffer())
      }
      if(!alive)return
      saved.value=URL.createObjectURL(new Blob([zipSync(files,{level:0})],{type:'application/zip'}))
    }catch(e){issue.value=explain(e)}
    finally{busy.value=''}
  }
  function visible(){if(document.visibilityState==='visible')refresh(true)}
  onMounted(async()=>{
    if(!window.indexedDB){status.value='unsupported';return}
    document.addEventListener('visibilitychange',visible)
    timer=setInterval(()=>{if(connected.value&&!document.hidden)refresh()},20000)
    refresh(true)
    try{
      const rows=await localStore(store=>store.getAll())
      for(const row of rows)if(!localViews.has(row.id))showLocal(row)
    }catch(e){issue.value=e.message}
  })
  onBeforeUnmount(()=>{
    alive=false
    clearInterval(timer)
    document.removeEventListener('visibilitychange',visible)
    localViews.forEach(url=>URL.revokeObjectURL(url))
    clearBackup()
  })
  return {connected,status,busy,issue,message,photos,pending,saved,clearBackup,add,access,remove,refresh,sendLocal,backup,today}
}
