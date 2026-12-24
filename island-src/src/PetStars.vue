<script setup>
import {Star} from 'lucide-vue-next'
defineProps({score:Number})
</script>
<template>
<span class="pet-stars" role="img" :aria-label="'饲养难度 '+score+' 分，满分 10 分'">
  <span v-for="n in 5" :key="n"><Star/><Star :style="{clipPath:'inset(0 '+(score>=n*2?0:score===n*2-1?50:100)+'% 0 0)'}"/></span>
</span>
</template>
<style scoped>
.pet-stars,.pet-stars span{display:inline-flex;position:relative;gap:1px;flex-shrink:0}
.pet-stars svg{width:1em;height:1em;fill:currentColor;color:#dde6ef;stroke-width:1.6}
.pet-stars svg+svg{position:absolute;inset:0;color:#f1a12c}
</style>
