<script setup>
import {flip,levels,tags,quickTags} from './pets'
import {ref} from 'vue'
import {ChevronDown,RotateCcw} from 'lucide-vue-next'
const props=defineProps({filter:Object})
const emit=defineEmits(['reset','update'])
const more=ref(false)
function set(key,value){emit('update',{...props.filter,[key]:value})}
function range(key,e){
  const n=Number(e.target.value)
  const val=key==='min'?Math.min(n,props.filter.max):Math.max(n,props.filter.min)
  e.target.value=val
  set(key,val)
}
const choices=[['type','宠物类型',['全部','猫','狗']],['sizes','体型',['小型','中型','大型']],['level','饲养难度',['不限',...levels]]]
</script>
<template>
<div class="z-filter">
  <div class="row"><h3>筛选品种</h3><button class="z-link end" @click="emit('reset')"><RotateCcw :size="15"/>重置</button></div>
  <fieldset v-for="[key,label,options] in choices" :key="key">
    <legend>{{label}}<small v-if="key==='sizes'">可多选</small></legend>
    <div class="z-options">
      <button v-for="v in options" :key="v" :aria-pressed="key==='sizes'?filter.sizes.includes(v):filter[key]===v"
        @click="set(key,key==='sizes'?flip(filter.sizes,v):v)">{{v}}</button>
    </div>
  </fieldset>
  <fieldset>
    <legend>掉毛程度 <b>{{filter.min}} – {{filter.max}} 分</b></legend>
    <label v-for="(label,k) in {min:'最低',max:'最高'}" :key="k">{{label}}
      <input type="range" :aria-label="label+'掉毛程度'" min="1" max="10" step="1" :value="filter[k]" @input="range(k,$event)">{{filter[k]}}
    </label>
  </fieldset>
  <fieldset>
    <legend>特征标签<small>同时满足</small></legend>
    <div class="z-options">
      <button v-for="t in tags.filter((t,i)=>more||i<quickTags.length+6||filter.tags.includes(t))" :key="t" :aria-pressed="filter.tags.includes(t)" @click="set('tags',flip(filter.tags,t))">{{t}}</button>
    </div>
    <button class="z-link z-more" @click="more=!more">{{more?'收起':'全部标签'}}<ChevronDown :size="16" :style="{rotate:more?'180deg':'0deg'}"/></button>
  </fieldset>
  <button class="z-only" :aria-pressed="filter.liked" @click="set('liked',!filter.liked)">只看已收藏<i/></button>
</div>
</template>
