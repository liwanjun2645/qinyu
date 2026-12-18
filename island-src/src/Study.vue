<script setup>
import {computed,ref,nextTick,watch,onMounted,onBeforeUnmount,toRaw} from 'vue'
import {ChevronLeft,BookOpenText,Play,Pause,SkipBack,SkipForward,ListMusic,Repeat1,LoaderCircle} from 'lucide-vue-next'
import {passages,passageAt,lineAt,duration} from './verses'

const props=defineProps({passage:{type:Object,required:true}})
const emit=defineEmits(['leave','choose'])
const track=ref(),paper=ref(),head=ref()
const at=ref(props.passage.start),speed=ref(1),loop=ref(false),translate=ref(false)
const playing=ref(false),loading=ref(false),error=ref(''),hint=ref('')
const current=computed(()=>passages.indexOf(toRaw(props.passage)))
const line=computed(()=>lineAt(props.passage,at.value))
const gloss=computed(()=>props.passage.meanings[Math.floor(line.value/2)])
const pad=v=>String(v).padStart(2,'0')
const clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))
let pending=at.value,frame,hideHint,playId=0,source
const preparing=ref(true)
const oldTitle=document.title

// Load only on entering the reader. A local blob keeps time-based seeking
// available even when the host or a mobile proxy ignores HTTP byte ranges.
async function loadSound(){
  preparing.value=true
  error.value=''
  try{
    const {default:data}=await import('../media/tengwang.mp3?inline')
    if(!track.value)return
    if(!source){
      const raw=atob(data.slice(data.indexOf(',')+1))
      const bytes=new Uint8Array(raw.length)
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
      source=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
    }
    track.value.src=source
  }catch{failed()}
  finally{preparing.value=false}
}
function showHint(value){
  clearTimeout(hideHint)
  hint.value=value
  hideHint=setTimeout(()=>{hint.value=''},1600)
}
function mark(t){
  at.value=t
  const passage=passageAt(t)
  if(toRaw(props.passage)!==passage)emit('choose',passage)
}
// Safari may wait for the first user gesture before it loads metadata.
function ready(){
  const audio=track.value
  if(pending==null || !audio?.readyState)return
  audio.currentTime=pending
  audio.playbackRate=speed.value
  pending=null
}
function seek(t){
  pending=Math.max(0,Math.min(duration,t))
  mark(pending)
  ready()
}
function sync(){
  const audio=track.value
  if(!audio||pending!=null||audio.seeking)return
  const t=audio.currentTime
  const end=passages[current.value+1]?.start??duration
  if(loop.value && playing.value && t>=end){
    seek(props.passage.start)
  }else if(Math.abs(at.value-t)>=.05 || t>=end)mark(Math.min(duration,t))
}
function tick(){
  if(!playing.value)return
  sync()
  frame=requestAnimationFrame(tick)
}
function stopped(){
  cancelAnimationFrame(frame)
  loading.value=false
  playing.value=false
}
function failed(){
  stopped()
  error.value='原声加载失败，点播放重试'
}
async function play(){
  if(preparing.value)return
  const audio=track.value
  const id=++playId
  if(error.value){
    error.value=''
    pending=at.value
    if(!source)await loadSound()
    else audio.load()
    if(error.value||id!==playId)return
  }
  if(at.value>=duration-.02)seek(loop.value?props.passage.start:0)
  loading.value=true
  try{
    ready()
    await audio.play()
  }catch(e){
    if(id===playId && e.name!=='AbortError')failed()
  }
}
function onPlaying(){
  loading.value=false
  playing.value=true
  cancelAnimationFrame(frame)
  tick()
}
function toggle(){
  if(playing.value||loading.value){
    ++playId
    track.value.pause()
    stopped()
  }else play()
}
function ended(){
  stopped()
  if(loop.value){
    seek(props.passage.start)
    play()
  }else mark(duration)
}
function listen(t){
  seek(t)
  if(!playing.value&&!loading.value)play()
}
function switchPart(delta){
  const p=passages[(current.value+delta+passages.length)%passages.length]
  seek(p.start)
}
function cycle(){
  loop.value=!loop.value
  showHint(loop.value?'单段循环':'顺序播放')
}
function changeSpeed(){
  const speeds=[1,1.25,1.5,.75]
  speed.value=speeds[(speeds.indexOf(speed.value)+1)%speeds.length]
  track.value.playbackRate=speed.value
  showHint(speed.value===1?'原速播放':speed.value+' 倍速')
}
function follow(){
  const box=paper.value,item=box?.querySelector('[aria-current=true]')
  if(!item)return
  const top=item.offsetTop,bottom=top+item.offsetHeight
  if(top<box.scrollTop-1||bottom>box.scrollTop+box.clientHeight+1){
    box.scrollTop=top-(box.clientHeight-item.offsetHeight)/2
  }
}
watch([line,()=>props.passage,translate],()=>nextTick(follow))
function key(e){
  if(e.key==='Escape')emit('leave')
  if(e.code==='Space'&&!['BUTTON','INPUT'].includes(e.target.tagName)){
    e.preventDefault()
    toggle()
  }
}
onMounted(()=>{
  document.title='小鸡毛大学习 · 晴屿'
  window.scrollTo(0,0)
  head.value.focus({preventScroll:true})
  window.addEventListener('keydown',key)
  window.addEventListener('resize',follow)
  loadSound()
})
onBeforeUnmount(()=>{
  ++playId
  window.removeEventListener('keydown',key)
  window.removeEventListener('resize',follow)
  track.value.pause()
  if(source)URL.revokeObjectURL(source)
  stopped()
  clearTimeout(hideHint)
  document.title=oldTitle
})
</script>

