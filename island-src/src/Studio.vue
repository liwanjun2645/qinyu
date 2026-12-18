<script setup>
import {computed,markRaw,onBeforeUnmount,onMounted,reactive,ref,watch} from 'vue'
import {X,ChevronLeft,ChevronRight,ZoomIn,RotateCcw,Check,Download,ImagePlus,Shuffle,Share2,Trash2,NotebookPen,Images,Move,Heart,Mail,Camera,Film,BookOpen,Plus} from 'lucide-vue-next'
import {photoUrl,today,together} from './model'
import {preparePhoto} from './client'
import {formats,layouts,finishes,captions,geometry,split,clamp,coverSize,thumbnail,renderPrint,printFile,loadImage} from './prints'

const props=defineProps({mode:String,pool:Array,seed:Array,since:String})
const emit=defineEmits(['close','use'])
const dialog=ref(),canvas=ref(),controls=ref(),worktop=ref()
const available=ref({width:0,height:0})
const paperWidth=computed(()=>Math.min(available.value.width,available.value.height*1000/shapes.value.height))
let resize
const style=reactive({
  mode:props.mode,theme:'post',format:'3:4',layout:props.seed.length===3?'主图':'均分',
  gap:16,round:10,bg:'#fffdf7',sticker:true,caption:captions[0],note:'',
  date:props.seed[0]?.r.date||today(),start:props.since
})
const card=computed(()=>style.mode==='card')
const options=computed(()=>({...style,days:style.start&&style.date?together(style.date,style.start):0}))
const icons={post:Mail,instant:Camera,film:Film,love:Heart,daily:BookOpen}
const palette=['#fffdf7','#b6e1ff','#f9d7de','#ffe6a6','#afdac4','#222634']
const tab=ref(card.value?'模板':'排版')
const items=ref([]),index=ref(0),error=ref(''),busy=ref(''),dirty=ref(false)
const current=computed(()=>items.value[index.value])
const shapes=computed(()=>geometry(items.value.length,style))
const selectedCell=computed(()=>{
  const cell=shapes.value.cells[index.value]
  if(!cell)return {}
  const h=shapes.value.height
  return {left:cell.x/10+'%',top:cell.y*100/h+'%',width:cell.w/10+'%',height:cell.h*100/h+'%',borderRadius:style.round/10+'%'}
})
const result=ref(null),picker=ref(false),selection=ref([]),extras=ref([])
const sourceList=computed(()=>[...extras.value,...props.pool])
const hasSamples=computed(()=>items.value.length&&items.value.every(o=>o.sample))
const selectedCount=computed(()=>selection.value.length)
const supportsShare=computed(()=>!!(result.value && navigator.share && navigator.canShare?.({files:[result.value.file]})))
const sticker=ref(null),couple=ref(null)
const pup=computed(()=>style.theme==='love'?couple.value:sticker.value)
const defaults={zoom:1,x:.5,y:.5}
let frame,closed=false,autoDate=true
const urls=new Set()
function dispose(url){if(urls.delete(url))URL.revokeObjectURL(url)}
function hold(url){urls.add(url);return url}
function repaint(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
    if(!canvas.value||!items.value.length||closed)return
    renderPrint(canvas.value,items.value,options.value,pup.value).catch(err=>{error.value=err.message})
  })
}
watch([items,options,pup],repaint,{deep:true,flush:'post'})
watch([items,options],()=>{if(!busy.value)dirty.value=true},{deep:true,flush:'sync'})
watch(tab,()=>controls.value?.scrollTo?.(0,0))
function switchMode(mode){
  style.mode=mode
  tab.value=card.value?'模板':'排版'
}
function showPicker(){
  error.value=''
  selection.value=items.value.map(item=>item.source)
  picker.value=true
}
function toggleSource(o){
  error.value=''
  const i=selection.value.findIndex(a=>a.p.id===o.p.id)
  if(i!==-1)selection.value.splice(i,1)
  else if(selectedCount.value<9)selection.value.push(o)
}
function order(o){return selection.value.findIndex(s=>s.p.id===o.p.id)+1}
async function addFromPhone(e){
  const files=Array.from(e.target.files||[])
  e.target.value=''
  if(!files.length||busy.value)return
  const replace=selection.value.every(o=>o.r.sample)
  if(files.length+(replace?0:selectedCount.value)>9){error.value='最多选 9 张。请先取消几张，再添加。';return}
  busy.value='正在处理照片…'
  error.value=''
  try{
    for(const file of files){
      const p=await preparePhoto(file)
      if(closed){URL.revokeObjectURL(p.url);return}
      if(replace&&selection.value.every(o=>o.r.sample))selection.value=[]
      hold(p.url)
      const o={p,r:{date:today()}}
      extras.value.unshift(o)
      selection.value.push(o)
    }
  }catch(err){error.value=err.message}
  finally{busy.value=''}
}
async function setImages(list,initial=false){
  if(!list.length||busy.value)return
  busy.value='正在准备照片…'
  error.value=''
  try{
    const chosen=[]
    for(const source of list){
      const old=items.value.find(item=>item.id===source.p.id)
      if(old){chosen.push(old);continue}
      const url=photoUrl(source.r,source.p)
      const image=markRaw(await thumbnail(url))
      if(closed)return
      chosen.push({source,url,id:source.p.id,image,sample:!!source.r.sample,...defaults})
    }
    items.value=chosen
    index.value=0
    if(autoDate)style.date=chosen[0].source.r.date
    if(!initial)dirty.value=true
    picker.value=false
    selection.value=[]
    extras.value=extras.value.filter(o=>{
      if(chosen.some(t=>t.id===o.p.id))return true
      dispose(o.p.url)
      return false
    })
    if(tab.value==='照片'&&chosen.length>1)tab.value='排版'
    repaint()
  }catch(err){error.value=err.message}
  finally{busy.value=''}
}
function reorder(dir){
  const next=index.value+dir
  if(!items.value[next])return
  const [item]=items.value.splice(index.value,1)
  items.value.splice(next,0,item)
  index.value=next
}
function drop(){
  if(items.value.length===1)return
  items.value.splice(index.value,1)
  index.value=Math.min(index.value,items.value.length-1)
}
function nextCaption(){
  style.caption=captions[(captions.indexOf(style.caption)+1)%captions.length]
}
const points=new Map()
function distance(){
  const [a,b]=[...points.values()]
  return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0
}
function pos(e){
  const rect=canvas.value.getBoundingClientRect()
  return {x:(e.clientX-rect.left)*1000/rect.width,y:(e.clientY-rect.top)*shapes.value.height/rect.height}
}
function begin(e){
  if(busy.value||points.size>=2||e.button!==0)return
  const p=pos(e)
  if(!points.size){
    const i=shapes.value.cells.findIndex(c=>p.x>=c.x&&p.x<=c.x+c.w&&p.y>=c.y&&p.y<=c.y+c.h)
    if(i<0)return
    index.value=i
    tab.value='照片'
  }
  canvas.value.setPointerCapture(e.pointerId)
  points.set(e.pointerId,p)
}
function drag(e){
  const old=points.get(e.pointerId),item=current.value
  if(!old||!item||busy.value)return
  const p=pos(e),d=distance()
  points.set(e.pointerId,p)
  if(d>0){item.zoom=clamp(item.zoom*distance()/d,1,3);return}
  const cell=shapes.value.cells[index.value]
  const {width,height}=coverSize(cell,item.image,item.zoom)
  if(width-cell.w>0.01)item.x=clamp(item.x-(p.x-old.x)/(width-cell.w),0,1)
  if(height-cell.h>0.01)item.y=clamp(item.y-(p.y-old.y)/(height-cell.h),0,1)
}
async function generate(){
  if(!items.value.length||busy.value)return
  busy.value='正在生成高清图片…'
  error.value=''
  try{
    if(card.value&&style.sticker&&!pup.value)throw new Error('贴纸还没加载好，请稍后重试或关闭贴纸。')
    await document.fonts?.ready
    const file=await printFile(items.value,options.value,pup.value)
    if(!closed)result.value={file,url:hold(URL.createObjectURL(file))}
  }catch(err){error.value=err.message}
  finally{busy.value=''}
}
async function share(){
  try{await navigator.share({files:[result.value.file]});dirty.value=false}
  catch(err){if(err.name!=='AbortError')error.value='分享没有成功，可以长按图片保存。'}
}
function back(){
  if(busy.value)return
  error.value=''
  if(picker.value){picker.value=false;selection.value=[];if(!items.value.length)emit('close');return}
  if(result.value){dispose(result.value.url);result.value=null;return}
  if(dirty.value&&!confirm('尚未保存的作品会丢失，确认退出吗？'))return
  emit('close')
}
function warn(e){if(dirty.value){e.preventDefault();e.returnValue=true}}
onMounted(async()=>{
  if(window.ResizeObserver){
    resize=new ResizeObserver(([entry])=>{available.value=entry.contentRect})
    resize.observe(worktop.value)
  }
  if(dialog.value.showModal)dialog.value.showModal()
  else dialog.value.setAttribute('open','')
  window.addEventListener('beforeunload',warn)
  loadImage('/art/friends.svg').then(img=>sticker.value=markRaw(img)).catch(()=>{})
  loadImage('/art/valentine.svg').then(img=>couple.value=markRaw(img)).catch(()=>{})
  document.fonts?.load('600 48px Letter').then(repaint).catch(()=>{})
  if(props.seed.length)await setImages(props.seed,true)
  else showPicker()
})
onBeforeUnmount(()=>{
  closed=true
  resize?.disconnect()
  cancelAnimationFrame(frame)
  window.removeEventListener('beforeunload',warn)
  dialog.value?.close?.()
  for(const url of urls)URL.revokeObjectURL(url)
})
</script>
<template>
<dialog ref="dialog" aria-label="照片编辑室" class="studio" @cancel.prevent="back">
  <header class="bar">
    <button type="button" class="icon" :aria-label="picker||result?'返回编辑':'退出编辑'" @click="back" :disabled="!!busy"><ChevronLeft v-if="picker||result"/><X v-else/></button>
    <h2 v-if="picker">选照片 <small>{{selectedCount}} / 9</small></h2>
    <h2 v-else-if="result">作品预览</h2>
    <div v-else class="switch">
      <button :aria-pressed="!card" @click="switchMode('collage')">拼图</button>
      <button :aria-pressed="card" @click="switchMode('card')">卡片</button>
    </div>
    <button v-if="picker" class="finish" @click="setImages(selection)" :disabled="!!busy||!selectedCount">确定</button>
    <button v-else-if="result" class="finish" @click="$emit('close')">完成</button>
    <button v-else class="finish" @click="generate" :disabled="!!busy||!items.length">生成图片</button>
  </header>
  <section class="picker-content" v-if="picker">
    <div class="import-panel">
      <label class="primary" :class="{disabled:busy}"><ImagePlus :size="19"/>从手机或电脑添加<input type="file" multiple accept="image/*" aria-label="从设备添加照片" @change="addFromPhone" :disabled="!!busy"></label>
      <small>照片只在本机处理。{{selection.length&&selection.every(o=>o.r.sample)?'添加时将替换示例图。':''}}</small>
    </div>
    <div class="pick-head row" v-if="sourceList.length"><h3>小岛照片</h3><button class="end" @click="selection=[]" :disabled="!selectedCount">清空选择</button></div>
    <div class="pick-grid">
      <button v-for="(o,i) in sourceList" :key="o.p.id" @click="toggleSource(o)" :aria-label="'照片 '+(i+1)" :aria-pressed="!!order(o)"
        :disabled="!!busy||(!order(o)&&selectedCount===9)">
        <img :src="photoUrl(o.r,o.p)" loading="lazy" alt="">
        <em v-if="o.r.sample">示例</em><b>{{order(o)||''}}</b>
      </button>
    </div>
  </section>
  <section v-else-if="result" class="outcome">
    <img :src="result.url" alt="生成的高清图片">
    <div class="out-info">
      <small>高清 JPG · 长边 2048 像素</small>
      <h2>把这一刻留下来</h2>
      <p>手机上可以长按图片保存。写进日记仅在本页暂存，刷新后会清空。</p>
      <a class="primary" :href="result.url" :download="result.file.name" @click="dirty=false"><Download :size="18"/>保存图片</a>
      <button class="soft" @click="$emit('use',result.file,card?style.caption:'',style.date)"><NotebookPen :size="18"/>写进日记</button>
      <button v-if="supportsShare" class="soft" @click="share"><Share2 :size="18"/>分享图片</button>
    </div>
  </section>
  <div class="studio-body" v-show="!picker&&!result">
    <section class="worktop" ref="worktop">
      <div class="paper-area" :style="{'--proportion':1000/shapes.height,'--paper-width':paperWidth?paperWidth+'px':undefined}" v-show="items.length">
        <canvas ref="canvas" aria-label="作品画布，拖动调整照片，双指缩放" @pointerdown="begin" @pointermove="drag" @lostpointercapture="points.delete($event.pointerId)" @pointerup="points.delete($event.pointerId)" @pointercancel="points.delete($event.pointerId)"/>
        <i class="outline" v-if="tab==='照片'&&items.length>1" :style="selectedCell"/>
      </div>
      <button v-if="!items.length&&!busy" class="primary" @click="showPicker"><ImagePlus :size="19"/>选择照片</button>
      <button v-if="items.length" class="replace" @click="showPicker"><Images :size="16"/>{{hasSamples?'替换示例照片':'选择照片'}} · {{items.length}}</button>
    </section>
    <div class="toolbox">
      <div class="subtabs">
        <button v-for="key in (card?['模板','文字','照片','排版','边框']:['排版','照片','边框'])" :key="key" :aria-pressed="tab===key" @click="tab=key">{{key}}</button>
      </div>
      <section class="controls" ref="controls">
        <template v-if="tab==='模板'">
          <div class="themes">
            <button v-for="f of finishes" :key="f.id" @click="style.theme=f.id" :aria-pressed="style.theme===f.id">
              <span :style="{background:f.paper,color:f.ink,'--accent':f.accent}"><component :is="icons[f.id]" :size="23"/></span>
              {{f.name}}
            </button>
          </div>
          <label class="puppy-option"><img :src="style.theme==='love'?'/art/valentine.svg':'/art/friends.svg'" alt="">小狗贴纸<input class="end" type="checkbox" v-model="style.sticker"></label>
          <label v-if="style.theme==='love'">恋爱起始日<input type="date" v-model="style.start" aria-label="恋爱起始日" :max="style.date||today()" min="1900-01-01"></label>
          <small v-if="style.theme==='love'">{{style.start&&style.date&&options.days<=0?'卡片日期早于恋爱起始日，天数已隐藏。':'按卡片日期计算，起始日算第 1 天。留空可隐藏天数。'}}</small>
        </template>
        <template v-if="tab==='文字'">
          <div class="row"><b>写在照片下面</b><button class="switch-line end row" @click="nextCaption"><Shuffle :size="15"/>换一句</button></div>
          <input type="text" v-model="style.caption" placeholder="给今天留一句话" aria-label="卡片寄语" maxlength="32">
          <div class="two-fields">
            <label>日期<input type="date" v-model="style.date" @input="autoDate=false" min="1900-01-01" max="2199-12-31"></label>
            <label>落款<input v-model="style.note" placeholder="昵称或地点" maxlength="16" aria-label="落款"></label>
          </div>
        </template>
        <template v-if="tab==='排版'">
          <div class="layouts" v-if="items.length>1">
            <button v-for="layout in layouts" :key="layout" :aria-pressed="layout===style.layout" @click="style.layout=layout">
              <svg viewBox="0 0 80 80" aria-hidden="true">
                <rect v-for="(r,i) in split({x:0,y:0,w:80,h:80},items.length,layout,3)" :key="i" :x="r.x" :y="r.y" :width="r.w" :height="r.h" rx="2" fill="currentColor"/>
              </svg>{{layout}}
            </button>
          </div>
          <button v-else class="more" @click="showPicker"><Plus :size="19"/>添加更多照片，试试多图排版</button>
          <div class="ratios"><button v-for="(_,ratio) in formats" :key="ratio" @click="style.format=ratio" :aria-pressed="style.format===ratio">{{ratio}}</button></div>
          <small>在画布上拖动照片调整位置，双指缩放。</small>
        </template>
        <template v-if="tab==='照片'">
          <div class="strip">
            <button class="plus" @click="showPicker" aria-label="选择或更换照片"><ImagePlus :size="21"/></button>
            <button v-for="(item,i) in items" :key="item.id" @click="index=i" :aria-label="'调整第 '+(i+1)+' 张'" :aria-pressed="index===i"><img :src="item.url" alt=""></button>
          </div>
          <template v-if="current">
            <label class="scale"><ZoomIn :size="18"/>缩放<input aria-label="缩放" type="range" min="1" max="3" step="0.01" v-model.number="current.zoom"><span>{{Math.round(current.zoom*100)}}%</span></label>
            <div class="adjust">
              <button :disabled="index===0" @click="reorder(-1)"><ChevronLeft :size="16"/>前移</button>
              <button :disabled="index>=items.length-1" @click="reorder(1)">后移<ChevronRight :size="16"/></button>
              <button @click="Object.assign(current,defaults)"><RotateCcw :size="15"/>复位</button>
              <button :disabled="items.length===1" @click="drop"><Trash2 :size="15"/>移除</button>
            </div>
            <small><Move :size="14"/> 直接拖动画布中的照片调整取景。</small>
          </template>
        </template>
        <template v-if="tab==='边框'">
          <label class="scale">间距<input type="range" min="0" max="45" v-model.number="style.gap" aria-label="间距"><span>{{style.gap}}</span></label>
          <label class="scale">圆角<input type="range" min="0" max="90" v-model.number="style.round" aria-label="圆角"><span>{{style.round}}</span></label>
          <div class="colors" v-if="!card">
            <button v-for="(c,i) in palette" :key="c" :style="{background:c}" :aria-label="['奶白','天蓝','浅粉','柔黄','薄荷','深灰'][i]" :aria-pressed="style.bg===c" @click="style.bg=c"><Check v-if="style.bg===c" :size="17"/></button>
            <label><input type="color" v-model="style.bg" aria-label="自定义背景色"></label>
          </div>
          <small v-else>卡纸颜色跟随模板。切到拼图可以自选背景色。</small>
        </template>
      </section>
    </div>
  </div>
  <div class="studio-loading" role="status" v-if="busy">{{busy}}</div>
  <button v-if="error" role="alert" class="studio-error" @click="error=''">{{error}}　×</button>
</dialog>
</template>
<style scoped src="./studio.css"></style>
