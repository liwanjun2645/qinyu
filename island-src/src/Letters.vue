<script setup>
import {ref,watch,onMounted} from 'vue'
import {Send,MailOpen,RefreshCw} from 'lucide-vue-next'
import {cnDate,pad,shanghai} from './model'
import Portrait from './Portrait.vue'
const props=defineProps({account:Object,prefs:Object,busy:Boolean,problem:String})
const {slot,partner,letters,send,newId,read,unread,sync,recall}=props.account
const note=defineModel({type:String})
let last='',id
async function submit(){
  const content=note.value.trim()
  if(!content||props.busy)return
  if(content!==last){id=newId();last=content}
  if(await send(id,content)){note.value='';last=''}
}
function time(t){
  const d=new Date(t+28800000)
  return cnDate(shanghai(new Date(t)),true)+' '+pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())
}
async function check(){
  await sync()
  if(unread.value.length&&!document.hidden)await read()
}
onMounted(check)
watch(()=>unread.value[0]?.id,(value)=>{if(value&&!props.busy&&!document.hidden)read()})
</script>
<template>
  <section class="sheet-body inbox">
    <div class="letter-address row">
      <Portrait :face="partner?.face"/><div><h3>写给{{partner?.name}}</h3><small>{{partner?.active?'只有你们两个人的信箱':'对方开通空间后就能收到'}}</small></div>
      <button class="icon end" aria-label="刷新信箱" @click="check" :disabled="busy"><RefreshCw :size="17"/></button>
    </div>
    <form @submit.prevent="submit" class="compose">
      <textarea aria-label="写悄悄话" rows="3" maxlength="800" v-model="note" :disabled="busy" placeholder="今天突然有句话想告诉你…"></textarea>
      <div class="row"><small>{{note.length}} / 800</small><button :disabled="busy||!note.trim()" class="primary end"><Send :size="16"/>寄给你</button></div>
    </form>
    <p v-if="problem" role="alert" class="error">{{problem}}</p>
    <div v-if="!letters.length" class="empty"><MailOpen/><p>给这个信箱寄来第一封信吧。</p></div>
    <article v-for="item in letters" :key="item.id" class="little-letter" :class="{mine:item.owner===slot}">
      <div class="row"><b>{{item.owner===slot?'我':partner?.name}}</b><small class="end">{{time(item.created)}}</small></div>
      <p>{{item.message}}</p>
      <div v-if="item.owner===slot" class="row"><small>{{item.opened?'对方已读':'已寄出'}}</small><button class="end" :disabled="busy" @click="recall(item.id)">撤回</button></div>
    </article>
  </section>
</template>
