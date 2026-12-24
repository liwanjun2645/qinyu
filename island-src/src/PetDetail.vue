<script setup>
import {computed,ref} from 'vue'
import {ChevronLeft,ChevronRight,Heart,Share2,Play,Plus,Check,ArrowUpRight,ChevronDown,MapPin,Scale,Clock,Search,Expand,Copy} from 'lucide-vue-next'
import {photo,difficulty,source,shareURL,priceQuery,weightLabel,lifeLabel} from './pets'
import {priceLabel} from './petPrices'
import PetRadar from './PetRadar.vue'
import PetStars from './PetStars.vue'
const props=defineProps({pet:Object,liked:Boolean,added:Boolean,busy:Boolean,count:Number,city:String})
const emit=defineEmits(['back','like','toggle','compare','film','changeCity','photo'])
const tab=ref(0),index=ref(0),link=ref(''),hint=ref(''),price=ref(false)
const sections=['品种介绍','性格特点','外形特征','养护指南','常见疾病']
const aliases=computed(()=>props.pet.aliases.split(' ').filter(x=>/[一-龥]/.test(x)).slice(0,3))
const search=computed(()=>encodeURIComponent(priceQuery(props.pet,props.city)))
const reference=computed(()=>props.pet.profileName?.split(' · ')[0]||(props.pet.cat?(props.pet.id===19?'PetMD':'Purina 英国'):'AKC'))
let start
function swipe(e){
  const t=e.changedTouches[0],dx=t.clientX-start.clientX
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(t.clientY-start.clientY))move(dx<0?1:-1)
}
function move(n){index.value=(index.value+n+3)%3}
async function copy(){
  try{await navigator.clipboard.writeText(link.value);hint.value='已复制分享链接'}
  catch{hint.value='长按链接即可复制'}
}
async function share(){
  const url=shareURL(props.pet)
  if(navigator.share){
    try{await navigator.share({title:props.pet.name+' · 晴屿猫狗图鉴',url});return}
    catch(e){if(e.name==='AbortError')return}
  }
  link.value=url
  await copy()
}
defineExpose({move})
</script>
<template>
<div class="z-detail">
  <header class="z-head">
    <button @click="emit('back')" aria-label="返回图鉴"><ChevronLeft/>返回</button>
    <b>{{pet.name}}</b><button class="z-link" @click="emit('compare')">对比 {{count}}/3</button>
  </header>
  <div class="z-detail-grid">
    <div class="z-media">
      <div class="z-album" @touchstart.passive="start=$event.touches[0]" @touchend.passive="swipe">
        <button class="z-image" aria-label="放大照片" @click="emit('photo',index)">
          <img :key="index" :src="photo(pet,index)" :alt="pet.name+(pet.illustrative?'外形示意 ':'照片 ')+(index+1)"><Expand :size="17"/>
        </button>
        <button class="z-prev" aria-label="上一张" @click="move(-1)"><ChevronLeft/></button>
        <button class="z-next" aria-label="下一张" @click="move(1)"><ChevronRight/></button>
        <div class="z-dots" aria-live="polite"><span :aria-label="(index+1)+' / 3'"><i v-for="j in 3" :key="j" :class="{current:j===index+1}"/></span></div>
        <button class="z-play" @click="emit('film')"><Play :size="14" fill="currentColor"/>看短片</button>
        <small v-if="pet.illustrative" class="z-sample">外形示意</small>
      </div>
      <div class="z-thumbs"><button v-for="k in 3" :key="k" :aria-pressed="index===k-1" @click="index=k-1"><img :src="photo(pet,k-1)" :alt="'第 '+k+' 张'"></button></div>
    </div>
    <div class="z-facts">
      <section class="z-paper">
        <h2>{{pet.name}}</h2><p class="z-sub">{{pet.en}}</p>
        <div class="z-tags"><span v-for="t in pet.tags" :key="t">{{t}}</span><span>{{pet.size}}{{pet.group}}</span></div>
        <div class="z-basics">
          <div v-for="[icon,label,value] in [[MapPin,'原产地',pet.origin],[Scale,'成年体重',weightLabel(pet)],[Clock,'参考寿命',lifeLabel(pet)]]" :key="label">
            <small><component :is="icon" :size="15"/>{{label}}</small><b>{{value}}</b>
          </div>
        </div>
        <div class="z-rating"><span>饲养难度</span><PetStars :score="pet.difficulty"/><b>{{pet.difficulty}}/10</b> {{difficulty(pet.difficulty)}}</div>
        <button class="z-rate" @click="price=!price" :aria-expanded="price"><span>参考价</span><b>{{priceLabel(pet)}}</b><span class="z-link end">{{price?'收起':'查价与来源'}}<ChevronDown :size="16"/></span></button>
        <div v-if="price" class="z-price">
          <template v-if="pet.price">
            <a :href="pet.price.url" rel="noopener noreferrer" target="_blank">{{pet.price.publisher}} · {{pet.price.year?pet.price.year+' 年':'未注明报价日期'}}<ArrowUpRight :size="14"/></a>
            <p>每只的人民币参考价来自公开资料。报价与近期成交价可能不同，实际费用受地区、年龄、健康状况和领养方式影响。{{pet.price.note}}</p>
          </template>
          <p v-else>暂无可核实的报价，可按城市查询。</p>
          <input aria-label="查询城市" :value="city" @input="emit('changeCity',$event.target.value)" maxlength="16" placeholder="输入城市，例如 杭州（选填）">
          <div class="row"><a :href="'https://www.baidu.com/s?wd='+search" rel="noopener noreferrer" target="_blank"><Search :size="15"/>百度查价</a>
          <a :href="'https://cn.bing.com/search?q='+search" rel="noopener noreferrer" target="_blank">必应查价<ArrowUpRight :size="15"/></a></div>
          <small>点击后会把城市和品种查询词交给所选搜索网站。</small>
        </div>
      </section>
      <section class="z-paper z-guide">
        <div class="z-sections" role="group" aria-label="品种资料">
          <button v-for="(name,j) in sections" :key="name" :aria-pressed="tab===j" @click="tab=j">{{name}}</button>
        </div>
        <div :key="tab" class="z-body">
          <p v-if="tab<3">{{[pet.about,pet.personality,pet.look][tab]}}</p>
          <p v-if="!tab&&aliases.length" class="z-alias">常见搜法　{{aliases.join('、')}}</p>
          <p v-if="!tab&&pet.mediaNote" class="z-alias">{{pet.mediaNote}}</p>
          <p v-if="tab===1">个体差异很大，孩子与宠物互动时需要成人在场看护。</p>
          <p v-if="tab===2">图片和短片用于观察外形，无法据此鉴定血统。</p>
          <template v-if="tab===3">
            <h3>日常照护</h3><p>{{pet.care}}</p>
            <h3>吃些什么</h3>
            <p>以适合年龄的全价{{pet.group}}粮或全价主食罐为主，常备清洁饮水。{{pet.food}}</p>
            <p>{{pet.cat?'猫是专性肉食动物，需要牛磺酸等营养。适应后可少量尝试无盐、去骨的熟鸡肉。':'可少量尝试无调味的去骨熟鸡肉或煮熟的南瓜。避免葡萄、葡萄干和木糖醇。'}}口味因个体而异，零食热量不超过全天的 10%。避开葱蒜、巧克力和骨头，患病时先咨询兽医。</p>
          </template>
          <template v-if="tab===4">
            <h3>{{pet.id===12||pet.profile?'一般健康关注':'建议关注的健康风险'}}</h3>
            <ul><li v-for="d in pet.risks" :key="d">{{d}}</li></ul>
            <p>这里只列出部分风险，条目数不能用来比较患病概率。出现异常请找执业兽医检查。</p>
          </template>
        </div>
      </section>
      <section class="z-paper">
        <h3>七项属性 <small>满分 10 分</small></h3>
        <PetRadar :pet="pet"/>
        <details><summary>评分方法与资料来源</summary>
          <p>分数均为 1 至 10 的整数，越高表示该特征越强。{{pet.cat||pet.profile?'本页七项属性为晴屿根据公开描述整理的参考判断。':'本页根据 AKC 五级数据换算。友善度为对家人的亲近度与对陌生人的开放度相加，其余六项乘以 2。'}}</p>
          <p>饲养难度综合日常打理、活动、训练和健康负担，由晴屿评估。两分一星，1–4 分较适合新手，5–7 分需要经验，8–10 分为高挑战。体型为同类中的相对分组。</p>
          <p>成年体重参考 {{pet.weightSource||reference}}，寿命参考 {{pet.lifeRef?'PetMD 的家猫通用资料':reference}}。{{pet.profile?'地方群体差异较大，数据只作概览。':'英制重量已换算为千克并取近似值。'}}请勿把体重区间当作增重或减重目标。</p>
          <p>低掉毛取掉毛程度 ≤ 3，有娃友好取儿童友好度 ≥ 8。适合公寓综合体型、活动空间和声音需求评估，仍需满足运动和陪伴需求。</p>
          <a :href="source(pet)" target="_blank" rel="noopener noreferrer">{{pet.profileName||((pet.cat?'CFA 爱猫协会':'AKC 美国养犬俱乐部')+' · '+pet.en)}} ↗</a>
          <a v-if="pet.weightRef" :href="pet.weightRef" target="_blank" rel="noopener noreferrer">多多宠物网 · 成年公猫体重 ↗</a>
          <a v-if="pet.lifeRef" :href="pet.lifeRef" target="_blank" rel="noopener noreferrer">PetMD · 家猫寿命 ↗</a>
          <a v-if="pet.ref" :href="pet.ref" target="_blank" rel="noopener noreferrer">{{reference}} · 品种与养护 ↗</a>
          <a href="/pets/sources.txt" target="_blank" rel="noopener">Pexels · 照片和视频署名 ↗</a>
        </details>
      </section>
    </div>
  </div>
  <footer class="z-actions">
    <div v-if="link" class="z-copy"><input :value="link" readonly aria-label="品种链接" @click="$event.target.select()"><button @click="copy"><Copy :size="15"/>{{hint}}</button></div>
    <div class="row">
      <button class="z-action" :disabled="busy" :aria-pressed="liked" @click="emit('like')"><Heart :size="22" :fill="liked?'currentColor':'none'"/>{{liked?'已收藏':'收藏'}}</button>
      <button class="z-action" @click="share"><Share2 :size="22"/>分享</button>
      <button class="primary" :aria-pressed="added" @click="emit('toggle')"><component :is="added?Check:Plus" :size="19"/>{{added?'移出对比':'加入对比'}}</button>
    </div>
  </footer>
</div>
</template>
