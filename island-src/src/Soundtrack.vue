<script setup>
import {computed,inject} from 'vue'
import {Search,Play,Pause,LoaderCircle} from 'lucide-vue-next'
import {timeLabel,sourceName} from './music'
defineProps({busy:Boolean})
defineEmits(['pick'])
const {track,playing,loading,unavailable,position,duration,seek,toggle,storageNote}=inject('music')
const active=computed(()=>playing.value||loading.value)
const length=computed(()=>duration.value||track.value.duration||0)
</script>
<template>
<section class="soundtrack">
  <div class="song-line">
    <button class="turntable" :aria-label="loading?'取消加载':playing?'暂停配乐':'播放配乐'" :aria-pressed="active" @click="toggle">
      <LoaderCircle v-if="loading" class="turn" :size="19"/><Pause v-else-if="playing" :size="15" fill="currentColor"/><Play v-else :size="16" fill="currentColor"/>
    </button>
    <button class="track-name" :disabled="busy" @click="$emit('pick')">
      <strong>{{track.title}}</strong>
      <span>{{loading?'加载中…':track.artist}}{{track.id!=='breeze'&&!track.file?' · '+sourceName(track):''}}</span>
    </button>
    <button class="pick-music" :disabled="busy" @click="$emit('pick')"><Search :size="15"/>换歌</button>
  </div>
  <div class="song-line scrub" v-if="length&&!unavailable">
    <span>{{timeLabel(position)}}</span>
    <input type="range" min="0" :max="length" :disabled="!duration" step="0.1" :value="position" :style="{'--played':(position/length*100)+'%'}" aria-label="配乐进度" :aria-valuetext="timeLabel(position)+' / '+timeLabel(length)" @input="seek(Number($event.target.value))">
    <span>{{timeLabel(length)}}</span>
  </div>
  <p v-if="unavailable" role="alert">暂时无法播放。点播放键重试，或换一个版本。</p>
  <p v-if="storageNote">{{storageNote}}</p>
</section>
</template>
<style scoped>
.soundtrack{margin-top:14px;padding:12px 14px;border-radius:21px;background:linear-gradient(120deg,#ecf6ff,#f3f0ff)}
.song-line,.pick-music{display:flex;align-items:center;gap:11px}
.turntable{width:45px;height:45px;flex:none;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#317bd3 0 35%,#274679 36% 48%,#405984 49% 50%,#183759 51% 59%,#395577 60% 61%,#1b3254 62%);color:white;box-shadow:0 4px 10px #294f7524}
.turn{animation:turn .8s linear infinite}
@keyframes turn{to{transform:rotate(360deg)}}
.track-name{flex:1;text-align:left;min-height:44px}
.track-name strong,.track-name span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.track-name strong{font-size:.95rem}
.track-name span{font-size:.76rem;margin-top:3px;color:#536782}
.pick-music{gap:4px;min-height:39px;flex:none;background:#ffffffc7;color:#195eae;padding:0 11px;border-radius:20px;font-size:.85rem;font-weight:550}
.scrub{gap:8px;font-size:.71rem;color:#526480;margin-top:6px}
.scrub input{flex:1;min-width:0;appearance:none;min-height:24px;height:24px;cursor:pointer;padding:0;border:none;border-radius:6px;background:linear-gradient(to right,#4283d2 var(--played),#ccdbec var(--played)) center/100% 4px no-repeat}
.scrub input::-webkit-slider-thumb{appearance:none;border-radius:50%;background:white;width:14px;height:14px;box-shadow:0 1px 4px #19456955}
.scrub input::-moz-range-thumb{background:white;border:0;box-shadow:0 1px 4px #19456955}
p{margin:8px 0 0;color:#9d453a;font-size:.81rem}
</style>
