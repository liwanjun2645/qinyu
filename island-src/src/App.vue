<script setup>
import {computed,ref,shallowRef,provide,watch,onMounted,onBeforeUnmount,nextTick} from 'vue'
import {Music2,Pause,House,Images,BookHeart,Heart,CalendarDays,Camera,ChevronRight,ChevronLeft,Sun,Plus,PenLine,PawPrint,Search,X,Settings,Trash2,Download,Mail,RotateCcw,Star,Check,ImagePlus,CalendarHeart,NotebookPen,CalendarPlus} from 'lucide-vue-next'
import {cnDate,week,photoUrl,types,states,moods,responses,units,tags,categories,dayDiff,defaultNote} from './model'
import Welcome from './Welcome.vue'
import Entry from './Entry.vue'
import PhotoActions from './PhotoActions.vue'
import Studio from './Studio.vue'
import Album from './Album.vue'
import Book from './Book.vue'
import Novels from './Novels.vue'
import {bookURL,sources} from './fiction'
import Cat from './Cat.vue'
import {defineAsyncComponent} from 'vue'
import {breedCount} from './breedCount'
const Pets=defineAsyncComponent(()=>import('./Pets.vue'))
import Study from './Study.vue'
import {studyLocation,studyUrl,defaultPassage} from './verses'
import {useIsland} from './useIsland'
import {createWelcome} from './welcome'
const welcome=createWelcome()
const {account,wishes,capsules,selectedPlans,newPlan,act,page,screen,rows,notice,todayKey,modal,draft,busy,problem,viewer,moodOnly,working,downloads,selected,filter,type,state,view,search,tagText,prefs,days,entries,books,recentBooks,events,nextEvents,daily,response,gallery,timeline,journals,results,month,selectedEvents,selectedEntries,grid,enter,replay,go,close,edit,settings,newEntry,newBook,newEvent,mood,save,remove,quick,increment,pick,removePhoto,photoList,openAlbum,changeEntry,cover,see,slide,startTouch,endTouch,favorite,shift,personal,exportData,addTag}=useIsland(welcome.visited)
import MusicWall from './MusicWall.vue'
import SignIn from './SignIn.vue'
import Portrait from './Portrait.vue'
import Letters from './Letters.vue'
import Companion from './Companion.vue'
import {identities} from './space'
import './space.css'
import PlanLinks from './PlanLinks.vue'
import PlanBook from './PlanBook.vue'
import PlanSheet from './PlanSheet.vue'
import './plans.css'
import {useMotion} from './motion'
const {slot,partner,unread,checking,offline}=account
const {serverDay}=account
const note=ref('')
const planMode=computed(()=>page.value==='story'&&['愿望清单','时光胶囊'].includes(view.value))
function browsePlans(name){
  if(busy.value)return
  go('story')
  view.value=name
  if(slot.value)account.sync()
}
const faces={white:'小白',gold:'小金毛',cat:'蓝莓猫',kitten:'桃心猫'}
function openSpace(){
  problem.value=''
  modal.value=slot.value?'inbox':'login'
}
watch(slot,v=>{
  if(screen.value==='archive')enter()
  const reading=v&&section.value==='小说推荐'
  note.value='';studio.value=null
  section.value='兴趣收藏'
  if(reading)nextTick(()=>jump('novels'))
})
import {useMusic} from './music'
const music=useMusic()
const {playing,unavailable,toggle}=music
provide('music',music)
const nav=[['home','首页','首页',House],['diary','生活记录','记录',Images],['books','兴趣收藏','收藏',BookHeart],['story','我们的故事','我们',Heart],['calendar','纪念日历','日历',CalendarDays],['pets','猫狗图鉴','图鉴',PawPrint]]
function restart(){
  if(!confirm('重新拆信会清空本次体验记录，音乐相册会保留。确定继续吗？'))return
  welcome.restart()
  const url=new URL(location.href)
  url.searchParams.delete('novels')
  url.searchParams.delete('pets');url.searchParams.delete('pet')
  history.replaceState({},'',url)
  location.reload()
}
const section=ref('兴趣收藏')
const preferences=computed(()=>prefs.value.likes||[])
function jump(dest){
  if(busy.value)return
  section.value=dest==='novels'?'小说推荐':'兴趣收藏'
  go(dest==='novels'?'books':dest)
}
const taste=computed(()=>rows.value.find(r=>r.kind==='taste'))
function openShelf(){
  jump('books')
  type.value='小说'
}
const route=new URLSearchParams(location.search)
const petLink=ref(/^([1-9]\d*|0)$/.test(route.get('pet'))&&+route.get('pet')<breedCount?+route.get('pet'):undefined)
if(petLink.value!==undefined||route.get('pets')==='1'){
  enter();jump('pets')
}else if(route.get('novels')==='1'){
  enter();jump('novels')
}
function like(ids){
  const added=ids.length>preferences.value.length
  quick({...prefs.value,likes:ids},added?(slot.value?'已收藏品种':'已临时收藏，刷新后清空'):'已取消收藏')
}
const title=computed(()=>({wish:draft.value?.id?'编辑愿望':'许个愿望',capsule:'写时光胶囊',plan:draft.value?.kind==='wish'?'愿望详情':'时光胶囊',login:'双人空间',inbox:'悄悄话',detail:'共同回忆',entry:moodOnly.value?'记录心情':draft.value?.id?'编辑记录':'记录生活',book:draft.value?.id?'编辑收藏':'添加收藏',event:draft.value?.id?'编辑纪念日':'添加纪念日',prefs:'小岛设置',personal:'个人空间',milestone:'第 1000 天'})[modal.value])
const relative=d=>dayDiff(d,todayKey.value)===0?'今天':dayDiff(d,todayKey.value)+' 天后'

