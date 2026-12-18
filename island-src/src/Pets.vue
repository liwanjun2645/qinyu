<script setup>
import {ref,computed,onMounted,onBeforeUnmount} from 'vue'
import {Heart,Search,X,ChevronLeft,ChevronRight,PawPrint} from 'lucide-vue-next'
import {pets} from './pets'
const props=defineProps({likes:Array,busy:Boolean})
const emit=defineEmits(['change'])
const category=ref('全部'),q=ref(''),show=ref(null),idx=ref(0)
const filtered=computed(()=>pets.filter(p=>(category.value==='全部'||category.value===p.group||(category.value==='喜欢'&&props.likes.includes(p.id)))&&
  [p.name,p.en,p.origin,p.traits].join(' ').toLowerCase().includes(q.value.trim().toLowerCase())))
function toggle(p){emit('change',props.likes.includes(p.id)?props.likes.filter(n=>n!==p.id):[...props.likes,p.id])}
function open(p){show.value=p;idx.value=0;document.body.classList.toggle('locked',!!p)}
function key(e){if(e.key==='Escape')open(null)}
onMounted(()=>window.addEventListener('keydown',key))
onBeforeUnmount(()=>{window.removeEventListener('keydown',key);document.body.classList.remove('locked')})
let x=0
</script>
<template>
  <div class="row tools">
    <div class="chips"><button v-for="t in ['全部','小猫','小狗','喜欢']" :key="t" :class="{chosen:t===category}" @click="category=t">{{t}}</button></div>
    <div class="search"><Search :size="18"/><input v-model="q" placeholder="搜索品种、性格或来源地" type="search" aria-label="搜索品种"></div>
  </div>
  <div class="pet-grid">
    <article class="panel breed" v-for="p in filtered" :key="p.id">
      <button @click="open(p)"><img :src="'/pets/'+p.id+'-0.jpg'" :alt="p.en" loading="lazy"><b>{{p.name}}</b><small>{{p.traits}}</small></button>
      <button class="like" :class="{pink:likes.includes(p.id)}" :aria-pressed="likes.includes(p.id)" :aria-label="'喜欢'+p.name" :disabled="busy" @click="toggle(p)"><Heart :size="20" :fill="likes.includes(p.id)?'currentColor':'none'"/></button>
    </article>
  </div>
  <div v-if="!filtered.length" class="empty"><PawPrint/>{{q?'没有找到匹配的品种':'点一下爱心，收藏喜欢的小动物吧。'}}</div>
  <div v-if="show" class="veil" @click.self="open(null)">
    <section role="dialog" aria-modal="true" :aria-label="show.name" class="sheet pet-sheet">
      <div class="sheet-head row"><b>{{show.name}}</b><button class="icon end" aria-label="关闭图鉴" @click="open(null)"><X/></button></div>
      <div class="sheet-body">
        <div class="pet-photo" @touchstart="x=$event.changedTouches[0].clientX" @touchend="Math.abs($event.changedTouches[0].clientX-x)>40&&(idx=1-idx)">
          <img :src="'/pets/'+show.id+'-'+idx+'.jpg'" :alt="show.name">
          <button aria-label="上一张" @click="idx=1-idx"><ChevronLeft/></button><button aria-label="下一张" @click="idx=1-idx"><ChevronRight/></button>
          <span>{{idx+1}} / 2</span>
        </div>
        <div class="row"><b>{{show.en}}</b><button class="soft end" @click="toggle(show)" :disabled="busy"><Heart :size="18" :class="{pink:likes.includes(show.id)}" :fill="likes.includes(show.id)?'currentColor':'none'"/>{{likes.includes(show.id)?'已喜欢':'喜欢'}}</button></div>
        <small>{{show.origin}}　·　{{show.traits}}</small>
        <p>{{show.about}}</p>
        <h3>相处小贴士</h3><p>{{show.care}}</p>
        <small>每只小动物都有独特的性格。照片来自 Pexels。</small>
      </div>
    </section>
  </div>
</template>
