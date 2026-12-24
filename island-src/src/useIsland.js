import {computed,ref,onMounted,onBeforeUnmount,watch,nextTick} from 'vue'
import {cleanPhotos,backup,persist,preparePhoto} from './client'
import {useSpace} from './space'
import {blank,examples,eventsWithSystem,together,today,addDays,occurrence,upcoming,shiftMonth,moods,responses,units,validDate,cnDate} from './model'
const clone=o=>JSON.parse(JSON.stringify(o))
export function useIsland(visited=false){
  const page=ref('home'),screen=ref(visited?'island':'gift'),rows=ref([]),notice=ref(''),todayKey=ref(today())
  const modal=ref(''),draft=ref(null),busy=ref(false),problem=ref(''),viewer=ref(null),moodOnly=ref(false),working=ref(''),downloads=ref([])
  const selected=ref(todayKey.value),filter=ref('全部'),type=ref('全部'),state=ref('全部'),view=ref('情侣相册'),search=ref(''),tagText=ref('')
  const account=useSpace({rows,modal,busy,draft,viewer,problem,working,toast,release,reset(entering){
    // Keep public library links open when a saved login is restored.
    // Session exit still resets the page and clears all private content.
    if(!entering||!['books','pets'].includes(page.value))page.value='home'
    filter.value='全部';search.value='';tagText.value='';selected.value=today()
    type.value=state.value='全部';view.value='情侣相册'
  }})
  const member=account.slot
  const prefs=computed(()=>rows.value.find(r=>r.kind==='prefs')||account.defaults.value)
  const days=computed(()=>together(todayKey.value,prefs.value.since))
  const sampleItems=computed(()=>examples(todayKey.value))
  const visible=computed(()=>{
    const all=prefs.value.samples?[...rows.value,...sampleItems.value.filter(s=>!rows.value.some(r=>r.id===s.id))]:rows.value.filter(r=>!r.sample)
    return all.filter(r=>!r.removed)
  })
  const list=kind=>visible.value.filter(r=>r.kind===kind)
  const entries=computed(()=>list('entry').sort((a,b)=>b.date.localeCompare(a.date)||(b.updated||0)-(a.updated||0)))
  const books=computed(()=>list('book').sort((a,b)=>(b.updated||0)-(a.updated||0)))
  const recentBooks=computed(()=>books.value.filter(b=>b.state==='在看'))
  const events=computed(()=>eventsWithSystem(list('event'),prefs.value.since))
  const nextEvents=computed(()=>upcoming(events.value,todayKey.value))
  const daily=computed(()=>entries.value.find(r=>r.date===todayKey.value&&r.mood&&!r.sample&&!r.readonly&&(!member.value||!r.couple)))
  const response=computed(()=>responses[moods.indexOf(daily.value?.mood)]||'')
  const gallery=computed(()=>entries.value.filter(e=>e.couple).flatMap(r=>r.photos.map((p,i)=>({r,p,i}))))
  const wishes=computed(()=>list('wish'))
  const capsules=computed(()=>list('capsule'))
  const plans=computed(()=>[...wishes.value.map(r=>r.doneOn?{...r,date:r.doneOn}:r),...capsules.value])
  const selectedPlans=computed(()=>plans.value.filter(r=>r.date===selected.value))
  const timeline=computed(()=>[...plans.value.filter(r=>r.doneOn),...events.value.filter(r=>r.date<=todayKey.value&&(!member.value||r.couple||r.system)),...entries.value.filter(e=>e.couple)].sort((a,b)=>b.date.localeCompare(a.date)))
  const match=(r,fields)=>{
    const query=search.value.toLowerCase().trim().replace(/\s+/g,'')
    const words=fields.map(k=>r[k]).concat(fields.includes('date')?cnDate(r.date,true):[])
    return words.some(t=>String(t||'').toLowerCase().replace(/\s+/g,'').includes(query))
  }
  const journals=computed(()=>entries.value.filter(r=>match(r,['location','text','recipe','date','mood'])&&
    (filter.value==='全部'||(filter.value==='灵感'&&r.recipe)||(filter.value==='照片'&&r.photos.length)||(filter.value==='心情'&&r.mood)||(filter.value==='收藏'&&r.photos.some(p=>p.favorite)))))
  const photoList=computed(()=>journals.value.flatMap(r=>r.photos.map((p,i)=>({r,p,i}))).filter(x=>filter.value!=='收藏'||x.p.favorite))
  const results=computed(()=>books.value.filter(r=>(type.value==='全部'||type.value===r.type)&&(state.value==='全部'||state.value===r.state)&&match(r,['title','author','tags','role','text'])))
  const month=computed(()=>selected.value.slice(0,7))
  const monthEvents=computed(()=>events.value.map(r=>occurrence(r,Number(month.value.slice(0,4)))).filter(e=>e?.on.startsWith(month.value)))
  const selectedEvents=computed(()=>monthEvents.value.filter(r=>r.on===selected.value))
  const selectedEntries=computed(()=>entries.value.filter(r=>r.date===selected.value))
  const grid=computed(()=>{
    const base=month.value+'-01',start=addDays(base,-((new Date(base).getUTCDay()+6)%7))
    return Array.from({length:42},(_,i)=>{
      const d=addDays(start,i)
      return {d,active:d===selected.value,muted:!d.startsWith(month.value),event:monthEvents.value.some(r=>r.on===d),entry:entries.value.some(r=>r.date===d),plan:plans.value.some(r=>r.date===d)}
    })
  })
  function clock(){
    const prev=todayKey.value
    todayKey.value=today()
    if(selected.value===prev)selected.value=todayKey.value
  }
  let interval,toastTimer,initial='',touchX=0
  function toast(msg){
    notice.value=msg;clearTimeout(toastTimer)
    toastTimer=setTimeout(()=>notice.value='',2800)
  }
  function enter(){
    screen.value='island'
    window.scrollTo(0,0)
  }
  function replay(mode='mail'){
    if(busy.value)return
    close();screen.value=mode;window.scrollTo(0,0)
  }
  function go(next,choice){
    if(busy.value)return
    close();page.value=next;filter.value=choice||'全部';type.value='全部';state.value='全部';search.value=''
    if(next==='story')view.value='情侣相册'
    if(next==='calendar')selected.value=todayKey.value
    window.scrollTo(0,0)
  }
  function release(){
    draft.value?.photos?.forEach(p=>{if(p.file&&p.url)URL.revokeObjectURL(p.url)})
    downloads.value.forEach(a=>URL.revokeObjectURL(a.url));downloads.value=[]
  }
  function close(){
    if(busy.value)return
    if(viewer.value){viewer.value=null;return}
    if(modal.value!=='plan'&&draft.value&&!draft.value.readonly&&initial!==JSON.stringify(draft.value)&&!confirm('放弃还没保存的修改吗？'))return
    release();modal.value='';draft.value=null;problem.value=''
  }
  function edit(r,only=false){
    if(busy.value)return
    if((r.kind==='wish'||r.kind==='capsule')&&r.id&&!only){
      draft.value=rows.value.find(it=>it.id===r.id)||r
      initial=JSON.stringify(draft.value);problem.value='';modal.value='plan';return
    }
    if(r.readonly){draft.value=r;initial=JSON.stringify(r);modal.value='detail';return}
    if(r.system){if(r.id==='anniversary')return settings();return info(r)}
    const original=rows.value.find(it=>it.id&&it.id===r.id)||r
    draft.value=clone(original);initial=JSON.stringify(draft.value)
    moodOnly.value=only;problem.value='';modal.value=r.kind;tagText.value=''
    nextTick(()=>document.querySelector('.sheet-body')?.scrollTo?.(0,0))
  }
  function info(r){draft.value=clone(r);initial=JSON.stringify(draft.value);modal.value='milestone'}
  function settings(){edit(prefs.value)}
  function newEntry(couple=false,date=todayKey.value){edit({...blank('entry',date),couple})}
  function newBook(){edit({...blank('book'),type:type.value==='全部'?'影视':type.value,state:state.value==='全部'?'在看':state.value})}
  function newEvent(date=selected.value){edit({...blank('event',date),couple:page.value==='story'})}
  function newPlan(kind,title='',category='约会'){
    if(!member.value){problem.value='';modal.value='login';return}
    edit(kind==='wish'?{kind,title,category,couple:true,text:'',date:''}:
      {kind:'capsule',title,text:'',couple:false,date:addDays(account.serverDay.value,30),photos:[]})
  }
  async function act(row){
    if(busy.value||!member.value)return
    busy.value=true;problem.value=''
    try{
      const updated=await account.act(row)
      apply(updated)
      if(modal.value==='plan'){draft.value=updated;initial=JSON.stringify(updated)}
      if(row.kind==='wish')toast(updated.doneOn?'愿望实现啦，已记入恋爱时间轴':'已放回待实现清单')
    }catch(e){if(modal.value==='plan')problem.value=e.message;else toast(e.message)}
    finally{busy.value=false}
  }
  function mood(m){
    const r=daily.value
    edit(r||blank('entry'),!r||(!r.photos.length&&!r.location&&!r.couple))
    if(m)draft.value.mood=m
  }
  function apply(row){
    rows.value=[row,...rows.value.filter(r=>r.id!==row.id)]
    cleanPhotos(rows.value)
  }
  function addTag(t){
    t=t.trim()
    if(!t)return
    const values=draft.value.tags
    if(!values.includes(t)&&values.length<10)values.push(t)
    tagText.value=''
  }
  async function save(){
    if(busy.value)return
    const r=draft.value
    problem.value=''
    if(['wish','capsule'].includes(r.kind)&&!r.title.trim()){problem.value='请先写个标题。';return}
    if(r.kind==='capsule'){
      if(!r.text.trim()&&!r.photos.length){problem.value='写几句话，或放进一张照片吧。';return}
      if(!validDate(r.date)||r.date<=account.serverDay.value){problem.value='请选择明天或更晚的日期。';return}
      if(!confirm('确定封存到 '+cnDate(r.date,true)+' 吗？封存后不能修改或提前查看。'+(r.couple?'对方现在可以看到标题和开启日。':'仅自己可见。')))return
    }
    if(r.kind==='entry'&&!r.text.trim()&&!r.mood&&!r.photos.length){problem.value='写点什么、选一个心情，或放一张照片吧。';return}
    if((r.kind==='book'||r.kind==='event')&&!r.title.trim()){problem.value='请先填写名称。';return}
    if(r.kind==='book'){
      addTag(tagText.value)
      r.value=Number(r.value)||0;r.total=Number(r.total)||0
      if(r.total&&r.value>r.total){problem.value='进度不能大于总数。';return}
      if(r.state==='看完'&&r.total)r.value=r.total
      if(r.value===r.total&&r.total)r.state='看完'
    }
    if(r.kind==='prefs'&&(!validDate(r.since)||r.since>todayKey.value)){problem.value='请填写截至今天的日期。';return}
    busy.value=true
    try{
      const saved=await storeRow(r)
      apply(saved)
      if(r.kind==='event')selected.value=r.date
      if(r.kind==='entry'){filter.value='全部';search.value=''}
      if(r.kind==='book'){state.value='全部';type.value='全部';search.value=''}
      toast(r.kind==='capsule'?'时光胶囊已封存':r.kind==='wish'?'已保存到双人愿望清单':member.value?(r.couple?'已保存到我们的故事':'已保存到个人空间'):r.sample?'已更新示例':'本次体验已暂存，刷新后清空')
      release();draft.value=null;modal.value=''
    }catch(e){problem.value=e.message}
    finally{busy.value=false;working.value=''}
  }
  function storeRow(r){
    if(!member.value)return persist(r)
    return account.persist(r)
  }
  async function remove(){
    const row=draft.value
    if(busy.value||row.readonly||!confirm(row.kind==='capsule'?'永久删除这枚胶囊和里面的照片？'+(row.couple?'双方都将无法再打开它。':'操作无法撤销。'):row.kind==='wish'?'从双方清单和时间轴中删除这条愿望？':'确认删除这条记录'+(row.photos?.length?'和其中的照片':'')+'吗？删除后无法撤销。'))return
    busy.value=true
    try{
      if(member.value)await account.erase(row)
      const result={id:row.id,removed:!!row.sample,sample:true}
      rows.value=rows.value.filter(r=>r.id!==row.id)
      if(result.removed)apply(result)
      cleanPhotos(rows.value)
      release();draft.value=null;modal.value='';toast('已删除')
    }catch(e){problem.value=e.message}
    finally{busy.value=false}
  }
  async function quick(row,msg){
    if(busy.value)return
    busy.value=true
    try{const saved=await storeRow(row);apply(saved);toast(msg);return saved}
    catch(e){toast(e.message)}
    finally{busy.value=false;working.value=''}
  }
  function increment(b){
    const value=b.value+1,done=b.total&&value>=b.total
    return quick({...b,value,state:done?'看完':'在看'},done?'已经看完啦':'已看到第 '+value+' '+units(b.type))
  }
  async function pick(event){
    const input=event.target,files=Array.from(input.files||[])
    input.value='';problem.value=''
    const limit=draft.value.kind==='capsule'?3:9
    if(files.length+draft.value.photos.length>limit){problem.value='最多放 '+limit+' 张照片。';return}
    busy.value=true
    try{
      for(const file of files){working.value='处理照片 '+(draft.value.photos.length+1);draft.value.photos.push(await preparePhoto(file))}
    }catch(e){problem.value=e.message}
    finally{working.value='';busy.value=false}
  }
  function removePhoto(i){const [p]=draft.value.photos.splice(i,1);if(p.file&&p.url)URL.revokeObjectURL(p.url)}
  function openAlbum(list,pos){
    const sequence=list.map(({r,i})=>({r,i}))
    viewer.value={...sequence[pos],sequence,pos}
  }
  function see(r,i){openAlbum(r.photos.map((_,k)=>({r,i:k})),i)}
  function slide(n){
    const v=viewer.value
    if(!v||busy.value)return
    const pos=(v.pos+n+v.sequence.length)%v.sequence.length
    viewer.value={...v.sequence[pos],sequence:v.sequence,pos}
  }
  function changeEntry(){
    if(busy.value)return
    const r=viewer.value.r
    close();edit(r)
  }
  function cover(i){
    if(!i||busy.value)return
    const list=draft.value.photos
    list.unshift(...list.splice(i,1))
  }
  function startTouch(e){touchX=e.changedTouches[0].clientX}
  function endTouch(e){const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>45)slide(dx>0?-1:1)}
  async function favorite(){
    const {r,i}=viewer.value,copy=clone(r)
    copy.photos[i].favorite=!copy.photos[i].favorite
    const saved=await quick(copy,copy.photos[i].favorite?'已收藏照片':'已取消收藏')
    if(saved&&viewer.value){
      for(const photo of viewer.value.sequence)if(photo.r.id===saved.id)photo.r=saved
      viewer.value.r=saved
    }
  }
  function shift(n){const m=shiftMonth(month.value,n);if(m>='1900-01'&&m<='2199-12')selected.value=m+'-01'}
  function personal(){problem.value='';modal.value='personal'}
  async function exportData(){
    busy.value=true;problem.value=''
    try{
      downloads.value=await backup([prefs.value,...rows.value.filter(r=>r.kind!=='prefs'),...account.letters.value.map(m=>({...m,kind:'letter'}))],s=>working.value='备份中 '+s,member.value?account.image:undefined)
    }catch(e){problem.value=e.message}
    finally{busy.value=false;working.value=''}
  }
  function key(e){if(modal.value==='studio')return;if(e.key==='Escape')close();if(viewer.value&&e.key.startsWith('Arrow'))slide(e.key==='ArrowRight'?1:-1)}
  function exitWarning(e){if(modal.value!=='plan'&&draft.value&&!draft.value.readonly&&JSON.stringify(draft.value)!==initial){e.preventDefault();e.returnValue=true}}
  watch(()=>Boolean(modal.value||viewer.value),v=>document.body.classList.toggle('locked',v))
  onMounted(()=>{
    clock();interval=setInterval(clock,30000)
    window.addEventListener('keydown',key);window.addEventListener('beforeunload',exitWarning);document.addEventListener('visibilitychange',clock)
  })
  onBeforeUnmount(()=>{clearInterval(interval);clearTimeout(toastTimer);release();cleanPhotos([]);window.removeEventListener('keydown',key);window.removeEventListener('beforeunload',exitWarning);document.removeEventListener('visibilitychange',clock)})
  return {account,wishes,capsules,selectedPlans,newPlan,act,page,screen,rows,notice,todayKey,modal,draft,busy,problem,viewer,moodOnly,working,downloads,selected,filter,type,state,view,search,tagText,prefs,days,entries,books,recentBooks,events,nextEvents,daily,response,gallery,timeline,journals,results,month,selectedEvents,selectedEntries,grid,enter,replay,go,close,edit,settings,newEntry,newBook,newEvent,mood,save,remove,quick,increment,pick,removePhoto,photoList,openAlbum,changeEntry,cover,see,slide,startTouch,endTouch,favorite,shift,personal,exportData,addTag}
}
