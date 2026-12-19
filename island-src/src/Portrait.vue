<script setup>
import Cat from './Cat.vue'
defineProps({face:String,mood:String})
</script>
<template>
<span class="portrait" :class="'face-'+face" aria-hidden="true">
  <Cat v-if="face==='cat'||face==='kitten'" :mood="mood||(face==='kitten'?'感动':'平静')"/>
  <svg v-else viewBox="0 0 76 70" fill="none" stroke="#352923" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7">
    <g v-if="face==='gold'">
      <path fill="#f19979" d="M17 67q0-17 21-17t21 17"/>
      <path fill="#f5d1a3" d="M13 32C13 18 22 9 39 10c17 0 26 13 25 26 0 12-8 22-27 22-17 0-25-9-24-26Z"/>
      <path fill="#eeba85" d="M23 15C12 17 0 37 5 46q6 8 13-3l3-10m33-17c12 6 22 24 17 31-4 5-10 2-13-4l-3-9"/>
      <path stroke="#9b6a43" d="M31 19l1 2m11-3 2 2"/>
    </g>
    <g v-else>
      <path fill="#fffdf9" d="M18 67q2-18 22-18t19 18"/>
      <path fill="#fffefa" d="M16 32C4 34 1 21 7 15q4-7 14 0l4 3q2-5 8-4 4-4 8-1 5-1 9 3l3 2c8-12 19-7 18 3 0 7-5 11-12 11l1 6q4 2 1 6 1 3-3 5-2 6-9 6-6 4-12 2-6 2-10-1-8 0-11-6-4-1-2-6-3-4 1-7Z"/>
    </g>
    <g fill="#f79c88" stroke="none" opacity=".72"><ellipse cx="23" cy="41" rx="4" ry="2.6"/><ellipse cx="52" cy="41" rx="4" ry="2.6"/></g>
    <path v-if="mood==='开心'||mood==='感动'" d="M24 34q3-6 6 0m15 0q3-6 6 0"/>
    <path v-else-if="mood==='疲惫'||mood==='平静'" d="M24 33q3 4 6 0m15 0q3 4 6 0"/>
    <path v-else-if="mood==='难过'" d="m24 34 6-2m15 0 6 2"/>
    <path v-else d="M27 33v1m21-1v1" stroke-width="4.5"/>
    <path v-if="mood==='开心'" fill="#f7857f" d="M34 43q0 11 7 4v-4"/>
    <path d="M32 40q1 5 6 1 4 4 6-1m-6 1v-4"/>
    <path d="M35 36q3-2 6 0-2 4-6 0" fill="#352923"/>
  </svg>
</span>
</template>