function browseEvent(e){selected.value=e.on}
function pickDay(d){if(d>='1900-01-01'&&d<='2199-12-31')selected.value=d}
function toggleTag(t){
  const all=draft.value.tags
  if(all.includes(t))all.splice(all.indexOf(t),1)
  else addTag(t)
}
function createForPage(){if(page.value==='calendar')newEvent();else if(page.value==='books')newBook();else newEntry(page.value==='story')}
const isPets=computed(()=>page.value==='pets')
watch(isPets,on=>{
  const url=new URL(location.href)
  if(on){
    url.searchParams.delete('novels')
    if(!url.searchParams.has('pet'))url.searchParams.set('pets','1')
    history.replaceState(history.state,'',url)
    return
  }
  if(url.searchParams.has('pet')||url.searchParams.has('pets')){
    url.searchParams.delete('pet');url.searchParams.delete('pets')
    history.replaceState(history.state,'',url)
  }
},{immediate:true})
const isNovels=computed(()=>page.value==='books'&&section.value==='小说推荐')
const isForm=computed(()=>['entry','book','event','prefs'].includes(modal.value))
const activePhoto=computed(()=>viewer.value?.r.photos[viewer.value.i])
const heading=computed(()=>nav.find(t=>t[0]===page.value)?.[1])
const tab=computed(()=>nav.findIndex(t=>t[0]===page.value))
const {content,scrolled,light,beginDrag,dragSheet,finishDrag}=useMotion({tab,detail:planMode,close,busy,modal})
const entryCount=computed(()=>entries.value.filter(r=>!r.sample&&!r.readonly).length)
const studio=shallowRef()
const allPhotos=computed(()=>entries.value.flatMap(r=>r.photos.map((p,i)=>({p,r,i}))))
function make(mode,chosen=[],pool=allPhotos.value){
  if(busy.value)return
  if(viewer.value)close()
  const own=pool.filter(o=>!o.r.sample)
  const seed=chosen.length?chosen:(own.length?own:pool).slice(0,mode==='card'?1:3)
  studio.value={mode,seed}
  modal.value='studio'
}
function closeStudio(){
  studio.value=null
  close()
}
function usePrint(file,caption,date){
  closeStudio()
  newEntry(page.value==='story',date&&date<=todayKey.value?date:todayKey.value)
  draft.value.photos.push({id:'print'+Date.now(),file,url:URL.createObjectURL(file),favorite:false})
  draft.value.text=caption
}
const eventsPast=computed(()=>events.value.filter(e=>!e.repeat&&e.date<todayKey.value))

