<script setup>
import {onMounted,ref} from 'vue'
import {Copy,Check,MailOpen} from 'lucide-vue-next'
import QRCode from 'qrcode'
import {giftDay} from './model'
const day=giftDay(location.hash)
const link=location.origin+'/'+(day?'#day='+day:'')
const image=ref(''),done=ref(false),manual=ref(false),field=ref()
onMounted(async()=>{
  document.title='晴屿 · 扫码拆信'
  try{image.value=await QRCode.toDataURL(link,{width:720,margin:4,errorCorrectionLevel:'M',color:{dark:'#163956',light:'#ffffff'}})}catch{manual.value=true}
})
async function copy(){
  try{
    await navigator.clipboard.writeText(link)
    done.value=true
    setTimeout(()=>done.value=false,2500)
  }catch{
    manual.value=true
    setTimeout(()=>{field.value?.select();field.value?.setSelectionRange(0,link.length)},50)
  }
}
</script>
<template>
  <main class="share-page">
    <article>
      <div class="wordmark"><img src="/island.svg" alt=""><b>晴屿</b><span>Her Little Island</span></div>
      <h1>给最爱的你</h1>
      <img class="dogs" src="/art/friends.svg" alt="靠在一起的小白和小金毛">
      <img v-if="image" :src="image" class="qr" alt="打开晴屿演示的二维码">
      <p>用微信扫一扫，拆开这封信</p>
      <button class="primary" @click="copy"><Check v-if="done" :size="18"/><Copy v-else :size="18"/>{{done?'已复制，可以发给她了':'复制拆信链接'}}</button>
      <label v-if="manual">长按复制完整链接<input ref="field" :value="link" readonly @focus="$event.target.select()"></label>
      <a :href="link"><MailOpen :size="18"/>自己先看看</a>
      <small>免登录体验版 · 拿到链接的人都能打开</small>
    </article>
  </main>
</template>
<style scoped>
.share-page{min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:22px 16px;background:#bbdeff url(/art/coast.webp) center/100% 100% no-repeat}
article{display:flex;align-items:center;flex-direction:column;gap:14px;background:#fffdf7;box-shadow:0 5px 0 #24354a52;border:2px solid var(--ink);padding:22px 18px;width:min(100%,376px);border-radius:24px;color:#21517f}
h1{font:400 2.45rem/1.3 Brush,serif;letter-spacing:.08em}
.dogs{width:116px;margin:-7px 0 -18px;position:relative}
.qr{display:block;width:min(64vw,247px);border-radius:15px;border:1px solid #d2e6fa}
.primary{width:min(100%,240px)}
label{font-size:.9rem;text-align:center}
a{display:flex;align-items:center;gap:7px;padding:6px 9px}
small{text-align:center}
@media(max-aspect-ratio:1/1){.share-page{background-image:url(/art/pocket.webp)}}
</style>
