<script setup>
import {computed,inject,onBeforeUnmount,ref,shallowRef,watch} from 'vue'
import {Search,Play,Plus,Trash2,Music2,LoaderCircle,ChevronRight,Disc3,Volume2,X} from 'lucide-vue-next'
import {request} from './wall'
import {breeze,sourceName,timeLabel} from './music'
const emit=defineEmits(['selected'])
const {track,playing,recent,local,select,addFile,forget,storageNote}=inject('music')
const term=ref(''),searched=ref(''),results=shallowRef([]),searching=ref(false),message=ref(''),input=ref(),fileInput=ref()
const matches=computed(()=>{
  const q=term.value.trim().toLowerCase()
  return [breeze,...local.value,...recent.value].filter(r=>!q||(r.title+' '+r.artist).toLowerCase().includes(q))
})
const sections=computed(()=>{
  const seen=new Set(results.value.map(t=>t.id))
  const mine=matches.value.filter(t=>!seen.has(t.id))
  return [
    {name:'在线歌曲',list:results.value},
    {name:'我的音乐',list:mine.filter(t=>t.file||t.id===breeze.id)},
    {name:'最近播放',list:mine.filter(t=>!t.file&&t.id!==breeze.id),history:true}
  ].filter(group=>group.list.length)
})
let searchID=0,controller
function reset(){
  ++searchID
  controller?.abort()
  searching.value=false;searched.value=message.value='';results.value=[]
}
watch(term,reset,{flush:'sync'})
onBeforeUnmount(reset)
async function search(q=term.value.trim()){
  if(!q||searching.value)return
  term.value=q
  input.value?.blur()
  const stamp=++searchID
  results.value=[];message.value='';searching.value=true;searched.value=q
  controller=new AbortController()
  try{
    const data=await request('music/find','POST',q,false,{},controller.signal)
    if(stamp!==searchID)return
    results.value=data.songs
    if(!data.songs.length)message.value=data.partial?'部分曲库暂时连不上，其他曲库没有找到可播版本。':'没有找到可在网页播放的版本。试试只搜歌名，或从手机添加。'
    else if(data.partial)message.value='部分曲库暂时连不上，先听听这些吧。'
  }catch{if(stamp===searchID)message.value='暂时连不上曲库，请重试或选择本机音乐。'}
  finally{if(stamp===searchID)searching.value=false}
}
function importSong(e){
  const file=e.target.files?.[0]
  e.target.value=''
  if(!file)return
  if(!file.size||!(/\.(mp3|m4a|aac|wav|flac|ogg|opus|webm)$/i.test(file.name)||file.type.startsWith('audio/'))){
    message.value='请选择可播放的音频文件，例如 MP3、M4A。'
    return
  }
  addFile(file)
  term.value=''
  emit('selected')
}
function remove(t){
  if(!t.file||confirm('从本机曲库移除《'+t.title+'》？手机中的原文件会保留。'))forget(t)
}
function choose(t){
  select(t)
  emit('selected')
}
</script>
<template>
  <section class="song-picker">
    <form class="song-search" role="search" @submit.prevent="search()">
      <label><Search :size="18"/><input ref="input" v-model="term" placeholder="搜歌名或歌手" type="search" maxlength="72" aria-label="搜歌名或歌手" enterkeyhint="search" autocomplete="off" autocapitalize="off">
        <button v-if="term" type="button" aria-label="清空关键词" @click="term='';input.focus()"><X :size="16"/></button>
      </label>
      <button type="submit" :disabled="!term.trim()||searching">搜索</button>
    </form>
    <div class="song-list">
      <div class="song-tips" v-if="!term">
        <button v-for="s in ['纯音乐','钢琴','晴天','Lofi']" :key="s" @click="search(s)">{{s}}</button>
      </div>
      <div role="status" class="lookup-note" v-if="searching"><LoaderCircle class="spin" :size="18"/>正在找可以播放的版本…</div>
      <div role="status" class="lookup-note" v-else-if="message">{{message}}</div>
      <button v-if="term.trim()&&!searched" class="search-shortcut" @click="search()"><Search :size="17"/><span>在线搜索「{{term.trim()}}」</span><ChevronRight :size="16"/></button>
      <button class="add-song" v-if="!results.length&&!searching" @click="fileInput.click()">
        <i><Plus :size="23"/></i><span>从手机添加音乐<small>只保存在当前浏览器</small></span><ChevronRight :size="18"/>
      </button>
      <input ref="fileInput" hidden type="file" accept="audio/*,.mp3,.m4a,.wav,.flac,.aac,.ogg" aria-label="选择本机歌曲" @change="importSong">
      <p v-if="storageNote" class="lookup-note">{{storageNote}}</p>
      <section v-for="group of sections" :key="group.name">
        <h3>{{group.name}}<small>{{group.list.length}}</small></h3>
        <div class="song-row" v-for="t of group.list" :key="t.id">
          <button class="song-result" @click="choose(t)" :aria-label="'播放 '+t.title+' · '+t.artist" :aria-pressed="track.id===t.id">
            <span class="sleeve" :style="{'--tone':(t.title.charCodeAt(0)*13+t.title.length*12)%360}"><Disc3 v-if="!t.file" :size="23"/><Music2 v-else :size="20"/></span>
            <span class="song-copy"><b>{{t.title}}</b><small>{{t.artist}} · {{sourceName(t)}}{{t.duration?' · '+timeLabel(t.duration):''}}</small></span>
            <Volume2 v-if="t.id===track.id&&playing" :size="19"/><Play v-else :size="16" fill="currentColor"/>
          </button>
          <button v-if="t.file||group.history" class="forget-song" @click="remove(t)" :aria-label="(t.file?'移除歌曲 ':'移除播放记录 ')+t.title"><Trash2 :size="16"/></button>
        </div>
      </section>
      <p class="music-privacy">在线搜索会把关键词发送给网易云音乐和 Audius。可播放的版本因地区和授权而异。最近播放和本机音乐只保存在当前浏览器。</p>
    </div>
  </section>