// Keep the same in-memory island (and any local photos) on both sides of the reader.
const passage=shallowRef(studyLocation())
const greeting=shallowRef(null)
watch([screen,page,passage],([view,tab,poem])=>{
  if(!greeting.value&&view==='island'&&tab==='home'&&!poem)greeting.value=welcome.home()
},{immediate:true})
const archived=computed(()=>slot.value&&prefs.value.letter!==defaultNote?prefs.value.letter:'')
function restored(event){
  if(event.persisted&&screen.value==='island'&&page.value==='home'&&!passage.value)greeting.value=welcome.home()
}
onMounted(()=>{
  if(screen.value==='gift'&&!passage.value)welcome.arrive()
  window.addEventListener('pageshow',restored)
})
onBeforeUnmount(()=>window.removeEventListener('pageshow',restored))
watch(passage,p=>{if(p)music.pause()})
let homeY=0
function openStudy(){
  homeY=window.scrollY
  history.pushState({fromIsland:true},'',studyUrl(defaultPassage))
  passage.value=defaultPassage
}
function choosePassage(p){
  history.replaceState(history.state,'',studyUrl(p))
  passage.value=p
}
function restoreLocation(){
  const wasReading=!!passage.value
  passage.value=studyLocation()
  if(wasReading&&!passage.value)nextTick(()=>window.scrollTo(0,homeY))
}
function leaveStudy(){
  if(history.state?.fromIsland)history.back()
  else{
    choosePassage(null)
    enter()
  }
}
onMounted(()=>window.addEventListener('popstate',restoreLocation))
onBeforeUnmount(()=>window.removeEventListener('popstate',restoreLocation))
</script>
<template>
<Study v-if="passage" :passage="passage" @choose="choosePassage" @leave="leaveStudy"/>
<Welcome v-else-if="screen!=='island'" :direct="screen!=='gift'" :draw="welcome.newLetter" :initial="screen==='archive'?archived:screen==='first'?welcome.first():''" :days="days" @enter="enter"/>
<template v-else>
  <header class="topbar" :class="{scrolled,light}">
    <div class="wrap row">
      <button class="wordmark" @click="jump('home')" aria-label="晴屿首页"><img src="/island.svg" alt=""><b>晴屿</b><span>Her Little Island</span></button>
      <nav aria-label="小岛导航" :style="{'--tab-index':tab,'--tab-count':nav.length}">
        <button v-for="[id,label,short,icon] in nav" :key="id" :aria-label="label" :aria-current="page===id?'page':undefined" :class="{active:page===id}" @click="jump(id)"><component :is="icon" :size="20" :stroke-width="page===id?2.15:1.85"/><span>{{label}}</span><em>{{short}}</em></button>
      </nav>
      <button class="trial-chip end" @click="personal">{{slot?'个人空间':'体验版'}}</button>
      <button class="music-toggle" :aria-pressed="playing" :aria-label="playing?'暂停音乐':'播放音乐'" @click="toggle">
        <Pause v-if="playing" :size="17" fill="currentColor"/><Music2 v-else :size="19"/>
      </button>
      <span v-if="unavailable" class="music-message" role="alert">音乐未能播放，请再点一次</span>
      <button class="avatar" aria-label="个人空间" @click="personal"><Portrait v-if="slot" :face="prefs.face" :mood="daily?.mood"/><Cat v-else :mood="daily?.mood"/><i v-if="unread.length" class="unread-dot"/></button>
    </div>
  </header>
  <main ref="content" class="wrap" :class="'view-'+page">
    <template v-if="page==='home'">
      <section class="hero" :class="greeting.scene.id">
        <div class="row hero-date">
          <div class="today"><Sun :size="18"/>{{cnDate(todayKey,true)}}<i/>{{week(todayKey)}}</div>
          <button class="island-mail end" @click="replay()"><Mail :size="16"/>小岛来信</button>
        </div>
        <h1 :class="{long:prefs.name.length>4}">{{greeting.title}}，<wbr>{{prefs.name}}</h1>
        <p class="greeting-line">{{greeting.line}}</p>
        <button class="love-day" @click="jump('story')"><Heart :size="16"/>在一起的第 <strong>{{days}}</strong> 天<ChevronRight :size="14"/></button>
        <button class="day-pups" aria-label="和小狗一起看我们的故事" @click="jump('story')"><img :src="'/art/'+greeting.scene.art+'.svg'" :alt="greeting.scene.alt"/></button>
        <button class="primary" @click="newEntry()"><Camera :size="20"/>记录生活</button>
      </section>
    </template>
    <Companion v-if="page==='home'" :slot="slot" :unread="unread.length" :mood="daily?.mood" :offline="offline" :checking="checking" @open="openSpace"/>
    <button class="offline" v-if="slot&&offline" @click="account.sync()">云端连接中断，点此重试</button>
      <div v-if="page!=='home'&&!planMode&&!isPets" class="page-heading row"><h1 :class="{'story-title':page==='story'}">{{isNovels?section:heading}}</h1><button v-if="isNovels" class="soft end" :disabled="busy" @click="openShelf"><BookHeart :size="18"/>我的书架</button><button v-else class="primary end" @click="createForPage"><Plus :size="20"/>{{({books:'添加收藏',calendar:'纪念日',story:'共同回忆',diary:'写记录'})[page]}}</button></div>
      <template v-if="page==='story'&&!planMode">
        <section class="story-hero">
          <div class="puppy-print">
            <img src="/art/valentine.svg" alt="小金毛抱住捧着爱心的小白">
            <em>To my love</em>
          </div>
          <span><Heart class="pink" :size="19" fill="currentColor"/>我们在一起</span>
          <b>第 <strong>{{days}}</strong> 天</b>
          <button @click="settings">{{cnDate(prefs.since,true)}} 至今 <PenLine :size="15"/></button>
        </section>
        <PlanLinks :wishes="wishes" :capsules="capsules" @browse="browsePlans"/>
        <div class="tabs story-tabs" :class="{second:view==='恋爱时间轴'}"><button v-for="s in ['情侣相册','恋爱时间轴']" :key="s" :aria-pressed="view===s" @click="view=s" :class="{active:view===s}">{{s}}</button><button @click="openSpace">悄悄话{{unread.length?' · '+unread.length:''}}</button></div>
      </template>
    <MusicWall :visible="page==='home' || (page==='story' && view==='情侣相册')" :samples="prefs.samples" />
    <template v-if="page==='home'">
      <div class="dashboard">
        <section class="panel mood-home">
          <div class="panel-heading"><h2>今天心情怎么样？</h2><button @click="go('diary','心情')">心情日记<ChevronRight/></button></div>
          <div class="moods"><button v-for="m in moods" :key="m" :class="{chosen:m===daily?.mood}" @click="mood(m)"><Cat :mood="m"/>{{m}}</button></div>
          <button v-if="daily" class="cat-reply" @click="mood()">{{response}} <PenLine :size="16"/></button>
        </section>
        <button class="novel-link panel" @click="jump('novels')">
          <span><b>小说推荐</b><small>按你的口味挑一本 <ChevronRight :size="15"/></small></span>
          <img src="/art/books.svg" alt="">
        </button>
        <PlanLinks v-if="slot" :wishes="wishes" :capsules="capsules" @browse="browsePlans"/>
        <PhotoActions :photos="allPhotos" @make="make"/>
        <button class="study-link" @click="openStudy">
          <b>小鸡毛大学习</b>
          <span>听王勃 · 滕王阁序与诗 <ChevronRight :size="15"/></span>
        </button>
        <section class="panel latest">
          <div class="panel-heading"><h2><Images/>生活片段</h2><button @click="jump('diary')">全部记录<ChevronRight/></button></div>
          <Entry v-for="r in entries.slice(0,2)" :key="r.id" :r="r" compact @edit="edit" @preview="see"/>
          <div class="empty" v-if="!entries.length"><Camera/>把今天喜欢的瞬间留在这里。<button class="soft" @click="newEntry()">写第一篇记录</button></div>
        </section>
        <section class="panel following">
          <div class="panel-heading"><h2><BookHeart/>最近在看</h2><button @click="jump('books')">收藏馆<ChevronRight/></button></div>
          <Book v-for="b in recentBooks.slice(0,2)" :key="b.id" :b="b" compact :busy="busy" @edit="edit" @step="increment"/>
          <div v-if="!recentBooks.length" class="empty"><button class="soft" @click="newBook()"><Plus :size="18"/>添加正在看的作品</button></div>
        </section>
        <button class="panel pet-link" @click="jump('pets')">
          <span><b><PawPrint :size="21"/>猫狗图鉴</b><small>{{breedCount}} 个品种 · 看短片，查养护</small></span>
          <div><img src="/pets/0-0.jpg" alt="布偶猫"><img src="/pets/6-0.jpg" alt="柴犬"></div><ChevronRight :size="20"/>
        </button>
        <section class="panel soon" v-if="nextEvents.length">
          <div class="panel-heading"><h2><CalendarHeart class="pink"/>即将到来</h2><button @click="jump('calendar')">日历<ChevronRight/></button></div>
          <button v-for="e in nextEvents.slice(0,2)" :key="e.id" class="event-row" @click="jump('calendar');browseEvent(e)">
            <span>{{e.title}} <span class="sample" v-if="e.sample">示例</span><small>{{cnDate(e.on,true)}}</small></span><b>{{relative(e.on)}}</b>
          </button>
        </section>
      </div>
    </template>
    <template v-else>
      <PlanBook v-if="planMode" :wishes="wishes" :capsules="capsules" :slot="slot" :partner="partner" :busy="busy" :day="serverDay" :wish="view==='愿望清单'" @create="newPlan" @choose="edit" @act="act" @back="go('story')"/>
      <template v-if="page==='diary'">
        <div class="row tools">
          <div class="chips diary-filters"><button v-for="f in ['全部','照片','心情','收藏','灵感']" :key="f" :class="{chosen:f===filter}" @click="filter=f">{{f}}</button></div>
          <div class="search"><Search :size="18"/><input type="search" v-model="search" placeholder="搜索文字、地点、心情或修图参数" aria-label="搜索记录"></div>
        </div>
        <Album v-if="filter==='照片'||filter==='收藏'" :photos="photoList" @select="openAlbum" @make="make"/>
        <div v-else class="journal-list">
          <Entry class="panel" v-for="r in journals" :key="r.id" :r="r" @edit="edit" @preview="see"/>
        </div>
        <div v-if="!journals.length" class="panel empty"><NotebookPen/>{{filter==='收藏'?'打开一张照片，点爱心收藏。':filter==='灵感'?'写记录时添加照片，就能记下修图灵感。':'还没有符合条件的记录。'}}<button class="soft" @click="filter==='心情'?mood():newEntry()">{{filter==='心情'?'记录心情':'记录生活'}}</button></div>
      </template>
      <Pets v-if="isPets" :likes="preferences" :busy="busy||checking" :notice="notice" :initial="petLink" @opened="petLink=undefined" @change="like"/>
      <template v-if="page==='books'">
        <div class="tabs library-tabs" :class="{second:isNovels}"><button v-for="s in ['兴趣收藏','小说推荐']" :disabled="busy" :class="{active:section===s}" :aria-pressed="section===s" @click="section=s" :key="s">{{s}}</button></div>
        <Novels v-if="isNovels" :books="books" :saved="taste" :slot="slot" :busy="busy||checking" :day="todayKey" :persist="quick" @login="openSpace"/>
        <template v-else>
          <div class="row tools">
            <div class="chips"><button v-for="t in ['全部',...types]" :key="t" :class="{chosen:t===type}" @click="type=t">{{t}}</button></div>
            <div class="collection-tools row">
              <div class="search"><Search :size="18"/><input type="search" v-model="search" aria-label="搜索收藏" placeholder="搜索作品、作者、角色、标签"></div>
              <select v-model="state" aria-label="按状态筛选"><option value="全部">全部状态</option><option v-for="s in states" :key="s">{{s}}</option></select>
            </div>
          </div>
          <div class="shelf"><Book class="panel" v-for="b in results" :key="b.id" :b="b" :busy="busy" @edit="edit" @step="increment"/></div>
          <div v-if="!results.length" class="panel empty"><BookHeart/>这里还没有符合条件的作品。<button class="soft" @click="newBook">添加收藏</button></div>
        </template>
      </template>
      <template v-if="page==='story'&&!planMode">
        <template v-if="view==='情侣相册'">
          <Album :photos="gallery" @select="openAlbum" @make="make"/>
          <div v-if="!gallery.length" class="panel empty"><Images/>在照片记录里勾选「加入我们的故事」就能在这里看到啦。<button class="soft" @click="newEntry(true)">添加回忆</button></div>
        </template>
        <div v-else class="timeline">
          <button class="soft" @click="newEvent(todayKey)"><CalendarPlus :size="18"/>添加时间点</button>
          <button v-for="r in timeline" :key="r.id" class="panel" @click="edit(r)">
            <small>{{cnDate(r.date,true)}}　{{r.doneOn?'愿望实现 · ':''}}{{r.category||r.location}} {{r.sample?'· 示例':r.readonly?'· '+partner?.name:''}}</small><p>{{r.title||r.text||r.mood||'我们的合照'}}</p>
            <img v-if="r.photos?.length" :src="photoUrl(r,r.photos[0],true)" alt="回忆照片">
          </button>
        </div>
      </template>
      <div v-if="page==='calendar'" class="calendar-layout">
        <div>
          <section class="panel calendar">
            <div class="row month-title">
              <button class="icon" @click="shift(-1)" aria-label="上个月"><ChevronLeft/></button>
              <label>{{month.slice(0,4)}}年 {{Number(month.slice(5))}}月<input aria-label="选择月份" type="month" min="1900-01" max="2199-12" :value="month" @change="pickDay($event.target.value+'-01')"></label>
              <button class="icon" @click="shift(1)" aria-label="下个月"><ChevronRight/></button>
              <button class="soft end" @click="selected=todayKey">今天</button>
            </div>
            <div class="month-grid">
              <span v-for="d in '一二三四五六日'" :key="d">{{d}}</span>
              <button v-for="c in grid" :key="c.d" :class="{active:c.active,muted:c.muted,current:c.d===todayKey}" :aria-label="c.d" @click="pickDay(c.d)">{{Number(c.d.slice(8))}}<div><i class="event-dot" v-if="c.event"/><i v-if="c.entry"/><i v-if="c.plan" class="plan-dot"/></div></button>
            </div>
            <div class="legend"><i class="event-dot"/>纪念日 <i/>生活记录<template v-if="slot"><i class="plan-dot"/>愿望与胶囊</template></div>
          </section>
          <section class="panel day-list">
            <div class="panel-heading"><h2>{{cnDate(selected)}} · {{week(selected)}}</h2><button @click="newEvent()"><Plus/>纪念日</button></div>
            <button class="event-row" v-for="e in selectedEvents" :key="e.id" @click="edit(e)"><span>{{e.title}} <span v-if="e.sample" class="sample">示例</span><small>{{e.category}} {{e.repeat?'· 每年重复':''}}{{e.repeat&&e.years?' · '+e.years+' 周年':''}}</small></span><ChevronRight :size="18"/></button>
            <button class="event-row plan-event" v-for="r in selectedPlans" :key="r.id" @click="edit(r)"><span>{{r.title}}<small>{{r.kind==='capsule'?(r.opened?'胶囊已打开':r.ready?'胶囊可拆开':'时光胶囊'):r.doneOn?'愿望已实现':'愿望计划'}}</small></span><ChevronRight :size="18"/></button>
            <Entry v-for="r in selectedEntries" :r="r" compact :key="r.id" @edit="edit" @preview="see"/>
            <small v-if="!selectedEntries.length&&!selectedEvents.length&&!selectedPlans.length">这天还没有记录。</small>
            <button v-if="selected<=todayKey" class="soft add-day" @click="newEntry(false,selected)">记录这一天</button>
          </section>
        </div>
        <section class="panel">
          <div class="panel-heading"><h2><CalendarHeart/>所有纪念日</h2></div>
          <button class="event-row" v-for="e in nextEvents" :key="e.id" @click="edit(e)"><span>{{e.title}} <span v-if="e.sample" class="sample">示例</span><small>{{cnDate(e.on,true)}} {{e.repeat?'· 每年':''}}</small></span><b>{{relative(e.on)}}</b></button>
          <button class="event-row" v-for="e in eventsPast" :key="e.id" @click="edit(e)"><span>{{e.title}}<small>{{cnDate(e.date,true)}}</small></span><small>已过去</small></button>
          <p class="hint">仅在小岛内显示日期，不会发送微信或后台通知。</p>
        </section>
      </div>
    </template>
  </main>
