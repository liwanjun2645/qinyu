<script setup>
import {computed,ref} from 'vue'
import {ArrowLeft,Plus,Check,CalendarHeart,LockKeyhole,MailOpen,Heart,ChevronRight,Sparkles} from 'lucide-vue-next'
import {dayDiff,cnDate} from './model'
import Keepsake from './Keepsake.vue'
const props=defineProps({wishes:Array,capsules:Array,slot:Number,partner:Object,day:String,wish:Boolean,busy:Boolean})
defineEmits(['back','create','choose','act'])
const filter=ref(0)
const fulfilled=computed(()=>props.wishes.filter(r=>r.doneOn).length)
const available=computed(()=>props.capsules.filter(r=>!r.opened&&r.ready).length)
const stamp=r=>r.opened?3:r.ready?1:2
const records=computed(()=>{
  if(props.wish)return [...props.wishes].sort((a,b)=>Number(!!a.doneOn)-Number(!!b.doneOn)||(a.doneOn?b.updated-a.updated:(a.date||'z').localeCompare(b.date||'z')||b.updated-a.updated))
  return [...props.capsules].sort((a,b)=>stamp(a)-stamp(b)||(a.opened?b.opened-a.opened:a.date.localeCompare(b.date)))
})
const index=r=>props.wish?(r.doneOn?2:1):stamp(r)
const options=computed(()=>props.wish?['全部','待实现','已实现']:['全部','可拆开','封存中','已打开'])
const shown=computed(()=>records.value.filter(r=>!filter.value||index(r)===filter.value))
const starters=[['一起去海边看一场日落','旅行'],['给对方拍一组喜欢的照片','约会'],['挑一部刑侦剧，猜猜谁先破案','日常']]
const who=r=>r.owner===props.slot?'我':props.partner?.name||'对方'
function label(r){
  if(r.opened)return '已打开'
  if(r.ready)return '拆开看看'
  return '还有 '+Math.max(1,dayDiff(r.date,props.day))+' 天'
}
function create(){
  filter.value=0
}
</script>
<template>
<section class="plan-book">
  <button class="back-plan" @click="$emit('back')"><ArrowLeft :size="18"/>我们的故事</button>
  <div class="plan-banner" :class="wish?'wish-link':'capsule-link'">
    <Keepsake :wish="wish"/>
    <h1>{{wish?'愿望清单':'时光胶囊'}}</h1>
    <p v-if="wish">{{wishes.length?'一起实现了 '+fulfilled+' / '+wishes.length+' 个愿望':'把「下次一起」写在这里。'}}</p>
    <p v-else>{{available?available+' 枚胶囊等你拆开':'给未来的自己，或未来的我们。'}}</p>
    <div class="plan-progress" v-if="wish&&wishes.length"><i :style="{width:fulfilled/wishes.length*100+'%'}"></i></div>
    <button class="primary create-plan" @click="create();$emit('create',wish?'wish':'capsule')"><Plus :size="17"/>{{wish?'许个愿望':'写时光胶囊'}}</button>
  </div>
  <div v-if="records.length" class="plan-tabs">
    <button v-for="(name,i) in options" :key="i" :aria-pressed="filter===i" @click="filter=i">{{name}}<span v-if="!i">{{records.length}}</span></button>
  </div>
  <div v-if="records.length&&!shown.length" class="panel empty">还没有{{options[filter]}}的{{wish?'愿望':'胶囊'}}。</div>
  <div v-if="wish&&shown.length" class="plans-grid">
    <article v-for="r in shown" class="wish-item panel" :class="{fulfilled:r.doneOn}" :key="r.id">
      <button class="tick-wish" :aria-label="r.doneOn?'撤销实现':'标记实现'" :aria-pressed="!!r.doneOn" :disabled="busy" @click="$emit('act',r)"><span><Check v-if="r.doneOn" :size="17" :stroke-width="3"/></span></button>
      <button class="wish-body" @click="$emit('choose',r)">
        <ChevronRight :size="17"/>
        <b>{{r.title}}</b><small v-if="r.text" class="plan-excerpt">{{r.text}}</small>
        <small><em>{{r.category}}</em>{{r.doneOn?cnDate(r.doneOn,true)+' 已实现':r.date?'约在 '+cnDate(r.date,true):who(r)+' 的愿望'}}</small>
      </button>
    </article>
  </div>
  <div v-else-if="shown.length" class="plans-grid">
    <button v-for="r in shown" :key="r.id" class="capsule-item panel" :class="{ripe:r.ready&&!r.opened}" @click="$emit('choose',r)">
      <span class="cap-stamp"><MailOpen v-if="r.opened"/><Sparkles v-else-if="r.ready"/><LockKeyhole v-else/></span>
      <span><small>{{r.couple?who(r)+' · 写给我们':'写给自己'}}</small><b>{{r.title}}</b><small>{{cnDate(r.date,true)}} 开启</small></span>
      <em>{{label(r)}}</em>
    </button>
  </div>
  <div v-if="!records.length&&wish" class="panel wish-starters">
    <h2><Heart fill="#ff9a95" :size="19"/> 从一件小事开始</h2>
    <button v-for="[title,category] in starters" :key="title" @click="$emit('create','wish',title,category)">{{title}}<Plus :size="17"/></button>
  </div>
  <div v-if="!records.length&&!wish" class="panel capsule-guide">
    <CalendarHeart :size="25"/><h2>选一个想重逢的日子</h2>
    <p>放进一段话或几张照片，默认只留给自己。选「写给我们」，两个人就能从约定那天的北京时间零点起各自拆开。</p>
  </div>
  <p class="plan-foot">{{!slot?'请登录双人空间，和另一半一起使用。':wish?'两人都能勾选或撤销，完成的愿望会出现在恋爱时间轴。':'胶囊按北京时间开启。可在日历里查看开启日期。'}}</p>
</section>
</template>
