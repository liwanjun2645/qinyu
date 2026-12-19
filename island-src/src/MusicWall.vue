<script setup>
import {computed,inject,onBeforeUnmount,ref,watch} from 'vue'
import {ImagePlus,Play,Pause,ChevronRight,ChevronLeft,Cloud,CloudCheck,Search,RefreshCw,X,LockKeyhole,Trash2,Download,Heart,Disc3,Camera} from 'lucide-vue-next'
import {useWall} from './wall'
import SongPicker from './SongPicker.vue'
import Soundtrack from './Soundtrack.vue'
import {shanghai,cnDate} from './model'
const props=defineProps({samples:Boolean,visible:Boolean})
const {playing,loading,play,pause}=inject('music')
const {connected,status,busy,issue,message,photos,pending,saved,clearBackup,add,access,remove,refresh,sendLocal,backup,today}=useWall()
const example=['us','shore','sunset'].map(id=>({id,url:'/sample/'+id+'.jpg',sample:true}))
const list=computed(()=>photos.value.length?photos.value:props.samples?example:[])
const active=ref(''),dialog=ref(),input=ref(),opened=ref(false),mode=ref('show')
const selected=computed(()=>Math.max(0,list.value.findIndex(p=>p.id===active.value)))
const current=computed(()=>list.value[selected.value])
const preview=computed(()=>list.value.slice(0,3))
const code=ref(''),sliding=ref(false),start=ref(0)
let interval,x,y,ownsSound=false,shareSelection=false
const label=computed(()=>status.value==='offline'?'连接中断':connected.value?(pending.value.length?'有待同步':'已连接'):'仅本机')
function choose(i){active.value=list.value[i]?.id||''}
function step(n){
  const size=list.value.length
  if(size)choose((selected.value+n+size)%size)
}
function stop(){
  clearInterval(interval)
  sliding.value=false
  if(ownsSound)pause()
  ownsSound=false
}
function slideshow(){
  if(sliding.value)return stop()
  if(!list.value.length)return
  if(!playing.value&&!loading.value){ownsSound=true;play()}
  sliding.value=true
  interval=setInterval(()=>step(1),4600)
}
function open(panel='show',animate=false){
  mode.value=panel
  message.value=issue.value=''
  opened.value=true
  if(!dialog.value.open){
    if(dialog.value.showModal)dialog.value.showModal()
    else dialog.value.setAttribute('open','')
    document.body.classList.add('locked')
  }
  if(panel==='cloud')refresh(true)
  if(animate)slideshow()
}
function songSelected(){
  mode.value='show'
  ownsSound=sliding.value
}
function close(){
  if(busy.value)return
  stop()
  clearBackup()
  code.value=''
  opened.value=false
  if(dialog.value.close)dialog.value.close()
  else dialog.value.removeAttribute('open')
  document.body.classList.remove('locked')
}
function upload(){
  stop()
  if(!opened.value)open()
  mode.value='show'
  shareSelection=connected.value
  input.value.click()
}
async function picked(e){
  const files=Array.from(e.target.files)
  e.target.value=''
  if(!files.length)return
  await add(files,shareSelection)
  choose(0)
}
async function connect(){
  if(connected.value&&!confirm('确定在这台设备退出共享相册？再次查看需要输入相册码。'))return
  const value=code.value
  code.value=''
  await access(value)
  if(connected.value&&!issue.value&&!pending.value.length){mode.value='show';choose(0)}
}
function swipe(e){
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy))step(dx>0?-1:1)
}
function key(e){
  if(mode.value!=='show'||e.target?.tagName==='INPUT')return
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='ArrowRight')step(1)
}
function exportPart(offset){start.value=offset;backup(offset)}
watch(()=>list.value.length,size=>{if(!size)stop()})
onBeforeUnmount(()=>{
  if(opened.value)document.body.classList.remove('locked')
  stop()
})
</script>
<template>
  <section v-show="visible" class="wall-card" aria-label="音乐相册">
    <div class="wall-intro">
      <div class="wall-name"><button class="wall-title" @click="open()"><Disc3 :class="{spin:playing}" :size="22"/>音乐相册<ChevronRight :size="16"/></button>
        <button class="find-music" @click="open('songs')"><Search :size="14"/>搜歌</button>
      </div>
      <button class="wall-lock" @click="open('cloud')"><CloudCheck v-if="connected" :size="15"/><LockKeyhole v-else :size="13"/>{{label}} · {{connected?photos.length+' 张':'连接另一半'}}</button>
      <div class="wall-controls">
        <button class="wall-add" @click="upload"><ImagePlus :size="16"/>{{connected?'添加并同步':'添加照片'}}</button>
        <button v-if="list.length" class="wall-start" aria-label="播放音乐相册" @click="open('show',true)"><Play :size="15" fill="currentColor"/></button>
      </div>
    </div>
    <button class="wall-prints" aria-label="查看音乐相册" @click="open()">
      <span v-for="p of preview" :key="p.id" class="mini-print"><img :src="p.url" alt=""></span>
      <span v-if="!preview.length" class="mini-print blank"><Camera/></span>
      <Heart class="wall-heart" fill="#ff9489" :size="21"/>
      <span v-if="current?.sample" class="wall-example">示例</span>
    </button>
  </section>
  <dialog ref="dialog" class="wall-dialog" aria-label="我们的音乐相册" @cancel.prevent="close" @keydown="key" @click.self="close">
    <input type="file" multiple ref="input" accept="image/*" hidden aria-label="上传到音乐相册" @change="picked">
    <div class="wall-room">
      <div class="row wall-head">
        <button class="icon" :disabled="!!busy" :aria-label="mode==='show'?'关闭相册':'返回相册'" @click="mode==='show'?close():(mode='show',code='',clearBackup())">
          <X v-if="mode==='show'" :size="22"/><ChevronLeft v-else/>
        </button>
        <h2>{{mode==='show'?'音乐相册':mode==='songs'?'选择配乐':'相册同步'}}</h2>
        <button v-if="mode==='show'" class="cloud-state end" :disabled="!!busy" @click="stop();open('cloud')"><Cloud :size="17"/>{{label}}</button>
        <button v-else-if="mode==='cloud'" class="icon end" :disabled="!!busy" @click="refresh(true)" aria-label="刷新连接"><RefreshCw :size="18"/></button>
        <button v-else class="icon end" aria-label="关闭相册" @click="close"><X :size="20"/></button>
      </div>
      <div v-if="opened&&mode==='show'" class="wall-main">
        <template v-if="current">
          <div class="frame" @touchstart.passive="x=$event.touches[0].clientX;y=$event.touches[0].clientY" @touchend="swipe">
            <img :key="current.id" :src="current.url" alt="相册照片">
            <template v-if="list.length>1">
              <button aria-label="上一幅" @click="step(-1)"><ChevronLeft/></button>
              <button aria-label="下一幅" @click="step(1)"><ChevronRight/></button>
            </template>
            <span>{{selected+1}} / {{list.length}}</span>
          </div>
          <div class="row wall-caption">
            <span>{{current.sample?'示例照片 · 添加照片后替换':cnDate(shanghai(new Date(current.created)),true)+' · '+(current.remote?'已同步':'仅本机')}}</span>
            <template v-if="!current.sample">
              <a class="icon end" :href="current.url" :download="'晴屿-'+current.id.slice(0,8)+'.jpg'" aria-label="下载照片"><Download :size="19"/></a>
              <button class="icon" :disabled="!!busy" @click="stop();remove(current)" aria-label="删除这张照片"><Trash2 :size="18"/></button>
            </template>
          </div>
          <div class="wall-strip" v-if="list.length>1">
            <button v-for="(p,i) in list" :key="p.id" :aria-label="'第 '+(i+1)+' 张照片'" :aria-pressed="current.id===p.id" @click="choose(i)"><img :src="p.url" loading="lazy" alt=""></button>
          </div>
        </template>
        <div v-else class="wall-empty"><Camera :size="36"/><p>把喜欢的瞬间放进相册</p></div>
        <Soundtrack @pick="open('songs')" :busy="!!busy"/>
        <div class="wall-transport">
          <button v-if="current" class="soft" @click="slideshow"><Pause v-if="sliding" :size="16"/><Play v-else :size="16"/>{{sliding?'暂停放映':'音乐放映'}}</button>
          <button class="primary" :disabled="!!busy" @click="upload"><ImagePlus :size="18"/>{{connected?'添加并同步':'添加到本机'}}</button>
        </div>
        <small v-if="connected&&pending.length"><button :disabled="!!busy" @click="sendLocal">将本机 {{pending.length}} 张也同步给另一半</button></small>
        <small v-else>{{connected?'新照片自动同步到双方设备':'照片保存在当前浏览器，清理数据前请备份'}}</small>
      </div>
      <div v-else-if="opened&&mode==='cloud'" class="sync-settings">
        <div class="wall-cloud"><CloudCheck v-if="connected"/><LockKeyhole v-else/></div>
        <h3>{{connected?'已连接共享相册':'两个人的音乐相册'}}</h3>
        <p v-if="connected">双方都可以查看、添加和删除共享照片。打开页面时自动更新，停留期间每 20 秒检查一次。</p>
        <p v-else-if="status==='unbound'">站点还没有绑定云相册。照片会保留在本机，连接后可选择同步。</p>
        <p v-else-if="status==='unsupported'">此浏览器不支持保存照片，请用系统浏览器的普通模式打开。</p>
        <p v-else-if="status==='checking'">正在检查连接…</p>
        <p v-else>在两部手机上输入同一个私密相册码。仅音乐相册中新增的照片会自动共享，日记和普通相册保持私密。</p>
        <p v-if="status==='offline'" class="wall-warning">暂时连不上云相册，请检查网络后刷新。</p>
        <form v-if="!connected&&['locked','offline'].includes(status)" @submit.prevent="connect">
          <label>私密相册码<input type="password" placeholder="粘贴 32 位相册码" autocomplete="off" autocapitalize="none" required v-model.trim="code" maxlength="32" pattern="[0-9a-fA-F]{32}"></label>
          <button class="primary" :disabled="!!busy">连接相册</button>
          <small>连接有效期为 30 天，请只在自己的设备上使用。</small>
        </form>
        <button v-if="connected&&pending.length" class="soft" @click="sendLocal" :disabled="!!busy">同步本机的 {{pending.length}} 张照片</button>
        <template v-if="photos.length">
          <div class="backup-block">
            <b>备份相册</b>
            <small>下载压缩后的 JPG，每包最多 20 张。备份未加密，请妥善保管。</small>
            <button v-for="n in Math.ceil(photos.length/20)" :key="n" class="soft" :disabled="!!busy" @click="exportPart((n-1)*20)"><Download :size="16"/>生成备份 · 第 {{(n-1)*20+1}} 至 {{Math.min(n*20,photos.length)}} 张</button>
            <a v-if="saved" class="primary" :href="saved" :download="'晴屿相册-'+today()+'-'+(start/20+1)+'.zip'">下载第 {{start/20+1}} 包</a>
          </div>
        </template>
        <button v-if="connected" class="unlink" :disabled="!!busy" @click="connect">在这台设备上退出</button>
      </div>
      <SongPicker v-if="opened" v-show="mode==='songs'" @selected="songSelected"/>
      <div v-if="busy||issue||message" class="wall-feedback" role="status">
        {{busy||message}} <span v-if="!busy&&issue">{{issue}}</span>
      </div>
    </div>
  </dialog>
</template>
<style scoped src="./wall.css"></style>
