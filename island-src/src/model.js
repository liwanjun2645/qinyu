export const defaultNote='亲爱的，见字如面。\n\n喜欢你举起手机，认真给一朵云找角度的样子。也想听你讲，今天追的剧里，谁又藏了一个没说出口的秘密。\n\n所以，给你留了一座小岛。拍糊的小猫、突然冒出来的念头，还有不想说话的日子，都可以放在这里。\n\n愿你每天都有一点时间，只属于自己。'
export const types=['影视','综艺','小说','漫剧']
export const states=['想看','在看','看完','搁置']
export const moods=['开心','平静','感动','疲惫','难过']
export const responses=['把今天的好心情装进口袋吧。','陪你坐一会儿，听听海风。','被打动的瞬间，值得好好收藏。','辛苦啦，今天可以早点休息。','抱抱你。不想说话也没关系。']
export const categories=['生日','纪念日','相识','约会','其他']
export const tags=['军旅','刑侦','警察','悬疑','重生','逆袭','治愈','爱情']
export const units=type=>({影视:'集',综艺:'期',小说:'章',漫剧:'话'})[type]
export const shanghai=now=>new Date(now.getTime()+28800000).toISOString().slice(0,10)
export const today=()=>shanghai(new Date())
export const dayDiff=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000)
export const together=(date,start)=>dayDiff(date,start)+1
export const addDays=(day,d)=>new Date(Date.parse(day)+86400000*d).toISOString().slice(0,10)
export const pad=n=>String(n).padStart(2,'0')
export const cnDate=(d,year=false)=>(year?d.slice(0,4)+'年':'')+Number(d.slice(5,7))+'月'+Number(d.slice(8))+'日'
export const week=d=>'星期'+'日一二三四五六'[new Date(d).getUTCDay()]
export function validDate(d){
  return typeof d==='string' && /^(19|20|21)\d\d-\d\d-\d\d$/.test(d) && isFinite(Date.parse(d)) && addDays(d,0)===d
}
export function shiftMonth(m,n){
  const d=new Date(m+'-01')
  d.setUTCMonth(d.getUTCMonth()+n)
  return d.toISOString().slice(0,7)
}
export function eventsWithSystem(events,since){
  return [...events,
    {id:'anniversary',date:since,category:'纪念日',title:'恋爱纪念日',repeat:true,system:true},
    {id:'thousand',date:addDays(since,999),category:'纪念日',title:'在一起的第 1000 天',system:true}]
}
export function occurrence(item,year){
  const original=Number(item.date.slice(0,4))
  if(year<original||(!item.repeat && year!==original)) return null
  let date=year+item.date.slice(4)
  if(date.endsWith('-02-29')&&new Date(date).getUTCDate()!==29)date=year+'-02-28'
  return {...item,on:date,years:year-original}
}
export function upcoming(events,date){
  const year=Number(date.slice(0,4))
  return events.map(item=>{
    const curr=occurrence(item,Math.max(year,Number(item.date.slice(0,4))))
    return curr&&curr.on>=date?curr:occurrence(item,year+1)
  }).filter(Boolean).sort((a,b)=>a.on.localeCompare(b.on))
}
export function blank(kind,date=today()){
  const base={kind,date}
  switch(kind){
    case 'entry':return {...base,text:'',location:'',mood:'',photos:[],couple:false}
    case 'event':return {...base,title:'',category:'纪念日',repeat:false}
    case 'book':return {...base,title:'',type:'影视',state:'在看',value:0,total:0,score:0,tags:[],role:'',text:''}
    case 'prefs':return {kind,id:'prefs',name:'亲爱的',dateChosen:!!giftDay(location.hash),since:firstDay,letter:defaultNote,samples:true}
  }
}
export function examples(date){
  const entry=(n,photos,text,location,mood,couple=false)=>({
    ...blank('entry',addDays(date,-n)),id:'example'+n,text,location,mood,couple,sample:true,
    photos:photos.map(id=>({id,sample:true,favorite:id==='kitten'}))})
  const book=(title,type,value,total,tag,theme)=>({...blank('book',date),title,type,value,total,tags:[tag],theme,id:'example'+theme,sample:true})
  return [
    entry(1,['shore','us','sunset'],'傍晚的海风刚刚好，和你一起等到了日落。','海边','开心',true),
    entry(3,['kitten'],'路边的小猫，竟然很配合地看了镜头。','街角','感动'),
    entry(5,['coffee','flower'],'一杯拿铁，一枝小花。','咖啡馆','平静',true),
    entry(7,['lake'],'一艘小船，慢慢划进了风景里。','湖畔','开心'),
    book('猎罪图鉴','影视',12,20,'刑侦','blue'),
    book('重生之将门毒后','小说',56,234,'重生','pink'),
    book('你好，星期六','综艺',8,0,'治愈','orange'),
    book('逆风的她','漫剧',6,24,'逆袭','green'),
    {...blank('event',addDays(date,12)),id:'exampleEvent',title:'海边约会',category:'约会',sample:true}
  ]
}
export const photoUrl=(item,p)=>p.url||('/sample/'+p.id+'.jpg')
// This field comes from the fragment, which browsers omit from HTTP requests.
export function giftDay(fragment){
  const d=new URLSearchParams(fragment.replace(/^#/, '')).get('day')
  return validDate(d)&&d<=today()?d:''
}
export const firstDay=giftDay(location.hash)||addDays(today(),-812)
