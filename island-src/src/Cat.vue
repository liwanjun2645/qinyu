<script setup>
defineProps({mood:{type:String,default:'开心'}})
</script>
<template>
<svg viewBox="0 0 64 58" fill="none" stroke-linecap="round" stroke-linejoin="round" class="cat" aria-hidden="true">
  <path d="M9 25Q7 5 12 5Q16 4 26 14Q32 12 38 14Q47 4 52 5Q57 6 55 25C65 44 53 53 32 53S-1 44 9 25Z" :fill="({'感动':'#fff6ec','平静':'#eff8ff','疲惫':'#f0efed','难过':'#e6effb'})[mood]||'#fff2d6'" stroke="#806357" stroke-width="2.4"/>
  <path d="M13 21L14 11L22 17M51 21L50 11L42 17" fill="#ffb1a4"/>
  <path d="M28 14l2 5m5-5-1 4" stroke="#d9aa85" stroke-width="2.6"/>
  <g fill="#f7a49f"><ellipse cx="15" cy="37" rx="5" ry="3"/><ellipse cx="49" cy="37" rx="5" ry="3"/></g>
  <g stroke="#674f49" stroke-width="2.6">
    <path v-if="mood==='开心'" d="M15 31q4-8 9 0m16 0q4-8 9 0M26 36q6 15 12 0Z" fill="#ff998e"/>
    <path v-else-if="mood==='感动'" fill="#ff8088" stroke="#ee7882" d="M20 35q-10-10-5-11 3-1 5 3 2-4 5-3 5 2-5 11ZM44 35q-10-10-5-11 3-1 5 3 2-4 5-3 5 2-5 11Z"/>
    <path v-else-if="mood==='疲惫'" d="M15 30q4 4 9 0m16 0q4 4 9 0M29 40a3 4 0 1 1 6 0a3 4 0 1 1-6 0" fill="#956c62"/>
    <g v-else-if="mood==='难过'"><path d="M16 27l6-3m20 0 6 3M30 40q2-3 4 0M19 32h1m24 0h1"/><path d="M19 34q-6 8 0 8t0-8M45 34q-6 8 0 8t0-8" stroke="#85b5e6" fill="#bfe7ff"/></g>
    <path v-else d="M18 29v3m28-3v3"/>
    <path v-if="['平静','感动'].includes(mood)" d="M26 36q2 5 6 0 4 5 6 0"/>
    <path stroke-width="1.8" d="M9 32 3 30m6 7-7 1m53-6 6-2m-6 7 7 1"/>
  </g>
</svg>
</template>
