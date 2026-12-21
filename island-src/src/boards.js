const categories=[
  [246,'宫斗宅斗'],[747,'女频悬疑'],[79,'年代'],[267,'现言脑洞'],[253,'古言脑洞'],[23,'种田'],
  [24,'快穿'],[1139,'古风世情'],[749,'青春甜宠'],[750,'职场婚恋'],[748,'豪门总裁'],[1017,'民国言情'],
  [539,'悬疑脑洞'],[248,'玄幻言情'],[745,'星光璀璨'],[8,'科幻末世'],[746,'游戏体育'],[1015,'女频衍生']
]
export const tomatoCategories=Object.fromEntries(categories)
export const categoryIds=categories.map(([id])=>id)
export const chartId=b=>b.rank?(b.fresh?'1_':'2_')+b.board:''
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
