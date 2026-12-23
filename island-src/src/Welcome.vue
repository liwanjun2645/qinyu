<script setup>
import {ref,inject,nextTick} from 'vue'
import {MailOpen, Music2, Pause, Heart, Shell, RefreshCw, ChevronRight} from 'lucide-vue-next'
const props=defineProps({days:Number,direct:Boolean,initial:String,draw:{type:Function,required:true}})
defineEmits(['enter'])
const letter=ref(props.initial||(props.direct?props.draw():''))
const paper=ref(null)
function drawLetter(){
  letter.value=props.draw(letter.value)
  nextTick(()=>{if(paper.value)paper.value.scrollTop=0})
}
const {playing,toggle,unavailable:failed}=inject('music')
</script>
<template>
<section class="welcome">
  <header class="gift-header">
    <div class="wordmark"><img src="/island.svg" alt=""><b>晴屿</b><span>Her Little Island</span></div>
    <button class="skip-letter" @click="$emit('enter')">{{direct?'返回':'先去首页'}}<ChevronRight :size="15"/></button>
    <button class="music" :aria-label="playing?'暂停音乐':'播放音乐'" :aria-pressed="playing" @click="toggle"><Pause v-if="playing" :size="20"/><Music2 v-else :size="22"/></button>
    <small v-if="failed">请再点一次播放</small>
  </header>
  <Transition name="reveal" mode="out-in">
  <div v-if="!letter" class="intro">
    <div class="invite">
      <h1>给最爱的你<svg viewBox="0 0 53 46" fill="none" aria-hidden="true"><path d="M11 41C-5 5 11-5 21 17C42-10 63 10 11 41Z" stroke="#383349" fill="#ff8680" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 19Q9 12 12 13" stroke="white" stroke-width="3.1" stroke-linecap="round"/></svg></h1>
      <div class="days-line"><i/>我们在一起的第 <strong>{{ days }}</strong> 天<i/></div>
    </div>
    <button type="button" class="envelope" aria-label="打开信封" @click="drawLetter">
      <img class="mail-pups" src="/art/delivery.svg" width="600" height="466" alt="小白和小金毛一起送来贴着小猫邮票的信" fetchpriority="high">
      <span>To my love<svg viewBox="0 0 135 15" fill="none"><path d="M4 12Q64 -1 129 6Q79 6 49 12" stroke="currentColor" stroke-linecap="round" stroke-width="1.65"/></svg></span>
      <svg class="post" viewBox="0 0 200 154" fill="none" aria-hidden="true">
        <path d="M4 137C53 143 122 109 105 89C88 69 52 122 110 107Q148 98 158 58" stroke="white" stroke-width="2.4" stroke-dasharray="6 8" stroke-linecap="round"/>
        <path d="M106 27L192 5L169 63L145 45L130 55L128 37Z" fill="#fff" stroke="#465b7c" stroke-linejoin="round" stroke-width="2"/>
        <path d="M130 54L129 37L191 6L141 42Z" fill="#a6cffa"/><path d="M128 37L191 6L141 42L169 63M141 42L130 55" stroke="#465b7c" stroke-width="2.4" stroke-linejoin="round"/>
      </svg>
    </button>
    <button class="open-button" @click="drawLetter"><MailOpen :size="21"/>拆开这封信</button>
  </div>
  <div v-else class="letter-outer">
    <article ref="paper" class="paper">
      <div class="letter-seal"><Heart fill="currentColor" :size="18"/></div>
      <div class="letter-text" aria-live="polite"><div class="handwritten" :key="letter">{{letter}}</div></div>
      <div class="letter-end">
        <img src="/art/friends.svg" alt="一起靠在花丛里的小白和小金毛">
        <div class="signed">Her Little Island</div>
      </div>
      <div class="note-actions">
        <button class="next-note" @click="drawLetter"><RefreshCw :size="16"/>换一封</button>
        <button class="primary" @click="$emit('enter')"><Shell :size="18"/>{{direct?'回到晴屿':'进入晴屿'}}</button>
      </div>
    </article>
  </div>
  </Transition>
