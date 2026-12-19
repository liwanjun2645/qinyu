<script setup>
defineProps({wish:Boolean})
</script>
<template>
<svg class="keepsake" viewBox="0 0 154 118" fill="none" stroke="#3c3942" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  <g v-if="wish">
    <path stroke="#efa15d" d="M6 68Q41 37 84 37M13 72Q42 48 78 44" stroke-width="3"/>
    <path fill="#fffefa" stroke="#edc99e" d="M4 97q2-11 13-10c2-14 20-16 25-6q9-3 13 9 12-5 15 7Z"/>
    <ellipse fill="#da936d" opacity=".26" cx="88" cy="104" rx="48" ry="5" stroke="none"/>
    <path fill="#fffdf7" d="M90 57c16-9 36-4 40 14q13 19 10 5 12 6 2 16-5 4-12 4 2 10-10 9l-36-2q-9 2-11-5t5-11Z"/>
    <path d="M111 101q-3-9 5-12m-4 9q-10 1-10 5"/>
    <g transform="rotate(12 97 47)">
      <path fill="white" d="M75 44C54 46 55 23 64 22q6-2 13 5l4 2q2-5 8-5 3-4 7-1 4-2 8 1 4-1 8 1l5 3q11-14 19-4c7 9 0 21-12 20q3 5 0 10 5 6-1 10-1 5-7 6-4 5-12 3-7 4-13-1-6 1-10-4-5 0-7-6-5-5-1-9Z"/>
      <path stroke-width="4.3" d="M85 44v.5m20-1v.5"/>
      <path fill="#ff8f87" d="M91 53q2 12 7 3l1-4"/>
      <path d="M89 50q0 6 6 2 6 3 6-3m-6 3v-6"/>
      <path fill="#3c3942" d="M92 46q3-2 6 0-3 4-6 0Z"/>
      <path d="M80 52h4m21-1h5" stroke="#ffb0a0" stroke-width="4"/>
    </g>
    <path fill="#ffce58" d="M58 46q3-6 7-1l10 15 17 1q7 0 4 7L84 83l3 16q1 8-6 5L64 96l-16 8q-7 4-7-3l3-18-12-12q-5-6 2-8l16-3Z"/>
    <path d="M43 69l11-2 5-10" stroke="#fff5bf" stroke-width="4"/>
    <path d="M99 72c-13-6-22 0-20 6 2 7 11 8 20 4" fill="white"/>
    <path d="M57 79v1m14-2v1m-10 4q3 4 6 0" stroke-width="2.5"/>
    <path d="M35 19q-8-6-10 2c-2 6 12 11 12 11s10-11 5-15q-4-3-7 2" fill="#ff978a"/>
  </g>
  <g v-else>
    <path stroke="white" stroke-width="3" d="M3 91q12 5 24-1 10 6 21 0m57-1q10 6 22 0 10 5 23-1"/>
    <ellipse fill="#5e98b8" opacity=".21" cx="81" cy="104" rx="54" ry="6" stroke="none"/>
    <g transform="rotate(10 80 60)">
      <path fill="#e4b483" d="M58 17q-2-7 2-8l36-1q5 0 3 7l-4 13-34 1Z"/>
      <path d="M66 14h2m20-1h1m-12 4h2" stroke="#a7734c"/>
      <path fill="#defaff" d="M60 24h36l-2 9q0 4 8 7 13 4 12 17l-2 37q0 12-13 12H56q-11 0-12-11l-2-40q0-9 11-14 11-5 8-10Z"/>
      <path fill="#a9dcf0" stroke="none" d="M47 73q8-8 19-3 9 5 20 0 11-5 24 0l-2 24q-1 8-10 8H58q-10 0-10-10Z"/>
      <path fill="#f5ffff" d="M56 18h44q5 0 4 5 0 4-5 4H56q-5 0-5-4t5-5Z"/>
      <path d="M52 50q-5 4-3 13m56 16-1 12" stroke="white" stroke-width="5"/>
      <g transform="rotate(-24 77 71)">
        <rect x="55" y="57" width="44" height="32" rx="4" fill="#fff9ed"/>
        <path d="m56 60 20 16 22-16M56 86l15-14m27 14L84 72" stroke-width="1.55"/>
        <path d="M77 70c-5-6-12 0 0 8 13-8 6-14 0-8Z" fill="#ff817d" stroke-width="1.5"/>
      </g>
      <path fill="#ffaca9" d="M60 30l36-1-1 5-35 1Z"/>
      <path fill="#ff9994" d="M92 32q-16-13-17-4t15 7l-10 14 10-3 4-10 6 10 9 3-12-15q20 3 14-7-3-6-16 4Z"/>
      <circle cx="94" cy="33" r="4" fill="#ffd580"/>
    </g>
    <path d="M17 102h19m78-3h23m-14 8h20M25 82h9" stroke="white" stroke-width="3"/>
    <path fill="#ff9991" d="M26 48c-7-5-12 3 2 10 12-12 2-16-2-10Z"/>
  </g>
  <path fill="#ffdf78" stroke-width="1.7" d="M19 33l3 7 6 2-6 2-3 7-2-7-6-2 6-2Zm112-28 3 8 7 2-7 3-3 7-3-7-6-3 6-2Zm4 48 2 6 6 2-6 2-2 6-3-6-5-2 5-2Z"/>
</svg>
</template>