</template>
<Studio v-if="modal==='studio'" v-bind="studio" :pool="allPhotos" :since="prefs.dateChosen?prefs.since:''" @close="closeStudio" @use="usePrint"/>
<Transition name="drawer">
<div class="veil" v-if="modal&&modal!=='studio'" @click.self="close">
  <section class="sheet" role="dialog" aria-modal="true" :aria-label="title">
    <header class="sheet-head row" @pointerdown="beginDrag" @pointermove="dragSheet" @pointerup="finishDrag" @pointercancel="finishDrag($event,true)" @lostpointercapture="finishDrag($event,true)"><h2>{{title}}</h2><span class="sample" v-if="draft?.sample">示例</span><button class="icon end" aria-label="关闭" :disabled="busy" @click="close"><X/></button></header>
    <PlanSheet v-if="['wish','capsule','plan'].includes(modal)" :item="draft" :day="serverDay" :since="prefs.since" :partner="partner" :slot="slot" :busy="busy" :detail="modal==='plan'" :problem="problem" :working="working" @pick="pick" @remove-photo="removePhoto" @remove="remove" @edit="edit" @act="act" @save="save" @see="see"/>
    <SignIn v-if="modal==='login'" :busy="busy" :problem="problem" @clear="problem=''" @submit="account.enter"/>
    <Letters v-if="modal==='inbox'&&slot" v-model="note" :account="account" :busy="busy" :problem="problem"/>
    <section v-if="modal==='detail'" class="sheet-body">
      <div class="row shared-by"><Portrait :face="partner?.face"/><b>{{partner?.name}} 分享给你的回忆</b></div>
      <Entry v-if="draft.kind==='entry'" :r="draft" @preview="see"/>
      <div v-else><h3>{{draft.title}}</h3><p>{{cnDate(draft.date,true)}} · {{draft.category}}{{draft.repeat?' · 每年重复':''}}</p></div>
      <p class="hint">只有作者可以修改这条回忆。</p>
    </section>
    <section class="sheet-body personal" v-if="modal==='personal'">
      <div class="profile row"><Portrait v-if="slot" :face="prefs.face" :mood="daily?.mood"/><Cat v-else :mood="daily?.mood"/><div><h2>{{prefs.name}}</h2><small v-if="slot">{{identities[slot-1].name}} · 身份 {{slot}} · {{offline?'等待连接':'云端已连接'}}<br></small><small>{{entryCount}} 篇个人记录 · {{books.filter(b=>!b.sample).length}} 部作品</small></div></div>
      <div class="menu">
        <button @click="openSpace" :disabled="busy||checking"><Mail/>{{slot?'悄悄话':'双人空间'}}<small class="end">{{slot?(unread.length?unread.length+' 条未读':'写给'+partner?.name):'登录或首次开通'}}</small><ChevronRight/></button>
        <button @click="settings" :disabled="busy"><Settings/>小岛设置<small class="end">称呼、纪念日</small><ChevronRight/></button>
        <button v-if="welcome.first()" @click="replay('first')" :disabled="busy"><Mail/>重读第一封信<ChevronRight class="end"/></button>
        <button v-if="archived" @click="replay('archive')" :disabled="busy"><Mail/>以前写的信<ChevronRight class="end"/></button>
        <button v-if="!slot" :disabled="busy" @click="quick({...prefs,samples:!prefs.samples},prefs.samples?'已隐藏示例，个人记录不受影响':'已显示示例')"><Images/>显示示例内容<i class="toggle end" :class="{on:prefs.samples}"/></button>
        <button v-if="!downloads.length" :disabled="busy" @click="exportData"><Download/>{{busy?working||'处理中…':'备份数据和照片'}}<ChevronRight class="end"/></button>
        <a v-for="file in downloads" :key="file.url" :href="file.url" :download="file.name"><Download/>下载 {{file.name}}</a>
        <button v-if="slot" :disabled="busy" @click="account.logout"><RotateCcw/>退出个人空间</button>
        <button v-else :disabled="busy" @click="restart"><RotateCcw/>清空体验内容，重新拆信</button>
      </div>
      <p class="error" v-if="problem">{{problem}}</p>
      <p class="hint" v-if="slot">日记、收藏、纪念日和胶囊默认仅自己可见。另一半可看到你的昵称、头像、愿望清单、悄悄话和主动分享的内容。数据未做端到端加密，数据库管理员可以读取。未拆开的胶囊只备份封面信息。备份包含当前可见记录和信箱，文件未加密。音乐相册需单独备份和退出。</p>
      <p class="hint" v-else>这是免登录体验版。日记、普通相册和收藏在刷新后清空。音乐相册单独保存，请在相册内下载备份。这里的备份只含本次试写的内容。下载的文件未加密，请妥善保管。</p>
    </section>
    <section class="sheet-body" v-if="modal==='milestone'">
      <div class="empty"><CalendarHeart class="pink"/><h2>{{cnDate(draft.date,true)}}</h2>{{relative(draft.date).replace(/^-(\d+) 天后$/,'$1 天前')}} · 从恋爱首日开始计数</div>
    </section>
    <form v-if="isForm" @submit.prevent="save">
      <div class="sheet-body fields" :inert="busy||undefined">
        <p v-if="draft.sample" class="hint">这是一条示例。修改后仍归入示例，不会加入个人备份。</p>
        <template v-if="modal==='entry'">
          <div v-if="!moodOnly" class="photo-input">
            <div v-for="(p,i) in draft.photos" :key="p.id">
              <img :src="photoUrl(draft,p,true)" alt="已选择的照片">
              <button type="button" class="cover" :disabled="busy||!i" @click="cover(i)" v-if="draft.photos.length>1">{{i?'设为首图':'首图'}}</button>
              <button type="button" :disabled="busy" class="remove-image" @click="removePhoto(i)" aria-label="移除照片"><X :size="17"/></button>
            </div>
            <label v-if="draft.photos.length<9&&!draft.sample"><ImagePlus :size="25"/>{{working||'添加照片'}}<input :disabled="busy" type="file" accept="image/*" multiple @change="pick" aria-label="添加照片"></label>
          </div>
          <small v-if="!moodOnly&&!draft.sample">{{slot?'每篇最多 9 张，保存时上传压缩照片。':'最多 9 张，照片仅在本页处理。'}}请保留手机原图。</small>
          <div class="moods">
            <button type="button" v-for="m in moods" :key="m" :class="{chosen:draft.mood===m}" @click="draft.mood=draft.mood===m?'':m"><Cat :mood="m"/>{{m}}</button>
          </div>
          <div class="cat-reply" v-if="draft.mood">{{responses[moods.indexOf(draft.mood)]}}</div>
          <textarea v-model="draft.text" aria-label="记录内容" rows="4" maxlength="5000" :placeholder="moodOnly?'想说的话，慢慢写…':'今天有什么想记住的？'"/>
          <label>日期<input v-model="draft.date" type="date" min="1900-01-01" :max="todayKey" required></label>
          <button type="button" v-if="moodOnly" class="soft" @click="moodOnly=false"><Camera :size="18"/>添加照片或地点</button>
          <template v-else>
            <label>地点<input v-model.trim="draft.location" maxlength="90" placeholder="给这个地方起个名字"></label>
            <label v-if="draft.photos.length||draft.recipe">修图灵感<textarea v-model.trim="draft.recipe" rows="2" maxlength="500" placeholder="记下醒图滤镜、参数或拍摄技巧，可在「灵感」里找到"/></label>
            <label class="tick"><input type="checkbox" v-model="draft.couple">加入我们的故事</label>
            <small v-if="!slot">同时显示在恋爱时间轴和情侣相册，仅在本次体验中可见。</small>
            <small v-else>{{draft.couple?'对方可以查看整篇记录，包含心情、地点、修图灵感和所有照片。':'仅自己可见，勾选后分享整篇记录。'}}</small>
          </template>
        </template>
        <template v-if="modal==='book'">
          <label>作品名称<input required v-model.trim="draft.title" maxlength="90" placeholder="最近喜欢的作品"></label>
          <template v-if="draft.type==='小说'">
            <label>作者<input v-model.trim="draft.author" maxlength="60" placeholder="作者名（可选）"></label>
            <a v-if="bookURL(draft.fictionId)" class="soft" :href="bookURL(draft.fictionId)" target="_blank" rel="noopener noreferrer">在{{sources[draft.fictionId[0]]}}查看原书 <ChevronRight :size="16"/></a>
          </template>
          <div class="pair"><label>类型<select v-model="draft.type"><option v-for="t in types" :key="t">{{t}}</option></select></label>
          <label>状态<select v-model="draft.state"><option v-for="s in states" :key="s">{{s}}</option></select></label></div>
          <div class="pair"><label>已看（{{units(draft.type)}}）<input type="number" v-model.number="draft.value" inputmode="numeric" min="0" max="999999"></label>
          <label>总数（未知填 0）<input type="number" v-model.number="draft.total" inputmode="numeric" min="0" max="999999"></label></div>
          <div class="row rating">评分 <button v-for="i in 5" type="button" :key="i" :aria-label="i+' 星'" @click="draft.score=draft.score===i?0:i"><Star :size="25" :class="{gold:i<=draft.score}" :fill="i<=draft.score?'currentColor':'none'"/></button></div>
          <label>喜欢的角色<input v-model.trim="draft.role" maxlength="90" placeholder="写下角色名"></label>
          <div>标签<div class="taglist"><button v-for="t in new Set([...tags,...draft.tags])" :key="t" type="button" :class="{chosen:draft.tags.includes(t)}" @click="toggleTag(t)">{{t}}</button></div></div>
          <div class="row"><input maxlength="16" aria-label="自定义标签" v-model="tagText" placeholder="自定义标签" @keydown.enter.prevent="addTag(tagText)"><button type="button" class="soft" @click="addTag(tagText)">添加</button></div>
          <label>我的感想<textarea v-model="draft.text" maxlength="5000" rows="3" placeholder="记下让你印象深刻的情节…"/></label>
        </template>
        <template v-if="modal==='event'">
          <label>名称<input v-model.trim="draft.title" maxlength="90" placeholder="想要记住的日子" required></label>
          <label>类型<select v-model="draft.category" @change="draft.repeat=draft.category==='生日'"><option v-for="c in categories" :key="c">{{c}}</option></select></label>
          <label>日期<input type="date" v-model="draft.date" min="1900-01-01" max="2199-12-31" required></label>
          <label class="tick"><input type="checkbox" v-model="draft.repeat">每年重复</label>
          <label v-if="slot" class="tick"><input type="checkbox" v-model="draft.couple">与另一半共享纪念日</label>
          <small v-if="draft.repeat&&draft.date.endsWith('02-29')">非闰年将在 2 月 28 日显示。</small>
        </template>
        <template v-if="modal==='prefs'">
          <div v-if="slot">我的头像<div class="choose-face"><button type="button" v-for="(name,face) in faces" :key="face" :aria-pressed="draft.face===face" @click="draft.face=face"><Portrait :face="face"/>{{name}}</button></div></div>
          <label>{{slot?'我的昵称':'首页称呼'}}<input maxlength="12" v-model.trim="draft.name" required></label>
          <small v-if="slot">昵称和头像会展示给另一半，登录身份始终是「{{identities[slot-1].name}}」。</small>
          <label>正式在一起的日期<input type="date" v-model="draft.since" @change="draft.dateChosen=true" min="1900-01-01" :max="todayKey" required></label>
          <small>按北京时间计算，纪念日当天为第 1 天。</small>
        </template>
      </div>
      <footer class="sheet-footer">
        <small class="trial-note" v-if="slot">{{draft.couple?'保存后双方可见':modal==='prefs'?'昵称、头像对双方可见':'保存到云端 · 仅自己可见'}}</small>
        <small class="trial-note" v-else>仅在本页暂存，不上传。刷新或关闭后清空。</small>
        <p class="error" role="alert" v-if="problem">{{problem}}</p>
        <div class="row"><button type="button" v-if="draft.id&&modal!=='prefs'" class="delete" :disabled="busy" @click="remove"><Trash2 :size="18"/>删除</button>
          <button class="primary end" :disabled="busy" type="submit"><Check :size="19"/>{{busy?working||'保存中…':slot?(draft.couple?'保存并分享':'保存'):'暂存'}}</button>
        </div>
      </footer>
    </form>
  </section>
