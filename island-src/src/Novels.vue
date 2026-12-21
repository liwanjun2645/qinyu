<script>
// Only the shared public catalog is reused. Feedback stays in the current space.
const publicIndexes=new WeakMap()
</script>
<script setup>
import {computed,nextTick,onBeforeUnmount,onMounted,ref,shallowRef,watch} from 'vue'
import {ArrowUpRight,BookOpen,BookmarkPlus,Check,ChevronDown,ChevronRight,Heart,Library,List,PanelsTopLeft,MinusCircle,RefreshCw,Search,SlidersHorizontal,Sparkles,Undo2,X} from 'lucide-vue-next'
import {blank} from './model'
import {loadNovels,request} from './wall'
import {tomatoCategories,categoryIds,mergeCharts} from './boards'
import {sources,bookURL,boardURL,boardLabel,short,signal,votes,initialTaste,indexBooks,recommend,nextBatch,batchSize,topics} from './fiction'
import './novels.css'

const props=defineProps({books:Array,saved:Object,slot:Number,busy:Boolean,day:String,persist:Function})
defineEmits(['login'])
const taste=computed(()=>props.saved||initialTaste())
const snapshot=shallowRef(null),index=shallowRef([]),live=shallowRef({}),error=ref(false)
const editing=ref(null),similar=shallowRef(),topic=ref(''),term=ref(''),query=ref(''),shown=ref(''),head=ref()
const seen=shallowRef(new Set()),round=ref(1),undo=ref(''),board=ref(''),loading=ref(false),failed=ref(false)
const mode=computed(()=>board.value.slice(0,1)),category=computed(()=>board.value.slice(2))
const boards=categoryIds
const limit=ref(batchSize),compact=ref(false),related=ref(false),authorSeed=shallowRef()
const maxVisible=4*batchSize
const sourceLabels={first:'番茄优先',all:'全部平台',...sources,f:'只看番茄'}
let alive=true,timer,controller
async function init(){
  error.value=false
  try{
    const data=await loadNovels()
    if(!alive)return
    if(!publicIndexes.has(data))publicIndexes.set(data,indexBooks(data.books))
    index.value=publicIndexes.get(data)
    snapshot.value=data
  }catch{error.value=true}
}
onMounted(init)
onBeforeUnmount(()=>{alive=false;clearTimeout(timer);controller?.abort()})
watch(term,v=>{clearTimeout(timer);timer=setTimeout(()=>{query.value=v.trim()},220)})
const common=computed(()=>({books:props.books,taste:taste.value,day:props.day}))
const results=computed(()=>recommend(index.value,{...common.value,topic:topic.value,query:query.value,similar:similar.value,board:board.value}))
const moreGenre=computed(()=>board.value?recommend(index.value,{...common.value,query:query.value,board:board.value,related:true}):[])
const byAuthor=(a,b)=>a.key!==b.key&&(a.writer&&b.writer?a.writer===b.writer:a.author===b.author)
const ranked=computed(()=>{
  if(related.value)return moreGenre.value
  if(authorSeed.value)return results.value.filter(({b})=>byAuthor(authorSeed.value,b))
  return results.value
})
const siblings=computed(()=>{
  if(!shown.value)return 0
  const book=index.value.find(b=>b.id===shown.value)
  if(!book)return 0
  const same=index.value.filter(b=>byAuthor(book,b))
  return same.length?recommend(same,common.value).length:0
})
const current=computed(()=>nextBatch(ranked.value,seen.value,limit.value,!!board.value&&!related.value||!!query.value))
const remaining=computed(()=>ranked.value.filter(x=>!seen.value.has(x.b.key)).length-current.value.length)
const position=computed(()=>ranked.value.length-remaining.value)
const liveDay=computed(()=>live.value[board.value]?.day)
const hidden=computed(()=>taste.value.skip.map(id=>index.value.find(b=>b.id===id)).filter(Boolean))
function reset(){
  seen.value=new Set();round.value=1;shown.value='';limit.value=batchSize
}
watch(board,()=>{related.value=false})
watch([topic,query,similar,board,related,authorSeed,()=>props.day,()=>taste.value.source,()=>taste.value.finished],reset)
function scrollUp(){nextTick(()=>head.value?.scrollIntoView?.({block:'start'}))}
function shuffle(scroll){
  if(!remaining.value)reset()
  else{
    seen.value=new Set([...seen.value,...current.value.map(x=>x.b.key)])
    round.value++;shown.value='';limit.value=batchSize
  }
  if(scroll)scrollUp()
}
function more(){
  if(!remaining.value||limit.value>=maxVisible)shuffle(true)
  else limit.value+=batchSize
}
function changeList(b,author){
  term.value=query.value=topic.value=board.value=''
  related.value=false
  authorSeed.value=author
  similar.value=b
  scrollUp()
}
function otherTitles(){
  related.value=!related.value
  scrollUp()
}
function preferences(){
  editing.value={...taste.value,likes:[...taste.value.likes],avoid:[...taste.value.avoid],skip:[...taste.value.skip]}
  scrollUp()
}
function toggleTagSkip(id){
  const s=editing.value.skip
  editing.value.skip=s.includes(id)?s.filter(x=>x!==id):[...s,id]
}
function toggleTag(k,t){
  const prefs=editing.value,other=k==='likes'?'avoid':'likes'
  prefs[other]=prefs[other].filter(v=>v!==t)
  prefs[k]=prefs[k].includes(t)?prefs[k].filter(v=>v!==t):[...prefs[k],t]
}
async function store(patch,note){
  if(props.busy)return false
  return !!await props.persist({...taste.value,...patch,id:'taste'+props.slot},note)
}
async function savePrefs(){
  if(await store(editing.value,'已按新口味重新推荐')){
    editing.value=null;undo.value='';reset();changeList()
  }
}
async function shelve(b,state){
  if(props.busy)return
  const row={...blank('book',props.day),type:'小说',state,title:b.title,author:b.author,fictionId:b.id,tags:b.tags.slice(0,10)}
  if(await props.persist(row,'已加入书架 · '+state)){
    if(!current.value.length&&ranked.value.length)reset()
  }
}
async function dismiss(b){
  if(await store({skip:[b.id,...taste.value.skip].slice(0,750)},'将减少相似推荐')){
    undo.value=b.id
    if(!current.value.length&&ranked.value.length)reset()
  }
}
async function restore(){
  if(await store({skip:taste.value.skip.filter(id=>id!==undo.value)},'已撤销'))undo.value=''
}
async function refresh(id){
  controller?.abort()
  if(!id){failed.value=loading.value=false;return}
  const stamp=controller=new AbortController()
  loading.value=true;failed.value=false
  try{
    const data=await request('tomato/'+id,'GET',undefined,false,{},stamp.signal)
    if(!alive||stamp!==controller)return
    if(!data.books?.length)throw Error('empty')
    live.value={...live.value,[id]:data}
    index.value=indexBooks(mergeCharts(snapshot.value.books,live.value,id));reset()
  }catch{if(stamp===controller)failed.value=true}
  finally{if(stamp===controller)loading.value=false}
}
watch(board,id=>{
  if(!live.value[id])refresh(id)
  else{
    refresh('')
    index.value=indexBooks(mergeCharts(snapshot.value.books,live.value,id))
  }
})
function changeMode(){
  topic.value=term.value=query.value=''
  similar.value=authorSeed.value=undefined
  board.value=board.value?'':'2_246'
}
function flip(id){shown.value=shown.value===id?'':id}
const color=b=>['petal','sea','forest','clay','lilac'][Array.from(b.title).reduce((n,c)=>n+c.charCodeAt(0),0)%5]
</script>

