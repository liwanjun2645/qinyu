<script setup>
import {computed,ref,watch} from 'vue'
import {ChevronRight,Mail,Heart} from 'lucide-vue-next'
import Portrait from './Portrait.vue'
const props=defineProps({slot:Number,unread:Number,mood:String,offline:Boolean,checking:Boolean})
defineEmits(['open'])
const words={
  开心:['你一笑，我的尾巴就停不下来。','今天的好事，值得再开心一次！'],
  平静:['一起在海边发会儿呆吧。','不用赶路，慢慢来就好。'],
  感动:['偷偷把今天的温柔藏好。','今天也有人在认真爱你呀。'],
  疲惫:['今天辛苦了，靠着我歇会儿。','先放下手机，伸个懒腰吧。'],
  难过:['我在这里，抱抱你。','可以不说话，我陪你坐一会儿。']
}
const pats=ref(0)
watch(()=>props.mood,()=>pats.value=0)
const line=computed(()=>{
  const list=words[props.mood]||['摸摸我的头吧。','收到摸摸，回赠一个抱抱！','再靠近一点，给你暖暖手。']
  return list[pats.value%list.length]
})
</script>
<template>
  <div v-if="slot" class="companion">
    <button class="pat" @click="pats++" aria-label="摸摸小狗">
      <Portrait :face="slot===1?'gold':'white'" :mood="pats%2?'开心':mood"/>
      <span aria-live="polite">{{line}}</span>
    </button>
    <button class="open-mail" @click="$emit('open')"><Mail :size="18"/>悄悄话<b v-if="unread">{{unread}}</b></button>
  </div>
  <button v-else class="open-space" @click="$emit('open')" :disabled="checking">
    <span class="pair"><Portrait face="white" mood="开心"/><Heart :size="13" fill="currentColor"/><Portrait face="gold" mood="开心"/></span>
    双人空间 <span class="end">{{checking?'正在连接…':offline?'重新连接':'登录或首次开通'}}</span><ChevronRight :size="16"/>
  </button>
</template>
