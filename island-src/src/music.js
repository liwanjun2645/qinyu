import {onBeforeUnmount,onMounted,ref,shallowRef} from 'vue'
import {soundStore} from './wall'

export const breeze={id:'breeze',title:'海风小调',artist:'晴屿 · 原配乐'}
const online=id=>typeof id==='string'&&/^(?:net-[1-9]\d{0,12}|aud-[a-zA-Z0-9]{4,16})$/.test(id)
export const sourceName=t=>t.id.startsWith('net-')?'网易云音乐':t.id.startsWith('aud-')?'Audius':t.id==='breeze'?'内置':'本机'
export const timeLabel=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0')
export function useMusic(){
  const playing=ref(false),unavailable=ref(false),loading=ref(false)
  const track=shallowRef(breeze),duration=ref(0),position=ref(0),storageNote=ref('')
  const local=shallowRef([]),recent=shallowRef([])
  let audio,objectURL,attempt=0,touched=false,alive=true,timeout
  function warn(){
    storageNote.value='浏览器没有保存本次更改，请检查存储空间或退出无痕模式。'
  }
  function remember(){
    const t=track.value
    if(online(t.id))recent.value=[t,...recent.value.filter(r=>r.id!==t.id)].slice(0,12)
    soundStore('put',{id:'history',last:t.id,recent:recent.value}).catch(warn)
  }
  onMounted(async()=>{
    try{
      const rows=await soundStore('list')
      if(!alive)return
      const saved=rows.find(t=>t.id==='history')
      local.value=[...local.value,...rows.filter(t=>t.file instanceof Blob&&t.id.startsWith('file-')&&!local.value.some(m=>m.id===t.id))]
      if(!touched&&saved){
        recent.value=saved.recent.filter(t=>online(t.id))
        track.value=[...local.value,...recent.value].find(t=>t.id===saved.last)||breeze
      }
    }catch{/* Private browsing can still play a song for the session. */}
  })
  function pause(){
    ++attempt;clearTimeout(timeout)
    audio?.pause()
    playing.value=false;loading.value=false
  }
  function dispose(){
    pause()
    if(audio){
      audio.onplaying=audio.onpause=audio.onerror=audio.onloadedmetadata=audio.ondurationchange=audio.ontimeupdate=audio.onwaiting=null
      audio.removeAttribute('src')
      audio.load()
      audio=null
    }
    if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}
    duration.value=position.value=0
  }
  function fail(){
    dispose()
    unavailable.value=true
  }
  function monitor(){
    clearTimeout(timeout)
    timeout=setTimeout(fail,18000)
    loading.value=true
  }
  async function play(){
    touched=true
    const t=track.value
    unavailable.value=false
    if(!audio){
      if(t.file)objectURL=URL.createObjectURL(t.file)
      const url=objectURL||(online(t.id)?'/wall/music/'+t.id:'/audio/breeze.mp3')
      audio=new Audio(url)
      audio.loop=true
      audio.volume=.55
      const player=audio
      audio.onpause=()=>{if(player!==audio||!player.paused)return;clearTimeout(timeout);playing.value=loading.value=false}
      audio.onwaiting=()=>{if(player===audio&&!player.paused)monitor()}
      audio.onplaying=()=>{
        if(player!==audio||player.paused)return
        clearTimeout(timeout)
        if(!playing.value)remember()
        playing.value=true;loading.value=false
      }
      audio.ontimeupdate=()=>{position.value=player.currentTime||0}
      audio.onloadedmetadata=audio.ondurationchange=()=>{duration.value=Number.isFinite(player.duration)?player.duration:0}
      audio.onerror=()=>{if(player===audio)fail()}
    }
    monitor()
    const stamp=++attempt
    try{await audio.play()}catch{if(stamp===attempt)fail()}
  }
  function select(song){
    if(!song.file&&!online(song.id)&&song.id!==breeze.id)return
    if(track.value.id!==song.id)dispose()
    track.value=song
    if(!playing.value&&!loading.value)play()
  }
  function addFile(file){
    storageNote.value=''
    const id='file-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
    const song={id,title:file.name.replace(/\.[^.]+$/,'')||'本机音乐',artist:'来自我的设备',file}
    local.value=[song,...local.value]
    soundStore('put',song).catch(warn)
    select(song)
  }
  function forget(song){
    touched=true
    if(track.value.id===song.id){
      dispose();track.value=breeze;unavailable.value=false
    }
    if(song.file){
      local.value=local.value.filter(r=>r.id!==song.id)
      soundStore('drop',song.id).catch(warn)
    }
    recent.value=recent.value.filter(r=>r.id!==song.id)
    soundStore('put',{id:'history',last:track.value.id,recent:recent.value}).catch(warn)
  }
  function seek(seconds){
    if(audio&&duration.value>0)audio.currentTime=Math.min(duration.value,Math.max(seconds,0))
  }
  const toggle=()=>playing.value||loading.value?pause():play()
  onBeforeUnmount(()=>{alive=false;dispose()})
  return {playing,unavailable,loading,track,duration,position,play,pause,toggle,select,seek,storageNote,recent,local,addFile,forget}
}
