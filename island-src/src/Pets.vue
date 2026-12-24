<script setup>
import {computed,ref,shallowRef,watch,onMounted,onBeforeUnmount,nextTick} from 'vue'
import {PawPrint,Heart,Search,X,SlidersHorizontal,ArrowUpRight,ChevronLeft,ChevronRight,Play,Clapperboard,ArrowLeftRight,Check,Plus,ArrowRight} from 'lucide-vue-next'
import {pets,hot,quickTags,initialFilters,filterPets,compareRows,flip,photo} from './pets'
import {priceLabel} from './petPrices'
import PetStars from './PetStars.vue'
import PetDetail from './PetDetail.vue'
import PetFilters from './PetFilters.vue'
import PetClips from './PetClips.vue'
import './pets.css'
const props=defineProps({likes:Array,busy:Boolean,initial:Number,notice:String})
const emit=defineEmits(['change','opened'])
const q=ref(''),sort=ref('热门'),f=ref(initialFilters()),listing=ref(false),suggest=ref(false),searchBox=ref()
const city=ref(''),chosen=ref([]),help=ref(''),dialog=ref(),detail=ref(),active=ref(-1)
const byType=['猫','狗'].map((type,i)=>({type,n:pets.filter(p=>p.group===type).length,p:pets[i?6:1]}))
const criteria=computed(()=>[...(f.value.type==='全部'?[]:[f.value.type]),...f.value.sizes,...(f.value.level==='不限'?[]:[f.value.level]),
  ...(f.value.min===1&&f.value.max===10?[]:['掉毛 '+f.value.min+'–'+f.value.max]),...f.value.tags,...(f.value.liked?['已收藏']:[])])
