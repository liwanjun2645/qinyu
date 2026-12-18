<script setup>
import {computed,ref,watch} from 'vue'
import {Heart,Shuffle,CheckCheck,PanelsTopLeft,Mail,ChevronDown} from 'lucide-vue-next'
import {photoUrl} from './model'
import PhotoActions from './PhotoActions.vue'
const props=defineProps({photos:Array})
const emit=defineEmits(['select','make'])
const choosing=ref(false), picks=ref([]), month=ref(''), last=ref('')
const months=computed(()=>[...new Set(props.photos.map(o=>o.r.date.slice(0,7)))])
const shown=computed(()=>props.photos.filter(o=>o.r.date.startsWith(month.value)))
const selected=computed(()=>picks.value.map(id=>props.photos.find(o=>o.p.id===id)).filter(Boolean))
const sections=computed(()=>{
  const groups=[]
  for(const [pos,entry] of shown.value.entries()){
    const key=entry.r.date.slice(0,7)
    if(!groups.length||groups[groups.length-1].key!==key)groups.push({key,items:[]})
    groups[groups.length-1].items.push({...entry,pos})
  }
  return groups
})
watch(()=>props.photos,photos=>{
  if(!months.value.includes(month.value))month.value=''
  picks.value=picks.value.filter(id=>photos.some(o=>o.p.id===id))
  if(!photos.length)choosing.value=false
})
function choose(id,pos){
  if(!choosing.value)return emit('select',shown.value,pos)
  const i=picks.value.indexOf(id)
  if(i>=0)picks.value.splice(i,1)
  else if(picks.value.length<9)picks.value.push(id)
}
function recall(){
  let options=shown.value.filter(o=>!o.r.sample)
  if(!options.length)options=shown.value
  if(options.length>1)options=options.filter(o=>o.p.id!==last.value)
  const picked=options[Math.floor(Math.random()*options.length)]
  if(!picked)return
  last.value=picked.p.id
  emit('select',shown.value,shown.value.indexOf(picked))
}
function make(mode){
  emit('make',mode,choosing.value?selected.value:[],shown.value)
}
</script>
<template>
  <PhotoActions v-if="!choosing" :photos="shown" @make="make"/>
  <div v-if="photos.length" class="album-tools row">
    <label class="month-picker">
      <select v-model="month" aria-label="按月份筛选照片">
        <option value="">全部月份</option>
        <option v-for="m in months" :value="m" :key="m">{{m.replace('-','年')}}月</option>
      </select>
      <ChevronDown :size="15"/>
    </label>
    <button class="row end" @click="recall" v-if="!choosing"><Shuffle :size="16"/>随机回忆</button>
    <button class="row" :class="{end:choosing}" @click="choosing=!choosing;picks=[]"><CheckCheck :size="17"/>{{choosing?'取消':'多选'}}</button>
  </div>
  <div v-if="choosing" class="selection row">
    <b aria-live="polite">已选 {{selected.length}} / 9</b>
    <button class="soft end" :disabled="!selected.length" @click="make('collage')"><PanelsTopLeft :size="16"/>拼图</button>
    <button class="primary" :disabled="!selected.length" @click="make('card')"><Mail :size="16"/>做卡片</button>
  </div>
  <section class="month-album" v-for="s in sections" :key="s.key">
    <h2>{{s.key.slice(0,4)}} 年 {{Number(s.key.slice(5))}} 月 <small>{{s.items.length}} 张</small></h2>
    <div class="album">
      <button v-for="{p,r,pos} in s.items" :key="p.id" @click="choose(p.id,pos)" :aria-label="r.date+(choosing?' 选择照片 ':' 查看照片 ')+(pos+1)"
        :aria-pressed="choosing?picks.includes(p.id):undefined" :disabled="choosing&&picks.length===9&&!picks.includes(p.id)">
        <img :src="photoUrl(r,p)" alt="生活照片" loading="lazy">
        <b v-if="choosing" class="rank">{{picks.indexOf(p.id)+1||''}}</b>
        <Heart v-else-if="p.favorite" :size="17" fill="white"/>
        <span>{{r.sample?'示例 · ':''}}{{Number(r.date.slice(8))}} 日</span>
      </button>
    </div>
  </section>
</template>
<style scoped>
.album-tools{margin:12px 0;gap:18px}
.album-tools button,.month-picker{font-size:.91rem;font-weight:550;gap:5px;color:#24588e;min-height:44px}
.month-picker{position:relative;display:flex;align-items:center}
.month-picker svg{position:absolute;right:7px;pointer-events:none}
.month-picker select{color:inherit;font-size:inherit;border:0;background:transparent;min-height:44px;padding:5px 25px 5px 0}
.selection{z-index:4;position:sticky;top:calc(80px + env(safe-area-inset-top));padding:9px 12px;margin:10px 0 16px;border-radius:18px;background:#fffefa;border:1px solid #bdd4eb;box-shadow:0 4px 12px #193b6920}
.selection button{min-height:40px;gap:5px;font-size:.93rem;padding:0 14px}
.selection b{font-size:.92rem}
.rank{position:absolute;right:8px;top:8px;border:2px solid white;display:grid;place-items:center;height:26px;width:26px;border-radius:50%;background:#122a5144;color:white}
.album button[aria-pressed=true] .rank{background:#2769be}
.album button[aria-pressed=true]:after{content:'';position:absolute;inset:0;border:3px solid #418cf2;border-radius:inherit}
@media(max-width:760px){.selection{top:calc(64px + env(safe-area-inset-top))}.album-tools{gap:12px}}
@media(max-width:380px){.selection{gap:6px}.selection button{padding:0 9px}.album-tools{gap:10px}.album-tools button,.month-picker{font-size:.83rem}}
</style>
