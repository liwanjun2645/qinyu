import {breeds} from './breeds.js'
import {priceFor,priceLabel} from './petPrices.js'

export const petMetrics=['友善度','活跃度','掉毛程度','美容需求','可训练度','儿童友好度']
export const metricNames=p=>[...petMetrics,p.cat?'独立程度':'吠叫程度']
export const levels=['新手友好','需要经验','高挑战']
export const difficulty=n=>levels[n<=4?0:n<=7?1:2]
export const quickTags=['新手友好','低掉毛','适合公寓','有娃友好','本土猫犬']
export const photo=(p,n=0)=>'/pets/'+p.id+'-'+n+'.jpg'
export const source=p=>p.profile||(p.cat?'https://cfa.org/breed/'+p.slug+'/':'https://www.akc.org/dog-breeds/'+p.slug+'/')
export const weightLabel=p=>p.weight+' kg'
export const lifeLabel=p=>p.life+' 年'+(p.lifeRef?'（家猫）':'')
export const shareURL=p=>location.origin+'/?pet='+p.id
export const priceQuery=(p,city='')=>[city.trim(),p.name,p.cat?'幼猫':'幼犬','近期 价格 人民币'].filter(Boolean).join(' ')
export const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]+/gu,'')
export const pets=breeds.map(p=>{
  const traits=[...p.tags]
  if(p.difficulty<=4)traits.push(quickTags[0])
  if(p.scores[2]<=3)traits.push(quickTags[1])
  if(p.apartment)traits.push(quickTags[2])
  if(p.scores[5]>=8)traits.push(quickTags[3])
  const native=p.origin.startsWith('中国')
  if(native)traits.push(quickTags[4])
  const group=p.cat?'猫':'狗'
  const names=[p.name,p.en,...p.aliases.split(' ')].map(normalize)
  const keywords=[group,p.origin,...traits,group==='猫'?'猫咪 cat':'狗狗 dog'].map(normalize)
  if(native)keywords.push(...(p.cat?['本土猫','中国猫','国产猫']:['本土狗','本土犬','中国犬','中国狗','国产犬']))
  return {...p,native,price:priceFor(p.id),group,traits,names,keywords}
})
export const hot=[...pets].sort((a,b)=>b.sort_weight-a.sort_weight)
export const tags=[...new Set([...quickTags,...pets.flatMap(p=>p.tags)])]
export const initialFilters=()=>({type:'全部',sizes:[],level:'不限',min:1,max:10,tags:[],liked:false})
export function flip(values,v){
  return values.includes(v)?values.filter(i=>i!==v):[...values,v]
}
export function match(p,q){
  const s=normalize(q)
  if(['本土猫','本土犬','本土狗'].includes(s))return p.native&&(s==='本土猫')===p.cat
  if(!s||p.names.some(n=>n.includes(s))||p.keywords.some(n=>n.includes(s)))return true
  // Permit skipped characters, e.g. 英短, 金毛犬, gldn retriever.
  return s.length>=2&&p.names.some(n=>{
    if(s.length>=n.length)return false
    let at=0
    for(const ch of s){
      at=n.indexOf(ch,at)
      if(at<0)return false
      at++
    }
    return true
  })
}
export function filterPets(q,f,sort,likes){
  const found=hot.filter(p=>(f.type==='全部'||p.group===f.type)&&
    (!f.liked||likes.includes(p.id))&&(!f.sizes.length||f.sizes.includes(p.size))&&
    (f.level==='不限'||difficulty(p.difficulty)===f.level)&&
    p.scores[2]>=f.min&&p.scores[2]<=f.max&&f.tags.every(t=>p.traits.includes(t))&&match(p,q))
  if(sort==='名称')found.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'))
  if(sort==='新手友好')found.sort((a,b)=>a.difficulty-b.difficulty||b.sort_weight-a.sort_weight)
  return found
}
export function compareRows(list){
  const rows=[
    ['英文名',p=>p.en],['原产地',p=>p.origin],['体型',p=>p.size],['成年体重',weightLabel],
    ['参考寿命',lifeLabel],['参考价',priceLabel],['饲养难度',p=>p.difficulty+'/10 · '+difficulty(p.difficulty)],
    ...petMetrics.map((name,i)=>[name,p=>p.scores[i]]),
    ['吠叫程度',p=>p.cat?null:p.scores[6]],['独立程度',p=>p.cat?p.scores[6]:null],
    ['特点',p=>p.tags.join(' · ')],['养护要点',p=>p.care],['喂养要点',p=>p.food],
    ['疾病条目数',p=>p.risks.length],['健康关注',p=>p.risks.join('、')]
  ]
  return rows.map(([name,fn])=>{
    const cells=list.map(fn)
    return {name,cells,diff:new Set(cells).size>1}
  }).filter(r=>r.cells.some(x=>x!==null))
}