const home=computed(()=>!listing.value&&!q.value&&!criteria.value.length)
const results=computed(()=>home.value?hot.slice(0,8):filterPets(q.value,f.value,sort.value,props.likes))
const hints=computed(()=>q.value.trim()?filterPets(q.value,initialFilters(),'热门',[]).slice(0,5):[])
const comparison=computed(()=>chosen.value.map(i=>pets[i]))
const rows=computed(()=>compareRows(comparison.value))
const layers=shallowRef([])
const top=computed(()=>layers.value[layers.value.length-1])
let timer
function message(s){help.value=s;clearTimeout(timer);timer=setTimeout(()=>help.value='',2300)}
function toggle(p){if(!props.busy)emit('change',flip(props.likes,p.id))}
function select(p){
  if(!chosen.value.includes(p.id)&&chosen.value.length>=3){message('最多对比 3 个品种，请先移出一个');return}
  chosen.value=flip(chosen.value,p.id)
}
function reset(params={},list=false){
  f.value={...initialFilters(),...params}
  listing.value=list
  q.value='';sort.value='热门';suggest.value=false
  window.scrollTo(0,0)
}
function remove(t){
  const c=f.value
  if(c.sizes.includes(t))c.sizes=flip(c.sizes,t)
  else if(c.tags.includes(t))c.tags=flip(c.tags,t)
  else if(t===c.type)c.type='全部'
  else if(t===c.level)c.level='不限'
  else if(t==='已收藏')c.liked=false
  else{c.min=1;c.max=10}
}
function search(){suggest.value=false;searchBox.value?.blur();if(active.value>=0&&hints.value[active.value])open('detail',hints.value[active.value]);active.value=-1}
function cycle(n){
  if(hints.value.length)active.value=(active.value+n+hints.value.length)%hints.value.length
}
function loseFocus(e){if(!e.currentTarget.contains(e.relatedTarget))suggest.value=false}
function open(kind,p,index=0){
  help.value='';suggest.value=false;active.value=-1
  const sequence=!home.value&&results.value.includes(p)?results.value:hot
  const layer={kind,p,index,sequence,y:dialog.value?.scrollTop||0,focus:document.activeElement}
  try{history.pushState({...history.state,petLayer:layers.value.length+1},'');layer.pushed=true}catch{}
  layers.value=[...layers.value,layer]
}
function closeLayer(){
  const prev=top.value
  if(!prev)return
  layers.value=layers.value.slice(0,-1)
  help.value=''
  nextTick(()=>{
    if(dialog.value)dialog.value.scrollTop=prev.y
    if(prev.focus?.isConnected)prev.focus.focus?.({preventScroll:true})
  })
}
function back(){
  if(top.value?.pushed&&history.state?.petLayer===layers.value.length)history.back()
  else closeLayer()
}
function fromClip(p){
  const prev=layers.value[layers.value.length-2]
  if(prev?.kind==='detail'&&prev.p===p){back();return}
  const old=top.value
  layers.value=[...layers.value.slice(0,-1),{...old,kind:'detail',p}]
}
function arrows(n){
  if(top.value?.kind==='detail')detail.value?.move(n)
  if(top.value?.kind==='photo'){
    const old=top.value
    layers.value=[...layers.value.slice(0,-1),{...old,index:(old.index+n+3)%3}]
  }
}
function key(e){
  if(!top.value)return
  if(e.key==='Escape'&&!dialog.value?.showModal)back()
  if(e.target.tagName==='INPUT')return
  if(['ArrowRight','ArrowLeft'].includes(e.key))arrows(e.key==='ArrowRight'?1:-1)
}
const underlying=computed(()=>[...layers.value].reverse().find(l=>l.kind==='detail'))
let touch
watch(top,async(layer,old)=>{
  document.body.classList.toggle('pet-open',!!layer)
  await nextTick()
  const el=dialog.value
  if(!el||!layer)return
  if(!el.open){if(el.showModal)el.showModal();else el.setAttribute('open','')}
  if(layer.y!==undefined&&layer!==old&&(!old||layers.value.includes(old)||old.kind==='film')){
    el.scrollTop=0
    el.querySelector(':scope > :not([style*="display: none"]) button')?.focus({preventScroll:true})
  }
})
function pop(){if(top.value)closeLayer()}
onMounted(()=>{
  window.addEventListener('keydown',key)
  window.addEventListener('popstate',pop)
  if(pets[props.initial]){
    const url=new URL(location.href);url.searchParams.delete('pet');url.searchParams.set('pets','1')
    history.replaceState(history.state,'',url)
    open('detail',pets[props.initial]);emit('opened')
  }
})
onBeforeUnmount(()=>{
  clearTimeout(timer)
  window.removeEventListener('keydown',key)
  window.removeEventListener('popstate',pop)
  document.body.classList.remove('pet-open')
})
</script>
<template>
<section class="zoo">
  <header class="z-title row">
    <h1><PawPrint/>猫狗图鉴</h1>
    <button class="end" :aria-pressed="f.liked" @click="f.liked?reset():reset({liked:true},true)"><Heart :size="17"/>收藏 {{likes.length}}</button>
    <button @click="open('compare')"><ArrowLeftRight :size="17"/>对比 {{chosen.length}}</button>
  </header>
  <form class="z-search" @submit.prevent="search" @focusout="loseFocus">
    <Search :size="20"/><input ref="searchBox" type="search" v-model="q" @focus="suggest=true" @input="suggest=true;active=-1"
      @keydown.esc="suggest=false" @keydown.down.prevent="cycle(1)" @keydown.up.prevent="cycle(-1)"
      placeholder="搜索中文名、英文名或别名" aria-label="搜索品种" maxlength="60" autocomplete="off" enterkeyhint="search">
    <button v-if="q" type="button" aria-label="清空搜索" @click="q='';suggest=false"><X :size="18"/></button>
    <button v-if="!home" class="z-filter-open" type="button" @click="open('filters')"><SlidersHorizontal :size="16"/>筛选{{criteria.length||''}}</button>
    <div v-if="suggest&&hints.length" class="z-hints">
      <button v-for="(p,i) in hints" :key="p.id" type="button" :class="{highlight:i===active}" @mousedown.prevent @click="open('detail',p)">
        <img :src="photo(p)" alt=""><span>{{p.name}}<small>{{p.en}}</small></span><ArrowUpRight class="end" :size="17"/>
      </button>
    </div>
  </form>
  <template v-if="home">
    <div class="z-kinds">
      <button v-for="{type,n,p} in byType" :key="type" @click="reset({type},true)">
        <img :src="photo(p)" alt=""><strong>{{type==='猫'?'猫咪':'狗狗'}}<ArrowUpRight/></strong><span>{{n}} 个品种</span>
      </button>
    </div>
    <div class="z-fast"><button v-for="t in quickTags" :key="t" :class="{'z-local':t==='本土猫犬'}" @click="reset({tags:[t]},true)">{{t}}</button></div>
    <div class="row z-line"><h2>热门品种</h2><button class="z-link" @click="open('film',hot[0])"><Clapperboard :size="17"/>刷短片</button><button class="end" @click="reset({},true)">全部 {{pets.length}} <ChevronRight :size="16"/></button></div>
  </template>
  <div v-else class="z-summary">
    <button class="z-link" @click="reset()"><ChevronLeft :size="17"/>图鉴首页</button>
    <span aria-live="polite">{{results.length}} 个品种</span>
    <select class="end" aria-label="品种排序" v-model="sort"><option v-for="s in ['热门','新手友好','名称']" :key="s" :value="s">{{s}}排序</option></select>
  </div>
  <div :class="{'z-columns':!home}">
    <aside v-if="!home"><PetFilters :filter="f" @reset="f=initialFilters()" @update="f=$event"/></aside>
    <div class="z-results">
      <div v-if="criteria.length" class="z-chosen">
        <button v-for="(t,i) in criteria" :key="i" @click="remove(t)">{{t}} <X :size="13"/></button>
        <button @click="f=initialFilters()">清除筛选</button>
      </div>
      <div class="z-cards">
        <article v-for="p in results" :key="p.id" class="z-card">
          <button class="z-main" @click="open('detail',p)">
            <span class="z-cover"><img :src="photo(p)" :alt="p.name+(p.illustrative?'外形示意':'')" loading="lazy" :style="{objectPosition:p.position||'center 42%'}"><small v-if="p.illustrative" class="z-sample">外形示意</small></span>
            <span class="z-info"><b>{{p.name}}</b><span class="z-en">{{p.en}}</span>
              <span class="z-grade">{{p.size}}<i/>难度 <PetStars :score="p.difficulty"/></span>
              <span class="z-tags"><span v-for="t in p.tags" :key="t">{{t}}</span></span>
              <span class="z-cost"><span>参考价</span><strong>{{priceLabel(p)}}</strong></span>
            </span>
          </button>
          <button class="z-heart" :aria-label="'收藏'+p.name" :aria-pressed="likes.includes(p.id)" :disabled="busy" @click="toggle(p)"><Heart :size="18" :fill="likes.includes(p.id)?'currentColor':'none'"/></button>
          <button class="z-clip" :aria-label="'播放'+p.name+'短片'" @click="open('film',p)"><Play :size="14" fill="white"/></button>
          <button class="z-add" :aria-pressed="chosen.includes(p.id)" @click="select(p)"><component :is="chosen.includes(p.id)?Check:Plus" :size="14"/>{{chosen.includes(p.id)?'已加入对比':'加入对比'}}</button>
        </article>
      </div>
      <div v-if="!results.length" class="z-empty"><PawPrint/><h3>{{f.liked&&!likes.length?'还没有收藏品种':'没有匹配的品种'}}</h3>
        <p>{{f.liked&&!likes.length?'点照片上的爱心，留住喜欢的毛孩子。':'试试更短的名字，或减少几个筛选条件。'}}</p>
        <button class="soft" @click="reset({},true)">查看全部</button>
      </div>
      <button v-if="home" class="z-all" @click="reset({},true)">浏览全部 {{pets.length}} 个品种 <ArrowRight :size="16"/></button>
      <small class="z-note">参考价为公开资料中的单只报价，可能与当地现价有差异。点开详情可查看出处和按城市查价。热门按图鉴推荐顺序展示。每颗星代表 2 分，难度越高越需要经验。</small>
    </div>
  </div>
  <button v-if="chosen.length" class="z-float" @click="open('compare')"><span><img v-for="p in comparison" :key="p.id" :src="photo(p)" alt=""></span>去对比 {{chosen.length}}/3 <ArrowRight :size="16"/></button>
  <dialog v-if="top" ref="dialog" class="z-dialog" :class="'z-'+top.kind+'-layer'" aria-label="品种图鉴" @cancel.prevent="back" @click.self="top.kind==='filters'&&back()">
    <PetDetail v-if="underlying" v-show="top.kind==='detail'" ref="detail" :key="underlying.p.id" :pet="underlying.p" :liked="likes.includes(underlying.p.id)"
      :busy="busy" :added="chosen.includes(underlying.p.id)" :count="chosen.length" :city="city" @change-city="city=$event"
      @back="back" @like="toggle(underlying.p)" @toggle="select(underlying.p)" @compare="open('compare')"
      @film="open('film',underlying.p)" @photo="open('photo',underlying.p,$event)"/>
    <div v-if="top.kind==='filters'" class="z-drawer">
      <button class="z-close" aria-label="关闭筛选" @click="back"><X/></button>
      <PetFilters :filter="f" @update="f=$event;listing=true" @reset="f=initialFilters();listing=true"/>
      <footer><button class="primary" @click="back">查看 {{results.length}} 个品种</button></footer>
    </div>
    <div v-if="top.kind==='compare'" class="z-compare">
      <header class="z-head"><button @click="back"><ChevronLeft/>返回</button><b>品种对比</b><span>{{chosen.length}} / 3</span></header>
      <div class="z-comparison">
        <button class="z-all" v-if="chosen.length<3" @click="open('picker')"><Plus :size="18"/>添加品种</button>
        <div class="z-note">{{chosen.length>1?'浅蓝色标出不同项，横线表示该属性不适用。':'选 2 至 3 个品种，看看它们的不同。'}}</div>
        <div class="z-table" v-if="chosen.length">
          <table><thead><tr><th>对比项</th><th v-for="p in comparison" :key="p.id">
            <button class="z-remove" :aria-label="'移出'+p.name" @click="select(p)"><X :size="16"/></button>
            <img :src="photo(p)" alt="">{{p.name}}
          </th></tr></thead>
          <tbody><tr v-for="r in rows" :key="r.name" :class="{diff:r.diff}"><th scope="row">{{r.name}}</th>
            <td v-for="(v,i) in r.cells" :key="i">{{v??'—'}}</td>
          </tr></tbody></table>
        </div>
        <small>参考价采用公开资料中的单只报价。疾病条目数只统计本页列出的关注项，不能用来推断实际发病率。</small>
      </div>
    </div>
    <div v-if="top.kind==='picker'" class="z-picker">
      <header class="z-head"><b>添加品种</b><button @click="back">完成 {{chosen.length}}/3</button></header>
      <button v-for="p in hot" :key="p.id" :aria-pressed="chosen.includes(p.id)" @click="select(p)">
        <img :src="photo(p)" alt="" loading="lazy">{{p.name}}<component class="end" :is="chosen.includes(p.id)?Check:Plus" :size="18"/>
      </button>
    </div>
    <PetClips v-if="top.kind==='film'" :start="top.p" :sequence="top.sequence" :busy="busy" :likes="likes" @like="toggle" @detail="fromClip" @back="back"/>
    <div v-if="top.kind==='photo'" class="z-full" @touchstart.passive="touch=$event.touches[0].clientX" @touchend.passive="Math.abs(touch-$event.changedTouches[0].clientX)>50&&arrows(touch>$event.changedTouches[0].clientX?1:-1)">
      <header class="z-head"><button @click="back" aria-label="关闭照片"><X/></button><span v-if="top.p.illustrative">外形示意</span><span>{{top.index+1}} / 3</span></header>
      <img :src="photo(top.p,top.index)" :alt="top.p.name">
      <button class="z-prev" @click="arrows(-1)" aria-label="上一张大图"><ChevronLeft/></button>
      <button class="z-next" @click="arrows(1)" aria-label="下一张大图"><ChevronRight/></button>
    </div>
    <div v-if="help||notice" role="status" class="z-alert">{{help||notice}}</div>
  </dialog>
  <div v-if="help&&!top" class="z-alert" role="status">{{help}}</div>
</section>
</template>