</div>
</Transition>
<div v-if="viewer" class="viewer" role="dialog" aria-label="查看照片">
  <div class="row"><button aria-label="关闭照片" class="icon" @click="close"><X/></button><span>{{viewer.pos+1}} / {{viewer.sequence.length}}</span><button v-if="viewer.r.kind==='entry'&&!viewer.r.readonly" aria-label="收藏照片" :aria-pressed="activePhoto.favorite" class="icon" @click="favorite" :disabled="busy"><Heart :class="{pink:activePhoto.favorite}" :fill="activePhoto.favorite?'currentColor':'none'"/></button><span v-else>{{viewer.r.kind==='capsule'?'胶囊':'共享'}}</span></div>
  <div class="full-photo" @touchstart="startTouch" @touchend="endTouch">
    <img :src="photoUrl(viewer.r,activePhoto)" alt="生活照片">
    <template v-if="viewer.sequence.length>1"><button aria-label="上一张" @click="slide(-1)"><ChevronLeft/></button><button aria-label="下一张" @click="slide(1)"><ChevronRight/></button></template>
  </div>
  <footer><div class="row"><button v-if="viewer.r.kind==='entry'" @click="changeEntry" :disabled="busy" class="edit-photo"><PenLine :size="17"/>{{viewer.r.readonly?'查看回忆':'编辑记录'}}</button>
    <button v-if="viewer.r.kind==='entry'" class="edit-photo" @click="make('card',[{p:activePhoto,r:viewer.r}])"><Mail :size="17"/>做卡片</button>
    <a :href="photoUrl(viewer.r,activePhoto)" :download="'晴屿-'+viewer.r.date+'-'+(viewer.i+1)+'.jpg'" class="edit-photo"><Download :size="17"/>保存照片</a></div>
    <p>{{viewer.r.text}}</p><span>{{viewer.r.sample?'示例 · ':''}}{{cnDate(viewer.r.date,true)}}　{{viewer.r.location}}</span></footer>
</div>
<Transition name="fade"><div v-if="notice" class="toast" role="status">{{notice}}</div></Transition>
</template>
