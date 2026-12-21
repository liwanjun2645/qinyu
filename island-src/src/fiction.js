// Work with public book metadata only. No diary fields, search logs or partner data.
import {chartId,tomatoCategories} from './boards.js'
export const sources={f:'番茄小说',w:'微信读书',j:'晋江文学城',q:'QQ 阅读',x:'潇湘书院'}
export const roots={
  f:'https://fanqienovel.com/page/',w:'https://weread.qq.com/web/reader/',
  j:'https://www.jjwxc.net/onebook.php?novelid=',q:'https://book.qq.com/book-detail/',x:'https://www.xxsy.net/book/'
}
export const bookURL=id=>typeof id==='string'&&/^(?:[fjqx]\d{3,23}|w[a-z0-9]{12,42})$/i.test(id)&&roots[id[0]]?roots[id[0]]+id.slice(1):''
export function boardLabel(b){
  switch(b.id[0]){
    case 'f':return b.rank?b.category+(b.fresh?'新书榜':'阅读榜'):'作者作品页'
    case 'w':return b.category+'榜'
    case 'j':return ({7:'总分榜',4:'季度榜',6:'半年榜'})[b.board]
    case 'q':return ({'finish/cycle-1':'女生完结榜','sell/cycle-3':'女生热门榜 · 300 天内','new/cycle-1':'女生新书月榜'})[b.board]
    case 'x':return ({finish:'本周完结榜',collections:'收藏榜',reading:'阅读榜'})[b.board]
  }
}
export function boardURL(b){
  if(b.id[0]==='f'&&!b.rank)return 'https://fanqienovel.com/author-page/'+b.writer
  const paths={f:'https://fanqienovel.com/rank/0_'+(b.fresh?1:2)+'_',w:'https://weread.qq.com/web/category/',j:'https://www.jjwxc.net/topten.php?orderstr=',q:'https://book.qq.com/book-rank/female-',x:'https://www.xxsy.net/rank/'}
  return paths[b.id[0]]+b.board
}
export const short=n=>n>=10000?Number((n/10000).toFixed(1))+'万':String(n)
export function signal(b){
  if(b.rating)return '推荐值 '+(b.rating/10).toFixed(1)+'%'
  if(b.id[0]==='f'&&!b.rank)return b.readers?short(b.readers)+' 阅读':b.category
  if(b.id[0]==='f'&&b.readers)return short(b.readers)+'人在读'
  if(b.points)return Number((b.points/1e8).toFixed(2))+' 亿积分'
  return b.metric||boardLabel(b)+'第 '+b.rank
}
const rules={
  重生:/重生|重活|死后重回|重回[一二三四五六七八九十零\d]|上辈子|前世|上一世|上[一]?辈子|重来一世|再活一世|重获新生回到|带着记忆重来/,
  逆袭:/逆袭|翻盘|翻身|打脸|改命|逆天改命|逆风|逆转|逆天翻|发家致富|步步高升|逆改|人上人|一路开挂|逆转命运|暴富|逆袭人生|改写命运|改写结局|从零开始|绝地反击|逆天崛起/,
  大女主:/大女主|女强|女帝|女将军|女战神|女王|女帅|女皇|女扮男装|女首富|女将|独美|事业型|事业批|搞事业|女性成长/,
  复仇:/复仇|报仇|血债|复盘冤案|报血仇|雪恨|讨回公道|满门被|为.*?平反|沉冤/,
  刑侦:/刑侦|缉毒|刑警|公安|警察|女警|犯罪心理|重案组|专案组|警队|法医|凶案|警校|警探|警官|犯罪调查|卧底/,
  悬疑:/悬疑|疑案|推理|案件|诡异|侦探|探案|谋杀|破案|凶手|连环杀|凶案|命案|谜团|怪谈|查案|解谜|真凶|失踪案/,
  军旅:/军旅|军人|军婚|军营|军官|军嫂|军医|军媳|特种兵|部队|战士|当兵|军校|团长|军区|战场|战地|战友|海军|空军|军阀/,
  权谋:/权谋|夺嫡|帝王|朝堂|权臣|皇权|政敌|权倾朝野|朝野|辅政|摄政王/,
  宅斗:/宫斗|宅斗|宫闱|侯府|后宫|嫡女|庶女|贵妃|深宅|嫡姐|嫡妹/,
  穿越:/穿越|穿书|穿成|穿到|胎穿|魂穿|今穿古|古穿今|穿进|穿回来|穿来|穿去了|穿回|穿了/,
  快穿:/快穿|穿梭于|各个世界|各个位面|小世界|攻略系统/,
  年代:/年代|[五六七八九]零|知青|下乡|改革开放|民国/,
  种田:/种田|农家|农女|农门|田园|开荒|农场|种地|经商|赶海|经营美食/,
  古言:/古代|古风|古言|古色古香|宅斗|架空历史|侯府|王爷|贵妃|公主|皇帝|殿下|首辅|世子|将军府|丞相/,
  现言:/现代言情|现言|近代现代|总裁|娱乐圈|都市情|都市婚|现代婚|豪门|霸总|职场婚恋/,
  甜宠:/甜宠|甜文|甜饼|甜甜|甜蜜|小甜|双向奔赴|双向暗恋|团宠|宠妻|宠文|独宠|宠上天|甜爽|娇宠/,
  校园:/校园|高中|同桌|校草|高考|校花|大学|青春言情|高中生|学生时代|学霸|学长|学妹/,
  仙侠:/修仙|修真|仙侠|玄幻|魔尊|修士|灵根|宗门|师尊|仙尊|天界|渡劫|修炼/,
  治愈:/治愈|温馨|疗愈|萌宠|治愈系|小狗|猫咪|日常文/,
  轻松:/轻松|搞笑|沙雕|爆笑|日常欢乐|喜剧|吃瓜|欢喜冤家/
}
export const topics=Object.keys(rules)
export const initialTaste=()=>({kind:'taste',likes:['重生','逆袭','大女主','刑侦','悬疑','军旅'],avoid:[],skip:[],source:'first',finished:false})
export const clean=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/[\s·・《》「」：:！!，,。？?“”]/g,'')
export const titleKey=s=>clean(s.split(/[（(【]/)[0]||s)
const tagsFor=b=>{
  const all=[b.style,b.category,b.title,b.intro,...(b.tags||[])].join(' ')
    .replace(/(?:并非|不是|非|无)(?:重生|穿越|系统|逆袭|甜宠|复仇)/g,'')
    .replace(/特种兵训练|啪啪打脸/g,'')
  return topics.filter(t=>(b.tags||[]).includes(t)||rules[t].test(all))
}
const workKey=b=>titleKey(b.title)+'|'+clean(b.author).replace(/^\[[^\]]+\]/,'')
// A weighted document vector: frequent bigrams contribute less than distinctive
// words. Shared themes and authors carry more weight than incidental text overlap.
function features(b){
  const map=new Map()
  const terms=(s,w)=>{
    for(const word of (s||'').match(/[\u3400-\u9fff]{2,}/g)||[]){
      for(let i=1;i<word.length;i++)map.set(word.slice(i-1,i+1),w)
    }
  }
  terms(b.intro,.35);terms(b.title,.65)
  for(const t of b.tags)map.set('#'+t,3)
  if(b.author)map.set('@'+b.author,1.55)
  return map
}
export function indexBooks(items){
  const freq=new Map(),seen=new Set(),list=[]
  for(const b of items){
    if(!bookURL(b.id)||seen.has(b.id))continue
    seen.add(b.id)
    const row={...b,key:workKey(b),nameKey:titleKey(b.title),tags:tagsFor(b),source:b.id[0]}
    row.vec=features(row)
    for(const k of row.vec.keys())freq.set(k,(freq.get(k)||0)+1)
    list.push(row)
  }
  for(const b of list){
    let sum=0
    for(const [k,v]of b.vec){
      const weight=v*(1+Math.log((list.length+1)/(1+freq.get(k))))
      b.vec.set(k,weight);sum+=weight*weight
    }
    for(const [k,v]of b.vec)b.vec.set(k,v/Math.sqrt(sum))
  }
  return list
}
function dot(a,b){
  let n=0
  for(const [k,v] of a.vec)n+=v*(b.vec.get(k)||0)
  return n
}
export function votes(b){return b.votes?.reduce((a,v)=>a+v,0)||0}
// Rank within the originating board. Do not equate Jinjiang points with
// reader counts. Shrink ratings with small sample sizes towards a neutral prior.
function publicScore(b){
  let s=1/Math.sqrt(b.rank||20)
  if(b.source==='w'&&b.rating&&votes(b))s+=2.4*(b.rating/1000-.7)*votes(b)/(votes(b)+180)
  if(b.source==='f'&&b.readers)s+=Math.min(.6,Math.log10(1+b.readers)/10)
  return s
}
export function recommend(list,{books=[],taste=initialTaste(),topic='',query='',similar=null,day='',board='',related=false}={}){
  const {avoid,likes,source,finished,skip}=taste
  const owned=books.filter(b=>!b.sample&&b.type==='小说')
  const blocked=new Set(),byTitle=new Set(),learned=new Map(),signals=[],skipped=new Set(skip)
  const genre=board&&tomatoCategories[board.slice(2)]
  const byId=new Map(),byWork=new Map(),byName=new Map()
  if(owned.length||skipped.size)for(const b of list){
    byId.set(b.id,b)
    if(!byWork.has(b.key))byWork.set(b.key,b)
    if(owned.length&&!byName.has(b.nameKey))byName.set(b.nameKey,b)
  }
  function learn(b,strength){
    if(!b)return
    for(const t of b.tags)learned.set(t,(learned.get(t)||0)+strength)
    if(b.vec)signals.push({b,strength})
  }
  for(const b of owned){
    const key=workKey(b),title=titleKey(b.title)
    if(b.author)blocked.add(key)
    else byTitle.add(title)
    const found=byId.get(b.fictionId)||(b.author?byWork.get(key):byName.get(title))
    if(found)blocked.add(found.key)
    const strength=b.score?[0,-2,-1,0,1.4,2][b.score]:b.state==='搁置'?-.6:b.state==='看完' ? .45 : 1
    learn(found?{...found,tags:[...new Set([...found.tags,...(b.tags||[])])]}:{tags:tagsFor(b)},strength)
  }
  for(const id of skip){
    const b=byId.get(id)
    if(b){blocked.add(b.key);learn(b,-1)}
  }
  const words=query.trim().split(/\s+/).map(clean).filter(Boolean)
  const ranked=[]
  const samples=signals.slice(0,32)
  for(const b of list){
    if(blocked.has(b.key)||byTitle.has(b.nameKey)||skipped.has(b.id)||b.key===similar?.key)continue
    if(board){
      if(b.source!=='f')continue
      if(related ? b.category!==genre||chartId(b)===board : chartId(b)!==board)continue
    }
    if(!board&&source!=='first'&&source!=='all'&&source!==b.source)continue
    if((finished&&!b.done)||(topic&&!b.tags.includes(topic))||b.tags.some(t=>avoid.includes(t)))continue
    if(words.length){
      const info=clean([b.title,b.author,b.category,b.style,...b.tags,b.intro].join(' '))
      if(!words.every(w=>info.includes(w)))continue
    }
    const matches=b.tags.filter(t=>likes.includes(t)).sort((x,y)=>likes.indexOf(x)-likes.indexOf(y))
    const affinity=matches.reduce((n,t)=>n+(likes.indexOf(t)<2?1.65:.85),0)
    let best=0,neg=0,seed,learn=0
    for(const tag of b.tags)learn+=Math.tanh((learned.get(tag)||0)/2)*.88
    for(const signal of samples){
      const weight=dot(signal.b,b)*signal.strength
      if(weight>best){best=weight;seed=signal.b}
      if(weight<neg)neg=weight
    }
    const sim=similar?dot(similar,b):0
    const same=similar?.tags.filter(t=>b.tags.includes(t))||[]
    if(similar&&sim<.05&&!same.length&&similar.author!==b.author)continue
    let score=publicScore(b)+(source==='first'&&b.source==='f'?1.9:0)+Math.min(4.6,affinity)+Math.max(-3,Math.min(2.5,learn))+2.8*(best+neg)
    if(similar)score=score*.24+sim*12+same.length*.6
    if(words.length&&words.includes(b.nameKey))score+=12
    let reason=matches.length?'偏好命中 · '+matches.slice(0,3).join('、'):b.category+(b.rank?' · 榜单第 '+b.rank+' 名':' · '+b.author+'的作品')
    if(best>.22&&seed)reason='和《'+seed.title+'》有相似之处'
    if(similar)reason=b.author===similar.author?'同一位作者 · '+b.author:same.length?'共同题材 · '+same.slice(0,3).join('、'):'故事简介相近'
    // Small day-dependent tie breaker, fixed across rerenders and devices.
    let salt=0
    for(const c of day+b.id)salt=(Math.imul(salt,31)+c.charCodeAt(0))>>>0
    if(board&&!related){score=100-b.rank;reason=boardLabel(b)+' · 第 '+b.rank+' 名'}
    ranked.push({b,reason,score:score+(salt%997)/2200})
  }
  ranked.sort((a,b)=>b.score-a.score)
  const used=new Set()
  return ranked.filter(({b})=>!used.has(b.key)&&used.add(b.key))
}
export const batchSize=12
// A rolling pool keeps earlier cards in place when more are appended.
export function nextBatch(ranked,seen,count=batchSize,strict=false){
  const available=ranked.filter(x=>!seen.has(x.b.key))
  if(strict)return available.slice(0,count)
  const pool=available.slice(0,32),taken=[]
  while(pool.length&&taken.length<count){
    let high=-Infinity,idx=0
    const recent=taken.slice(1-batchSize)
    for(const [i,{b,score}] of pool.entries()){
      const penalty=recent.reduce((n,x)=>n+(x.b.author===b.author?3:0)+(x.b.category===b.category ? .82 : 0)+(x.b.source===b.source ? .34 : 0),0)
      if(score-penalty>high){high=score-penalty;idx=i}
    }
    taken.push(pool.splice(idx,1)[0])
    const next=available[taken.length+31]
    if(next)pool.push(next)
  }
  return taken
}
