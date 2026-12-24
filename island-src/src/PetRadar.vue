<script setup>
import {computed} from 'vue'
import {metricNames} from './pets'
const props=defineProps({pet:Object})
const labels=computed(()=>metricNames(props.pet))
const point=(i,r)=>{
  const a=i*Math.PI*2/7
  return [165+Math.sin(a)*r,132-Math.cos(a)*r]
}
const shape=values=>values.map((n,i)=>point(i,n*8.9).join(',')).join(' ')
const ring=n=>shape(Array(7).fill(n))
</script>
<template>
<svg viewBox="0 0 330 264" role="img" class="pet-radar" :aria-label="labels.map((s,i)=>s+' '+pet.scores[i]+' 分').join('，')">
  <polygon v-for="n in [10,8,6,4,2]" :key="n" :points="ring(n)" fill="#f4f9ff" stroke="#dce9f9"/>
  <line v-for="(_,i) in labels" :key="i" x1="165" y1="132" :x2="point(i,89)[0]" :y2="point(i,89)[1]" stroke="#dce9f9"/>
  <polygon :points="shape(pet.scores)" fill="#3189ff" fill-opacity=".22" stroke="#2075dd" stroke-width="2" stroke-linejoin="round"/>
  <g v-for="(s,i) in labels" :key="s">
    <circle :cx="point(i,pet.scores[i]*8.9)[0]" :cy="point(i,pet.scores[i]*8.9)[1]" r="3.6" stroke="white" stroke-width="1.4" fill="#217cf0"/>
    <text :transform="'translate('+point(i,[116,122,124,121,121,124,122][i])+')'" font-size="12" text-anchor="middle" fill="#425a75">{{s}}<tspan x="0" dy="16" font-size="14" font-weight="700" fill="#1266c5">{{pet.scores[i]}}</tspan></text>
  </g>
</svg>
</template>