<template>
  <main class="study">
    <audio ref="track" preload="metadata" playsinline
      @loadedmetadata="ready" @playing="onPlaying" @pause="stopped" @ended="ended"
      @timeupdate="sync" @waiting="loading=playing" @error="failed"/>
    <header class="study-head">
      <button aria-label="返回晴屿" @click="emit('leave')"><ChevronLeft :size="21"/>晴屿</button>
      <h1 ref="head" tabindex="-1">小鸡毛大学习</h1>
      <button class="meaning-btn" :aria-pressed="translate" @click="translate=!translate"><BookOpenText :size="18"/>译文</button>
    </header>
    <article class="reader">
      <div class="collection">
        <div class="painting">
          <h2>{{passage.title}}<span>{{passage.id==='poem'?'全诗':'选读'}}</span></h2>
          <p>唐 · 王勃</p>
        </div>
        <div class="passages" role="group" aria-label="选段">
          <button v-for="(p,i) of passages" :key="p.id" :aria-pressed="passage===p" @click="seek(p.start)">
            <small>0{{i+1}}</small><span>{{p.name}}</span>
            <em v-if="passage===p && playing" aria-label="播放中"><i/><i/><i/><i/></em>
            <time v-else>{{clock(Math.round((passages[i+1]?.start??duration)-p.start))}}</time>
          </button>
        </div>
      </div>
      <section class="poetry" :aria-label="passage.name">
        <div ref="paper" class="paper-scroll" tabindex="0" aria-label="原文，点诗句从这里听">
          <div class="verses" :class="{dense:passage.lines.length>8}">
            <button v-for="([start,text],i) of passage.lines" :key="start" class="verse"
              :aria-current="line===i" @click="listen(start)"><span>{{text}}</span></button>
          </div>
        </div>
        <div v-if="translate" class="gloss">{{gloss}}</div>
      </section>
    </article>
    <footer class="sound">
      <div v-if="error||hint" role="status" class="player-hint">{{error||hint}}</div>
      <div class="scrubber">
        <time>{{clock(at>=duration-.02?Math.round(duration):at)}}</time>
        <input aria-label="朗诵进度" type="range" :max="duration" :value="at" step=".01"
          :aria-valuetext="clock(at)" :style="{'--progress':(100*at/duration)+'%'}"
          @input="seek(Number($event.target.value))">
        <time>{{clock(Math.round(duration))}}</time>
      </div>
      <div class="listening">
        <button :aria-label="loop?'单段循环':'顺序播放'" :aria-pressed="loop" @click="cycle">
          <Repeat1 v-if="loop"/><ListMusic v-else/>
        </button>
        <button aria-label="上一段" @click="switchPart(-1)"><SkipBack fill="currentColor" :size="22"/></button>
        <button class="listen" :disabled="preparing" :aria-label="preparing?'正在加载原声':playing||loading?'暂停':'播放朗诵'" @click="toggle">
          <LoaderCircle v-if="preparing||loading" class="loading" :size="26"/>
          <Pause v-else-if="playing" :size="24" fill="currentColor"/>
          <Play v-else :size="23" fill="currentColor" style="margin-left:3px"/>
        </button>
        <button aria-label="下一段" @click="switchPart(1)"><SkipForward fill="currentColor" :size="22"/></button>
        <button aria-label="切换倍速" class="speed" @click="changeSpeed">{{speed}}×</button>
      </div>
    </footer>
  </main>
</template>

<style src="./study.css"></style>
