<script setup>
import {BookHeart,Clapperboard,Drama,TvMinimal,Plus,Star} from 'lucide-vue-next'
import {units} from './model'
defineProps({b:Object,compact:Boolean,busy:Boolean})
defineEmits(['edit','step'])
</script>
<template>
<article class="book row">
  <button class="book-content row" @click="$emit('edit',b)">
    <span :class="'book-art kind'+b.type"><component :is="({影视:Clapperboard,小说:BookHeart,综艺:TvMinimal,漫剧:Drama})[b.type]" :size="27"/><span>{{b.type}}</span></span>
    <div class="book-text">
      <div class="row"><b>{{b.title}}</b><span class="sample" v-if="b.sample">示例</span></div>
      <div class="progress-meta">{{b.state}} · {{b.value}}{{b.total?' / '+b.total:''}} {{units(b.type)}} <span v-if="b.score"><Star :size="14" fill="currentColor"/> {{b.score}}</span></div>
      <div class="meter" v-if="b.total"><i :style="{width:(b.value/b.total*100)+'%'}"/></div>
      <small v-if="b.author">{{b.author}}</small>
      <small v-if="!compact&&b.tags.length">{{b.tags.map(t=>'#'+t).join('　')}}</small>
    </div>
  </button>
  <button class="icon step" v-if="b.state==='在看'" :aria-label="'看完下一'+units(b.type)" @click="$emit('step',b)" :disabled="busy"><Plus :size="20"/></button>
</article>
</template>
