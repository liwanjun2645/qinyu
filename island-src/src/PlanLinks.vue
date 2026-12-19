<script setup>
import {computed} from 'vue'
import {ChevronRight} from 'lucide-vue-next'
import Keepsake from './Keepsake.vue'
const props=defineProps({wishes:Array,capsules:Array})
defineEmits(['browse'])
const done=computed(()=>props.wishes.filter(w=>w.doneOn).length)
const ready=computed(()=>props.capsules.filter(c=>c.ready&&!c.opened).length)
</script>
<template>
<div class="plan-links">
  <button class="wish-link" @click="$emit('browse','愿望清单')">
    <b>愿望清单<ChevronRight :size="16"/></b>
    <small>{{wishes.length?'已实现 '+done+' / '+wishes.length:'一起去做的小事'}}</small>
    <Keepsake wish/>
  </button>
  <button class="capsule-link" @click="$emit('browse','时光胶囊')">
    <b>时光胶囊<ChevronRight :size="16"/></b>
    <small :class="{ready}">{{ready?ready+' 枚可以拆啦':capsules.length?'已收藏 '+capsules.length+' 枚':'留给未来的信'}}</small>
    <Keepsake/>
  </button>
</div>
</template>
