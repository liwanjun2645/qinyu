import {mount,flushPromises} from '@vue/test-utils'
import {test,vi,expect,afterEach} from 'vitest'
import Novels from '../src/Novels.vue'
import {loadNovels,request} from '../src/wall.js'
import {initialTaste} from '../src/fiction.js'

vi.mock('../src/wall.js',()=>({loadNovels:vi.fn(),request:vi.fn()}))
let view
const day='2026-09-23'
const books=Array.from({length:67},(_,i)=>({
  id:'f'+(1000+i),title:'作品'+i,author:'作者'+Math.floor(i/3),writer:String(200+Math.floor(i/3)),category:'宫斗宅斗',
  intro:'重生之后独自改写命运',done:i%2===0,
  ...(i<10?{rank:i+1,board:'246',fresh:false}:{})
}))
async function start(){
  loadNovels.mockResolvedValue({books,day})
  request.mockRejectedValue(Error('offline'))
  view=mount(Novels,{props:{books:[],slot:0,day,persist:vi.fn()}})
  await flushPromises()
}
const titles=()=>view.findAll('.rec-copy strong').map(x=>x.text())
async function click(selector){await view.get(selector).trigger('click');await flushPromises()}
afterEach(()=>{view.unmount();vi.clearAllMocks()})

test('速览展开书卡，连续追加到 48 本自动分批，换批和筛选不会混入上一批',async()=>{
  await start()
  expect(titles()).toHaveLength(12)
  expect(view.get('.rec-head small').text()).toBe('67 本')
  await click('.rec-head [aria-pressed]')
  expect(view.findAll('.brief')).toHaveLength(12)
  expect(view.findAll('.teaser')).toHaveLength(0)
  await click('.rec-summary')
  expect(view.findAll('.teaser')).toHaveLength(1)
  expect(view.findAll('.brief')).toHaveLength(11)
  expect(view.find('.rec-meta').exists()).toBe(true)
  const first=titles()
  for(const count of [24,36,48]){
    await click('.another')
    expect(titles()).toHaveLength(count)
    expect(titles().slice(0,12)).toEqual(first)
  }
  const seen=titles()
  await click('.another')
  expect(titles()).toHaveLength(12)
  expect(titles().every(t=>!seen.includes(t))).toBe(true)
  await click('.another')
  expect(titles()).toHaveLength(19)
  expect(new Set([...seen,...titles()]).size).toBe(67)
  await view.setProps({saved:{...initialTaste(),finished:true}})
  expect(titles()).toHaveLength(12)
  expect(view.get('.rec-head small').text()).toBe('34 本')
  expect(view.findAll('.rec-author').every(x=>x.text().includes('完结'))).toBe(true)
})
test('看作者其他作品时排除当前书，清除后恢复推荐',async()=>{
  await start()
  await click('.teaser')
  const current=titles()[0],name=view.get('.rec-author').text().split(' · ')[0]
  await click('.other-books')
  expect(titles()).not.toContain(current)
  expect(view.findAll('.rec-author').every(x=>x.text().includes(name+' · '))).toBe(true)
  expect(titles()).toHaveLength(2)
  await click('.novel-note.row button')
  expect(titles()).toHaveLength(12)
})
test('番茄离线榜单仅展示已收录名次，明确区分更多同类作品',async()=>{
  await start()
  await click('.new-rank')
  expect(titles()).toHaveLength(10)
  expect(view.text()).toContain('暂时连不上番茄')
  const top=titles()
  await click('.another')
  expect(titles()).toHaveLength(12)
  expect(titles().every(t=>!top.includes(t))).toBe(true)
  expect(view.text()).toContain('同类推荐')
  await click('.teaser')
  expect(view.get('.rec-meta').text()).toContain('作者作品页')
  expect(view.get('.rec-meta').text()).not.toContain('undefined')
  await click('.novel-note.row button')
  expect(titles()).toEqual(top)
})