</section>
</template>
<style scoped>
.welcome{
  position:relative;min-height:100vh;min-height:100svh;isolation:isolate;overflow:hidden;
  color:var(--ink);background:#a8dcff url(/art/coast.webp) center/100% 100% no-repeat;
}
.gift-header{position:absolute;display:flex;align-items:center;justify-content:space-between;left:4%;right:4%;top:calc(3.8vh + env(safe-area-inset-top));z-index:2}
.gift-header .wordmark{font-size:1.22rem}
.skip-letter{display:inline-flex;align-items:center;gap:1px;margin-left:auto;margin-right:11px;min-height:42px;color:#254c76;font-size:.88rem;font-weight:550}
.gift-header small{position:absolute;top:100%;right:0}
.gift-header .music{flex:none}
.letter-text,.letter-end,.letter-seal,.note-actions{flex-shrink:0}
.letter-text{width:100%}
.note-actions{display:flex;align-items:center;justify-content:center;width:100%;gap:14px}
.note-actions button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:46px;padding:0 20px;font-size:.94rem}
.next-note{color:#2b5e94;background:#e5f2ff;border-radius:18px;font-weight:600}
@media(prefers-reduced-motion:no-preference){
 .handwritten{animation:ink-in .26s ease-out}
 @keyframes ink-in{from{opacity:.2;transform:translateY(4px)}}
}
@media(max-width:410px){
 .gift-header .wordmark span{display:none}
 .note-actions{gap:9px}
 .note-actions button{padding:0 14px;gap:5px;font-size:.89rem}
}
@media(max-width:345px){
 .note-actions button{padding:0 11px}
}
.music,.open-button{
  display:flex;align-items:center;justify-content:center;border-radius:99px;
  border:2px solid var(--ink);background:#fffdf6;box-shadow:0 3px 0 var(--ink);
  transition:box-shadow .15s,transform .15s,background-color .15s;
}
.music{width:45px;height:45px;box-shadow:0 2px 0 var(--ink)}
.music[aria-pressed=true]{background:#ffe59e}
.open-button{position:relative;gap:12px;padding:0 34px;height:clamp(52px,6.65vh,62px);font-size:1.12rem;font-weight:600;letter-spacing:.13em;background:var(--sea);color:white}
@media(hover:hover){.music:hover,.open-button:hover{transform:translateY(-2px);box-shadow:0 5px 0 var(--ink)}}
.music:active,.open-button:active{box-shadow:0 2px 8px #20457520}
.intro{
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  min-height:100vh;min-height:100svh;padding:calc(8vh + env(safe-area-inset-top)) 0 17vh;
  gap:clamp(18px,3vh,40px);
}
.invite{display:grid;justify-items:center;gap:clamp(10px,1.6vh,22px)}
.invite h1{position:relative;font:400 clamp(2.7rem,min(8vh,5.8vw),5rem)/1.15 Brush,KaiTi,serif;letter-spacing:.105em;color:#233c60}
h1 svg{position:absolute;width:.66em;right:-.74em;top:.04em;transform:rotate(-5deg)}
.days-line{display:flex;align-items:center;gap:.52em;font-size:clamp(.98rem,2.1vh,1.22rem);letter-spacing:.11em;color:#29486c;font-weight:500}
.days-line strong{position:relative;font:700 1.43em/1.2 Georgia,serif;color:var(--ink);letter-spacing:.03em}
.days-line strong:after{content:"";position:absolute;z-index:-1;left:-.11em;right:-.11em;height:.32em;bottom:.11em;background:#ffe18a;transform:rotate(-3deg);border-radius:75% 41% 87% 46%}
.days-line i{position:relative;display:block;width:clamp(25px,3.5vw,56px);height:1.5px;background:#416489;margin-right:.38em;transform:rotate(1deg)}
.days-line i:last-child{transform:rotate(179deg);margin:0 0 0 .38em}
.days-line i:after{content:'';position:absolute;width:7px;height:7px;top:-2.75px;right:-2px;background:#416489;transform:rotate(45deg)}
.envelope{display:block;position:relative;width:min(47vw,52vh,560px);line-height:0;overflow:visible;color:#344d6e}
.mail-pups{display:block;width:100%;height:auto}
.envelope span{position:absolute;display:block;white-space:nowrap;top:76.2%;left:48.6%;width:20%;font:550 min(2.5vw,2.78vh,30px)/1 Letter,cursive;transform:rotate(-8deg);pointer-events:none}
.envelope span svg{display:block;width:98%;height:auto}
.post{position:absolute;width:45%;top:21%;left:104%;transform:rotate(-7deg);pointer-events:none}
.letter-outer{display:grid;place-items:center;min-height:100vh;min-height:100svh;padding:calc(88px + env(safe-area-inset-top)) 18px calc(46px + env(safe-area-inset-bottom))}
.paper{
  position:relative;display:flex;align-items:center;flex-direction:column;overflow:auto;
  max-height:calc(100vh - 145px);max-height:calc(100svh - 145px - env(safe-area-inset-top) - env(safe-area-inset-bottom));width:min(100%,542px);
  padding:24px clamp(22px,5vw,44px) 32px;border-radius:16px;border:1.8px solid #33425d;
  background:repeating-linear-gradient(transparent 0 33px,#a8cce854 33px 34px) 0 21px,#fffdf6;box-shadow:0 6px 0 #32609843,0 18px 46px #24497520;
}
.handwritten{font:1.1rem/34px 'Kaiti SC',KaiTi,'Noto Serif CJK SC',serif;letter-spacing:.018em;white-space:pre-wrap;text-wrap:pretty;overflow-wrap:anywhere;width:100%;margin-top:12px}
.letter-end{display:flex;flex:none;align-items:center;justify-content:space-between;gap:8px;width:100%;margin:12px 0 17px}
.letter-end img{width:clamp(84px,29%,112px)}
.signed{color:#356498;font:clamp(1.2rem,6.3vw,1.84rem)/1.2 Letter,cursive;transform:rotate(-5deg)}
.paper .primary{flex-shrink:0}
.reveal-enter-active,.reveal-leave-active{transition:opacity .18s}
.reveal-leave-to,.reveal-enter-from{opacity:0}
@media(max-aspect-ratio:1/1){
  .welcome{background-image:url(/art/pocket.webp)}
  .gift-header{left:5.5%;right:5.5%;top:calc(2.8vh + env(safe-area-inset-top))}
  .gift-header .wordmark{font-size:1.04rem}
  .music{width:42px;height:42px}
  .intro{padding:calc(84px + env(safe-area-inset-top)) 0 18vh;gap:clamp(16px,3.9vh,46px)}
  .envelope{width:min(96vw,52vh,550px)}
  .envelope span{font-size:min(5.12vw,2.78vh,29.4px)}
  .invite h1{font-size:clamp(2.18rem,min(11.4vw,6.9vh),4.4rem)}
  .days-line{font-size:clamp(.87rem,3.85vw,1.125rem)}
  .post{display:none}
  .open-button{padding:0 28px;font-size:1rem;height:52px}
  .handwritten{font-size:1.03rem}
}
@media(max-height:680px) and (orientation:portrait){
  .intro{padding-bottom:14vh;gap:2.4vh}
  .envelope{width:min(96vw,49vh)}
  .envelope span{font-size:min(5.12vw,2.62vh)}
  .open-button{height:47px}
}
@media(max-height:550px) and (orientation:landscape){
  .intro{padding:38px 0 12vh;gap:10px}
  .invite h1{font-size:2rem}.invite{gap:6px}.envelope{width:44vh}.envelope span{font-size:2.35vh}
  .days-line{font-size:.87rem}.open-button{font-size:1rem;height:40px}.gift-header .wordmark span{display:none}
}
</style>