</template>
<style scoped>
.song-picker{display:flex;min-height:0;flex-direction:column;height:min(660px,74vh);height:min(660px,74dvh);color:var(--ink);background:white}
.song-search,.song-search label,.song-row,.song-result,.song-tips,.search-shortcut,.add-song,.lookup-note{display:flex;align-items:center;gap:10px}
.song-search{padding:12px 16px 4px;gap:6px}
.song-search label{background:#f0f4fa;gap:6px;border-radius:16px;padding:0 5px 0 13px;flex:1;min-width:0;color:var(--muted)}
.song-search input{border:none;background:none;min-height:45px;padding:0;outline:none;flex:1}
.song-search label:focus-within{box-shadow:inset 0 0 0 1.5px #81b7f5}
.song-search input::-webkit-search-cancel-button{display:none}
.song-search button{height:44px;min-width:34px}
.song-search>button{font-weight:600;color:var(--blue);padding:0 6px}
.song-search>button:disabled{cursor:default}
.song-list{overflow:auto;overscroll-behavior:contain;padding:10px 18px calc(22px + env(safe-area-inset-bottom))}
.song-tips{gap:7px;flex-wrap:wrap;margin-bottom:16px}
.song-tips button{background:#edf5ff;border-radius:36px;padding:7px 13px;color:#355e96;font-size:.82rem;min-height:36px}
.song-row{gap:0}
.song-row+.song-row{border-top:1px solid var(--line)}
.song-result{flex:1;min-height:69px;text-align:left;padding:7px 5px 7px 0;gap:12px}
.song-result>svg,.song-result[aria-pressed=true],.search-shortcut,.add-song>svg{color:var(--blue)}
.song-copy,.search-shortcut span{flex:1;min-width:0}
.song-copy b,.song-copy small,.search-shortcut span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.song-copy b{font-size:.95rem;font-weight:550}
.song-copy small,.add-song small{font-size:.78rem;display:block;margin-top:3px}
.sleeve,.add-song i{width:43px;height:43px;flex:none;display:grid;place-items:center;border-radius:13px;color:hsl(var(--tone),47%,36%);background:linear-gradient(137deg,hsl(var(--tone),70%,94%),hsl(var(--tone),65%,79%))}
.add-song{width:100%;text-align:left;border-radius:19px;background:linear-gradient(110deg,#e5f2ff,#f2eeff);padding:14px 12px;font-weight:600;font-size:.94rem;gap:12px}
.add-song span{flex:1}
.add-song small{font-weight:400}
.add-song i{color:var(--blue);background:#ffffffda}
.search-shortcut{width:100%;text-align:left;min-height:48px;margin-bottom:9px}
.forget-song{width:38px;min-height:46px;color:var(--muted)}
h3{font-size:1rem;margin:22px 0 6px}
h3 small{margin-left:7px;font-weight:400}
.music-privacy,.lookup-note{color:var(--muted);font-size:.78rem;line-height:1.65;margin-top:17px}
.lookup-note{justify-content:center;margin:12px auto 16px;font-size:.86rem}
.spin{animation:spinning .85s linear infinite}
@keyframes spinning{to{transform:rotate(1turn)}}
</style>
