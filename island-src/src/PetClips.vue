<script setup>
import {ref,computed,watch,nextTick,onMounted,onBeforeUnmount} from 'vue'
import {Play,Heart,ChevronUp,ChevronDown,X,ChevronRight} from 'lucide-vue-next'
import {photo} from './pets'
const props=defineProps({start:Object,sequence:Array,busy:Boolean,likes:Array})
const emit=defineEmits(['back','like','detail'])
const items=[...props.sequence]
const pos=ref(Math.max(0,items.indexOf(props.start)))
const pet=computed(()=>items[pos.value])
const liked=computed(()=>props.likes.includes(pet.value.id))
const player=ref(),paused=ref(true),failed=ref(false),progress=ref(0)
function shift(step){
  if(items.length<2)return
  pos.value=(pos.value+step+items.length)%items.length
}
function toggle(){
  const el=player.value
  if(!el)return
  if(failed.value){failed.value=false;el.load()}
  if(el.paused)el.play().catch(()=>{paused.value=true})
  else el.pause()
}
function visibility(){if(document.hidden)player.value?.pause()}
function key(e){
  if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();shift(e.key==='ArrowUp'?-1:1)}
}
let start=0
function swipe(e){
  const dy=e.changedTouches[0].clientY-start
  if(Math.abs(dy)>44)shift(dy>0?-1:1)
}
watch(pos,async()=>{
  failed.value=false;paused.value=true;progress.value=0
  await nextTick()
  if(player.value?.paused)toggle()
})
onMounted(()=>{
  document.addEventListener('visibilitychange',visibility)
  window.addEventListener('keydown',key)
})
onBeforeUnmount(()=>{
  document.removeEventListener('visibilitychange',visibility)
  window.removeEventListener('keydown',key)
})
</script>
<template>
<div class="z-clips" @touchstart.passive="start=$event.touches[0].clientY" @touchend.passive="swipe">
  <div class="z-reel">
    <video ref="player" :key="pet.id" playsinline webkit-playsinline muted loop autoplay
      :src="'/pets/'+pet.id+'.mp4'" :poster="photo(pet)" :aria-label="pet.name+'短片'"
      @play="paused=false" @pause="paused=true" @error="failed=true" @timeupdate="progress=$event.target.currentTime/$event.target.duration||0"/>
    <button class="z-surface" :aria-label="failed?'重试':paused?'播放短片':'暂停短片'" @click="toggle">
      <span v-if="failed">短片未加载，点此重试</span><Play v-else-if="paused" :size="52" fill="white"/>
    </button>
    <div class="z-head"><button @click="emit('back')" aria-label="关闭短片"><X/></button><b>小岛放映室</b><span>{{pos+1}} / {{items.length}}</span></div>
    <div class="z-rail">
      <button v-if="items.length>1" @click="shift(-1)" aria-label="上一条短片"><ChevronUp/></button>
      <button :aria-pressed="liked" :aria-label="liked?'取消收藏':'收藏品种'" :disabled="busy" @click="emit('like',pet)"><Heart :fill="liked?'#ff6f82':'none'"/></button>
      <button v-if="items.length>1" @click="shift(1)" aria-label="下一条短片"><ChevronDown/></button>
    </div>
    <button class="z-caption" @click="emit('detail',pet)">
      <img :src="photo(pet)" alt=""><span><b>{{pet.name}} <ChevronRight :size="18"/></b>{{pet.illustrative?'外形示意 · ':''}}{{pet.tags.join(' · ')}}</span>
    </button>
    <div class="z-track"><span :style="{transform:'scaleX('+progress+')'}"/></div>
  </div>
</div>
</template>
