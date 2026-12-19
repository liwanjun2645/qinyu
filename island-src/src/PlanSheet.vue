<script setup>
import {computed} from 'vue'
import {LockKeyhole,Heart,Check,PenLine,Trash2,ImagePlus,X,MailOpen,RotateCcw} from 'lucide-vue-next'
import {addDays,dayDiff,cnDate,occurrence} from './model'
import Keepsake from './Keepsake.vue'
const props=defineProps({item:Object,day:String,since:String,partner:Object,slot:Number,busy:Boolean,detail:Boolean,problem:String,working:String})
defineEmits(['pick','removePhoto','remove','edit','act','save','see'])
const wish=computed(()=>props.item.kind==='wish')
const tomorrow=computed(()=>addDays(props.day,1))
const shortcuts=computed(()=>{
  const milestone=addDays(props.since,999)
  const nextYear=occurrence({date:props.day,repeat:true},Number(props.day.slice(0,4))+1).on
  const choices=[['明天',tomorrow.value],['30 天后',addDays(props.day,30)],['一年后',nextYear]]
  if(milestone>props.day)choices.splice(2,0,['第 1000 天',milestone])
  return choices
})
const who=computed(()=>props.item.owner===props.slot?'我':props.partner?.name||'对方')
const by=computed(()=>props.item.by===props.slot?'我':props.partner?.name||'对方')
</script>
<template>
  <form v-if="!detail" class="plan-form" @submit.prevent="$emit('save')">
    <div class="sheet-body fields" :inert="busy||undefined">
      <div v-if="!wish" class="audience">
        <button type="button" :aria-pressed="!item.couple" @click="item.couple=false"><LockKeyhole :size="15"/>写给自己</button>
        <button type="button" :aria-pressed="item.couple" @click="item.couple=true"><Heart :size="16"/>写给我们</button>
      </div>
      <label>{{wish?'想一起做的事':'封面标题'}}<input required v-model.trim="item.title" maxlength="60" :placeholder="wish?'比如，一起去看海':'比如，写给第 1000 天的我们'"></label>
      <template v-if="wish">
        <div class="taglist"><button type="button" v-for="c in ['约会','旅行','美食','日常','成长','其他']" :key="c" :class="{chosen:c===item.category}" @click="item.category=c">{{c}}</button></div>
        <label>计划日期（选填）<input v-model="item.date" type="date" min="2000-01-01" max="2099-12-31"></label>
        <label>小小计划（选填）<textarea v-model="item.text" maxlength="500" rows="3" placeholder="要去哪里，想带上什么？"></textarea></label>
      </template>
      <template v-else>
        <label>开启日期 · 北京时间<input v-model="item.date" required type="date" :min="tomorrow" max="2099-12-31"></label>
        <div class="quick-date taglist"><button type="button" v-for="[name,date] in shortcuts" :key="name" :class="{chosen:item.date===date}" @click="item.date=date">{{name}}</button></div>
        <label>想说的话<textarea v-model="item.text" maxlength="4000" rows="4" placeholder="当你读到这里的时候…"></textarea></label>
        <div class="photo-input">
          <div v-for="(p,i) in item.photos" :key="p.id"><img :src="p.url" alt="胶囊照片"><button type="button" class="remove-image" aria-label="移除照片" @click="$emit('removePhoto',i)"><X :size="17"/></button></div>
          <label v-if="item.photos.length<3"><ImagePlus :size="23"/>添加照片<input type="file" accept="image/*" multiple aria-label="胶囊照片" @change="$emit('pick',$event)"></label>
        </div>
        <small>最多 3 张，和日记共用 160 张额度。封存后无法修改，个人备份只包含已拆开的内容。数据库管理员可以读取原始数据。</small>
      </template>
    </div>
    <footer class="sheet-footer">
      <div class="error" role="alert" v-if="problem">{{problem}}</div>
      <div class="row"><small>{{wish?'清单对两人可见':item.couple?'对方能看到标题和开启日':'仅自己可见'}}</small>
        <button class="primary end" type="submit" :disabled="busy">{{busy?working||'正在保存…':wish?(item.id?'保存修改':'加入清单'):'封存胶囊'}}</button>
      </div>
    </footer>
  </form>
  <section v-else class="sheet-body plan-detail">
    <div :class="wish?'wish-link':'capsule-link'" class="plan-cover">
      <Keepsake :wish="wish"/>
      <small>{{wish?who+' 的愿望 · '+item.category:item.couple?who+' · 写给我们':'写给自己'}}</small>
      <h2>{{item.title}}</h2>
      <small v-if="item.date">{{wish?'计划日期':'开启日期'}} · {{cnDate(item.date,true)}}</small>
    </div>
    <template v-if="wish">
      <p v-if="item.text" class="plan-prose">{{item.text}}</p>
      <p v-if="item.doneOn" class="fulfilled-note">{{by}}在 {{cnDate(item.doneOn,true)}} 标记为已实现</p>
      <button class="primary full" :disabled="busy" @click="$emit('act',item)">
        <RotateCcw v-if="item.doneOn" :size="18"/><Check v-else :size="18"/>{{item.doneOn?'放回待实现清单':'标记为已实现'}}
      </button>
    </template>
    <template v-else-if="item.opened">
      <div class="capsule-letter">
        <small>封存于 {{cnDate(new Date(item.created+28800000).toISOString().slice(0,10),true)}}</small>
        <p v-if="item.text" class="plan-prose">{{item.text}}</p>
        <button v-for="(p,i) in item.photos" class="capsule-photo" :key="p.id" @click="$emit('see',item,i)"><img :src="p.url" alt="胶囊里的照片"></button>
      </div>
    </template>
    <button v-else-if="item.ready" :disabled="busy" class="primary full" @click="$emit('act',item)"><MailOpen :size="18"/>拆开时光胶囊</button>
    <div v-else class="wait-note"><LockKeyhole :size="20"/>再等 {{dayDiff(item.date,day)}} 天，开启日北京时间零点见。</div>
    <p v-if="problem" class="error" role="alert">{{problem}}</p>
    <footer v-if="!item.readonly" class="detail-actions">
      <button class="delete" :disabled="busy" @click="$emit('remove')"><Trash2 :size="16"/>删除</button>
      <button v-if="wish" class="soft" :disabled="busy" @click="$emit('edit',item,true)"><PenLine :size="15"/>编辑愿望</button>
    </footer>
  </section>
</template>
