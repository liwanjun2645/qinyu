// Local display choices only. The public messages never use diary or account data.
export const welcomeKey='qingyu.welcome.v1'
const titles=['见到你啦','你好呀','抱一下','好想你','你来啦','欢迎回来','想你啦','嗨呀','抱抱你','等到你啦','好喜欢你','来坐坐']
const lines=[
  '今天的云，想借你的镜头。','小狗把尾巴摇成了风。','有空一起看场日落吧。','今天想听你讲个故事。',
  '小猫给你留了半张躺椅。','想把今天的蓝天寄给你。','你笑起来，晴天就到了。','留点时间，做你喜欢的事。',
  '相册里也要有你呀。','今天想读哪一页？','海风轻轻的，适合发呆。','新的一页，写什么都好。',
  '遇见可爱的小事，记得喊我。','今天也很想牵你的手。','想陪你多走一小段路。','给你一个慢慢来的拥抱。',
  '想和你听完同一首歌。','忙了就靠一会儿吧。','小白和小金毛都在等你。','镜头外的你也很可爱。',
  '捡到一颗星星，送给你。','好想看看你眼里的今天。','今天的主角也是你。','有一朵云，像你的小狗。'
]
export const scenes=[
  {id:'bay',art:'friends',alt:'小白和小金毛靠在一起看海'},
  {id:'meadow',art:'valentine',alt:'草地上拥抱的小白和小金毛'},
  {id:'twilight',art:'hello',alt:'星空下探出头的小白'}
]
// Positions are stable for replaying the first note. Append new notes at the end.
export const notes=[
  ['亲爱的，','如果你又为了一朵云停下脚步，我想站在你旁边，帮你挡一下太阳。','等你拍完，换我来。刚才你仰着头的样子，我也想留一张。'],
  ['给我的小摄影师，','你说两张照片只有一点点不一样。那我们就多看一会儿，从第一张翻到最后一张，再翻回来。','我很喜欢你靠过来，把手机分给我一半的那个瞬间。'],
  ['给最会猜凶手的你，','下次一起看悬疑剧，咱们把各自猜的名字写在纸上，等大结局再拆。','猜错的人去洗水果。要是都猜错了，就一起去厨房，边洗边复盘。'],
  ['亲爱的，','想和你养一只很没原则的小狗。说好不许上沙发，你拍拍身边的空位，它就立刻跳上来。','我大概也没什么原则。我会往旁边挪挪，给你们两个腾地方。'],
  ['致今天的女主角，','如果能像小说里那样带着记忆重来一次，我想早一点认出你。','不过第一次见面，我可能还是会紧张。想好的开场白全忘掉，只剩一句，你好呀。'],
  ['给喜欢蓝色的你，','想和你收集好多种蓝。雨刚停时的天，傍晚的海，还有天快黑时，窗户上那一小方蓝。','等相册装满了，我们就挑一张，做两个人的壁纸。'],
  ['见字如面。','有时候特别想知道，你今天路过了什么，哪句台词逗笑了你，又有哪只猫肯让你摸摸头。','那些你觉得不值一提的小事，我都爱听。'],
  ['亲爱的，','你总能留意到别人需要什么。偶尔也让我猜猜，你今天想要的是一杯热饮、一个拥抱，还是一会儿安静。','要是我猜错了，你就拉拉我的袖子，告诉我。'],
  ['给正在翻书的你，','看到特别痛快的那一段，先别急着往后翻，给我讲讲她是怎么赢的。','前面两百章没跟上也没关系，我愿意从你最喜欢的那一页开始听。'],
  ['给我的小岛邻居，','假如我们真的住在海边，傍晚去散步的时候，我想带个小袋子。','你捡贝壳，我负责拿。回家的路上，另一只手正好可以牵你。'],
  ['亲爱的，','想和你拍一组很普通的照片。等红灯时挨在一起的鞋尖，分着吃的冰淇淋，还有被风吹乱的头发。','以后翻到，就能想起那天我们走得有多慢。'],
  ['给今天的你，','如果今天有点累，来这儿可以什么都不写。','把这封信当成一张小纸条吧。我在上面画了一只打瞌睡的小猫，旁边留了个位置，给你。'],
  ['亲爱的，','想陪你看一期综艺。你笑得顾不上看字幕，我就把进度条往回拖一点。','其实我也得再看一遍，刚才光顾着看你笑了。'],
  ['给最爱的你，','如果有一天我们白了头，我想坐在你身边，一起翻这座小岛。','翻到最早的那张照片，你要是问我还记不记得，我就先亲亲你，再慢慢想。'],
  ['嘿，小侦探，','今天有一桩很容易破的案子。看见一朵好看的云想发给你，听见一首好听的歌也想发给你。','线索这么多，应该猜到了吧。我又在想你了。'],
  ['亲爱的，','有一件事我想提前和你约好。下次遇见一只朝我们跑过来的小狗，你蹲下来摸它，我来拍照。','这回你也要在画面里。'],
  ['给认真生活的你，','我喜欢你把一张照片调亮一点，又觉得原来的光更好，最后把两个版本都留下来。','看你慢慢挑，我也跟着发现了好多从前没留意的颜色。'],
  ['亲爱的，','今天想给你一张没有目的地的车票。我们挑个靠窗的位置，带上耳机，一人一边。','要是你睡着了，我就坐直一点，让你靠得舒服些。'],
  ['给我的搭档，','我想和你组个两个人的小队。你负责发现好吃的小店、好看的花和藏在角落里的猫。','我负责记路。下次你说还想去，我们就能找得到。'],
  ['给爱听故事的你，','我也想给你讲个很长的故事。第一章叫《我们》，后面的情节，我们边过边写。','今天这一页，留给你。写一个开心的标点也好，贴一张照片也好。']
].map(parts=>parts.join('\n\n'))