<template>
<section ref="head" class="novels">
  <div v-if="error" class="panel empty">书库加载失败，请检查网络。<button class="soft" @click="init">重试</button></div>
  <div v-else-if="!snapshot" class="panel empty" role="status">正在整理书单…</div>
  <section v-else-if="editing" class="panel tastes">
    <div class="row"><h2>我的阅读口味</h2><button class="end icon" aria-label="取消调整" @click="editing=null"><X/></button></div>
    <small>选喜欢的题材，前两项优先。选「避开」会过滤匹配的书。</small>
    <fieldset v-for="k in ['likes','avoid']" :key="k">
      <legend>{{k==='likes'?'喜欢':'避开'}}</legend>
      <div class="taste-tags" :class="k">
        <button v-for="t in topics" :key="t" :aria-pressed="editing[k].includes(t)" @click="toggleTag(k,t)">
          <Check v-if="editing[k].includes(t)" :size="13"/>{{t}}
        </button>
      </div>
    </fieldset>
    <div class="row sorter">
      <select v-model="editing.source" aria-label="默认书源"><option v-for="(name,id) in sourceLabels" :value="id" :key="id">{{name}}</option></select>
      <label class="tick row"><input type="checkbox" v-model="editing.finished">只看完结</label>
    </div>
    <details v-if="taste.skip.length">
      <summary>不感兴趣 · {{editing.skip.length}} 本</summary>
      <div v-for="b in hidden" :key="b.id" class="row recover">
        <span>{{b.title}}</span><button class="end" @click="toggleTagSkip(b.id)">{{editing.skip.includes(b.id)?'恢复':'撤回'}}</button>
      </div>
      <button class="soft" @click="editing.skip=[]">全部恢复</button>
    </details>
    <div class="taste-save row"><button class="soft" @click="editing=null">取消</button><button class="primary end" :disabled="busy" @click="savePrefs">按这个口味推荐</button></div>
  </section>
  <template v-else>
    <div class="novel-banner">
      <h2>今天读哪本？</h2>
      <p>{{taste.likes.slice(0,3).join(' · ')||'从热门好书开始'}}</p>
      <button class="tune" @click="preferences"><SlidersHorizontal :size="15"/>调口味</button>
      <img src="/art/books.svg" alt="">
    </div>
    <div class="novel-line">
      <label class="search"><Search :size="18"/><input type="search" v-model="term" aria-label="搜索推荐书库" placeholder="书名、作者或剧情关键词" maxlength="80" enterkeyhint="search" @keydown.enter="$event.target.blur()"></label>
      <button class="new-rank" :aria-pressed="!!board" @click="changeMode">{{board?'返回推荐':'番茄榜单'}}</button>
    </div>
    <div class="novel-filter">
      <template v-if="board">
        <label><select aria-label="番茄榜单类型" :value="mode" @change="board=$event.target.value+'_'+category"><option value="2">阅读榜</option><option value="1">新书榜</option></select><ChevronDown :size="15"/></label>
        <label><select aria-label="番茄榜单分类" :value="category" @change="board=mode+'_'+$event.target.value"><option v-for="id in boards" :key="id" :value="id">{{tomatoCategories[id]}}</option></select><ChevronDown :size="15"/></label>
      </template>
      <template v-else>
        <label><select :value="taste.source" aria-label="小说平台" :disabled="busy" @change="store({source:$event.target.value},'已更新书源')"><option v-for="(name,id) in sourceLabels" :key="id" :value="id">{{name}}</option></select><ChevronDown :size="15"/></label>
        <label><select v-model="topic" aria-label="小说题材"><option value="">全部题材</option><option v-for="t of topics" :key="t">{{t}}</option></select><ChevronDown :size="15"/></label>
      </template>
      <button :aria-pressed="taste.finished" :disabled="busy" @click="store({finished:!taste.finished},taste.finished?'已显示连载和完结':'只推荐已完结的书')"><Check v-if="taste.finished" :size="14"/>只看完结</button>
    </div>
    <div class="novel-note" v-if="!slot">体验版刷新后会清空偏好和书架。<button :disabled="busy" @click="$emit('login')">登录保存</button></div>
    <div class="novel-note" v-if="board" role="status">{{loading?'正在更新榜单，先看已有书单':failed?'暂时连不上番茄，显示上次收录的书单':live[board]?.partial?'部分排名已更新，保留其余收录书目':'番茄女频榜单'}} · {{liveDay||snapshot.day}} <button v-if="!loading" @click="refresh(board)">刷新榜单</button></div>
    <div class="novel-note row" v-if="similar"><span>和《{{similar.title}}》相似</span><button class="end" @click="changeList()">清除</button></div>
    <div class="novel-note row" v-if="authorSeed"><span>{{authorSeed.author}} 的其他作品</span><button class="end" @click="changeList()">清除</button></div>
    <div class="novel-note row" v-if="related"><span>{{tomatoCategories[category]}} · 榜单之外的同类推荐</span><button class="end" @click="otherTitles">返回榜单</button></div>
    <div v-if="undo" class="novel-note row"><span>已隐藏这本书</span><button class="end" :disabled="busy" @click="restore"><Undo2 :size="15"/>撤销</button></div>
    <div class="row rec-head">
      <h2><Sparkles :size="18"/>{{related?'同类作品':board?(mode==='1'?'番茄新书':'番茄热读'):query?'搜索结果':similar?'相似小说':authorSeed?'同一作者':'为你挑选'}}<small aria-live="polite">{{ranked.length.toLocaleString('zh-CN')}} 本</small></h2>
      <button v-if="current.length" class="end" :aria-pressed="compact" @click="compact=!compact"><component :is="compact?PanelsTopLeft:List" :size="16"/>{{compact?'详情':'速览'}}</button>
      <button v-if="remaining||round>1" @click="shuffle(false)"><RefreshCw :size="15"/>{{remaining?'换一批':'从头看'}}</button>
    </div>
    <div v-if="!current.length" class="panel empty">
      <Library/>{{loading?'正在查看榜单…':'当前条件下没有更多书了。可以换个关键词、放宽题材或恢复隐藏的书。'}}
      <button v-if="query||topic||similar||authorSeed" class="soft" @click="changeList()">清除筛选</button>
      <button v-if="taste.finished" class="soft" :disabled="busy" @click="store({finished:false},'已显示连载和完结')">也看看连载</button>
      <button class="soft" @click="preferences">调整口味</button>
    </div>
    <div class="recommendations">
      <article v-for="{b,reason} of current" :key="b.id" class="panel recommendation" :class="{brief:compact&&shown!==b.id}">
        <button class="rec-summary" :aria-expanded="shown===b.id" @click="flip(b.id)">
          <span class="cover-art" :class="color(b)" aria-hidden="true"><i/><b>{{b.title.slice(0,10)}}</b></span>
          <span class="rec-copy">
            <span class="rec-caption"><em :class="{tomato:b.source==='f'}">{{sources[b.source]}}</em><span>{{signal(b)}}</span></span>
            <strong>{{b.title}}</strong>
            <span class="rec-author">{{b.author}}{{b.done==null?'':b.done?' · 完结':' · 连载'}}{{b.words?' · '+short(b.words)+'字':''}}</span>
          </span>
        </button>
        <div v-if="!compact||shown===b.id" class="because"><Heart :size="13" fill="currentColor"/>{{reason}}</div>
        <button v-if="!compact||shown===b.id" class="teaser" :aria-expanded="shown===b.id" @click="flip(b.id)">
          <span>{{b.intro}}</span><b>{{shown===b.id?'收起':'简介与口碑'}}<ChevronDown :size="14"/></b>
        </button>
        <div class="rec-meta" v-if="shown===b.id">
          <div class="rec-tags">{{[...new Set([b.category,...b.tags])].join(' · ')}}</div>
          <a :href="boardURL(b)" target="_blank" rel="noreferrer noopener">{{sources[b.source]}} · {{boardLabel(b)}} {{b.rank?'第 '+b.rank+' 名':''}} <ArrowUpRight :size="14"/></a>
          <template v-if="votes(b)">
            <p>{{votes(b).toLocaleString('zh-CN')}} 人点评{{b.rating?' · 推荐值 '+(b.rating/10).toFixed(1)+'%':''}}</p>
            <div class="vote-bar"><i v-for="(n,i) in b.votes" :key="i" :style="{width:(100*n/votes(b))+'%'}"/></div>
            <div class="vote-label"><span v-for="(n,i) in b.votes" :key="i">{{['推荐','一般','不行'][i]}} {{n}}</span></div>
          </template>
          <p v-if="b.readers">{{b.source==='w'?'采集当日阅读':b.rank?'榜单在读':'作品页阅读数'}} {{b.readers.toLocaleString('zh-CN')}}{{b.rank?' 人':''}}</p>
          <p v-if="b.points">作品积分 {{b.points.toLocaleString('zh-CN')}}</p>
          <p v-if="b.metric">{{b.metric}}</p>
          <small>{{b.day||snapshot.day}} 收录{{!votes(b)?' · 来源未提供读者投票分布':''}}</small>
          <button v-if="siblings" class="other-books" @click="changeList(null,b)">看{{b.author}}的其他 {{siblings}} 本<ChevronRight :size="15"/></button>
          <div class="row"><button class="soft" @click="changeList(b)"><Library :size="15"/>找相似</button>
            <a :href="bookURL(b.id)" class="end" target="_blank" rel="noreferrer noopener">去{{sources[b.source]}}<ChevronRight :size="15"/></a></div>
        </div>
        <footer v-if="!compact||shown===b.id">
          <button :disabled="busy" @click="dismiss(b)"><MinusCircle :size="15"/>不感兴趣</button>
          <button :disabled="busy" @click="shelve(b,'看完')"><BookOpen :size="16"/>已读</button>
          <button :disabled="busy" @click="shelve(b,'想看')"><BookmarkPlus :size="17"/>想看</button>
        </footer>
      </article>
    </div>
    <button v-if="board&&!related&&moreGenre.length" class="soft another" @click="otherTitles">再看 {{moreGenre.length}} 本{{tomatoCategories[category]}}作品<ChevronRight :size="16"/></button>
    <button v-if="remaining||round>1" class="soft another" @click="more">
      <ChevronDown v-if="remaining&&limit<maxVisible" :size="17"/><RefreshCw v-else :size="16"/>
      {{remaining?(limit<maxVisible?'再看 ':'下一批 ')+Math.min(batchSize,remaining)+' 本':'回到第一批'}}
      <small>{{position}} / {{ranked.length}}</small>
    </button>
    <details class="rec-info">
      <summary>推荐依据与数据来源</summary>
      <p>{{snapshot.day}} 收录了五个平台的 {{snapshot.books.length}} 条公开书目，含番茄小说、微信读书、晋江文学城、QQ 阅读和潇湘书院。相同书名和作者的作品合并推荐。番茄阅读榜与新书榜可按分类更新前十名，榜单可能缓存 6 小时。另收录部分作者的其他作品。简介为平台节选，信息以原站为准。</p>
      <p>推荐结合题材、书名与简介相似度、分类排名和读者数据。想看、在看和高评分会增加相似推荐，低评分和不感兴趣会减少。书架已有的小说会跳过，示例不参与。跨站的积分、阅读量与点评数含义不同。</p>
      <p>匹配在当前浏览器内完成。登录后偏好与书架保存在个人空间，不发给书站。题材由标签和关键词推断，可能有误。点击原站链接后可能需要登录或购买。</p>
    </details>
  </template>
</section>
</template>
