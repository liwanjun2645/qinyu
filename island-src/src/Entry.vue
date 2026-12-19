<script setup>
import {MapPin,Heart,Ellipsis,Images} from 'lucide-vue-next'
import {photoUrl,cnDate,week} from './model'
import Cat from './Cat.vue'
defineProps({r:Object,compact:Boolean})
defineEmits(['edit','preview'])
</script>
<template>
<article class="entry" :class="{compact}">
  <header class="row">
    <button class="entry-date" @click="$emit('edit',r)">{{cnDate(r.date,!compact)}} <small>{{week(r.date)}}</small></button>
    <span v-if="r.mood" class="mood-chip"><Cat :mood="r.mood"/>{{r.mood}}</span>
    <span v-if="r.sample" class="sample">示例</span>
    <button v-if="r.readonly" class="end shared-tag" @click="$emit('edit',r)">对方分享</button>
    <button v-else aria-label="编辑记录" class="icon end" @click="$emit('edit',r)"><Ellipsis/></button>
  </header>
  <button class="paragraph" v-if="r.text" @click="$emit('edit',r)">{{r.text}}</button>
  <div v-if="r.photos.length" class="shots" :class="'size'+r.photos.length">
    <template v-for="(p,i) in r.photos" :key="p.id">
      <button v-if="!compact||i<3" @click="$emit('preview',r,i)" :aria-label="'查看照片 '+(i+1)">
        <img :src="photoUrl(r,p,true)" alt="生活照片" loading="lazy">
        <Heart v-if="p.favorite" class="heart" fill="currentColor" :size="18"/>
        <span class="extra" v-if="compact&&i===2&&r.photos.length>3"><Images :size="18"/> {{r.photos.length}}</span>
      </button>
    </template>
  </div>
  <button v-if="r.recipe&&!compact" class="recipe" @click="$emit('edit',r)"><b>修图灵感</b>{{r.recipe}}</button>
  <footer class="entry-meta row" v-if="r.location||r.couple">
    <span v-if="r.location"><MapPin :size="15"/>{{r.location}}</span>
    <span v-if="r.couple"><Heart class="pink" :size="14" fill="currentColor"/>我们</span>
  </footer>
</article>
</template>