export function createWelcome(){
  let storage,raw
  for(const name of ['localStorage','sessionStorage']){
    try{
      const candidate=window[name]
      raw=candidate.getItem(welcomeKey)
      candidate.setItem(welcomeKey,raw||'{}')
      storage=candidate
      break
    }catch{/* Restricted webviews can still open the island. */}
  }
  let saved
  try{saved=JSON.parse(raw)}catch{}
  const valid=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
  const state={visited:saved?.visited===true,first:valid(saved?.first,notes.length)?saved.first:null}
  const pools={title:titles,line:lines,scene:scenes,note:notes}
  for(const [key,pool] of Object.entries(pools)){
    const ids=saved?.[key]
    state[key]=Array.isArray(ids)&&ids.length<=pool.length&&ids.every(i=>valid(i,pool.length))?[...new Set(ids)]:[]
  }
  function save(){
    try{storage?.setItem(welcomeKey,JSON.stringify(state))}catch{}
  }
  function draw(key){
    const pool=pools[key],used=state[key]
    let options=pool.map((_,i)=>i).filter(i=>!used.includes(i))
    if(!options.length){
      const last=used.pop()
      used.length=0
      options=pool.map((_,i)=>i).filter(i=>i!==last)
    }
    const id=options[Math.floor(Math.random()*options.length)]
    used.push(id)
    return id
  }
  function arrive(){
    state.visited=true
    save()
  }
  function newLetter(current){
    let id=draw('note')
    // A deliberate reread can show a letter that is still in the current shuffle.
    if(notes[id]===current)id=draw('note')
    state.first??=id
    arrive()
    return notes[id]
  }
  function home(){
    const result={title:titles[draw('title')],line:lines[draw('line')],scene:scenes[draw('scene')]}
    save()
    return result
  }
  return {
    visited:state.visited,home,arrive,newLetter,
    first:()=>notes[state.first],
    restart(){state.visited=false;state.first=null;save()}
  }
}
