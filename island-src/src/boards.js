export const tomatoCategories={1139:'古风世情',246:'宫斗宅斗',253:'古言脑洞',267:'现言脑洞',79:'年代',747:'女频悬疑',24:'快穿',23:'种田',749:'青春甜宠',748:'豪门总裁',248:'玄幻言情',539:'悬疑脑洞',750:'职场婚恋',1017:'民国言情'}
export const newCategories=[246,253,267,79,747,24,1139]
export const chartId=b=>(b.fresh?'1_':'2_')+b.board
export function mergeCharts(snapshot,live,active){
  const entries=Object.entries(live).sort(([a],[b])=>Number(b===active)-Number(a===active))
  const newer=entries.flatMap(([,list])=>list.books)
  const keep=snapshot.filter(b=>{
    const update=b.id[0]==='f'&&live[chartId(b)]
    if(!update)return true
    return update.partial&&!update.books.some(x=>x.rank===b.rank)
  })
  return [...newer,...keep]
}
