<script setup>
import {ArrowUpRight} from 'lucide-vue-next'
import {photoUrl} from './model'
defineProps({photos:Array})
defineEmits(['make'])
</script>
<template>
<div class="photo-actions">
  <button type="button" class="collage-cta" @click="$emit('make','collage')">
    <span>照片拼图<ArrowUpRight :size="15"/></span><small>选 1 至 9 张</small>
    <i class="prints" aria-hidden="true">
      <img v-for="(src,i) in ['flower','shore']" :key="src" :src="photos[i]?photoUrl(photos[i].r,photos[i].p):'/sample/'+src+'.jpg'" alt="">
    </i>
  </button>
  <button type="button" class="post-cta" @click="$emit('make','card')">
    <span>回忆卡片<ArrowUpRight :size="15"/></span><small>写一句心里话</small>
    <i aria-hidden="true"><img src="/art/friends.svg" alt=""></i>
  </button>
</div>
</template>
<style scoped>
.photo-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;min-width:0}
button{position:relative;isolation:isolate;overflow:hidden;text-align:left;min-height:96px;padding:17px 0 17px clamp(11px,2vw,22px);border:1px solid #a3c7e4;border-radius:18px;box-shadow:0 3px #c8dfee78}
span{display:flex;gap:3px;align-items:center;font-weight:650;font-size:1.04rem;letter-spacing:.04em}
small{display:block;margin-top:4px;color:#406789;font-size:.83rem}
.collage-cta{background:linear-gradient(122deg,#e5f5ff,#c5e5fa)}
.post-cta{background:linear-gradient(128deg,#fffaf0,#ffedcf);border-color:#e3c79e}
.post-cta small{color:#93624d}
i{position:absolute;width:min(41%,105px);right:3%;bottom:10%;z-index:-1;pointer-events:none}
.post-cta img{width:100%;display:block;transform:rotate(5deg)}
.prints{width:min(34%,78px);aspect-ratio:1;bottom:4%;right:6%}
.prints img{position:absolute;width:76%;height:85%;object-fit:cover;border:3px solid white;border-bottom-width:9px;box-shadow:0 3px 6px #32557636;transform:rotate(-12deg);left:0;top:0}
.prints img+img{transform:rotate(12deg);left:30%;top:14%}
@media(max-width:490px),(min-width:761px) and (max-width:1080px){
  .photo-actions{gap:9px}button{min-height:86px;padding:13px 0 16px 11px;border-radius:16px}span{font-size:.96rem}small{font-size:.73rem}
  i{right:2%;bottom:5%;width:39%}.prints{width:32%;right:6%;bottom:6%}
}
@media(max-width:373px),(min-width:761px) and (max-width:835px){button{padding:10px 0 28px 10px}i{width:33%}.prints{width:28%}span{font-size:.89rem}}
</style>
