// @vitest-environment node
import {readFileSync} from 'node:fs'
import {afterEach,expect,test,vi} from 'vitest'
import {indexBooks,recommend,initialTaste,bookURL,boardURL,boardLabel,nextBatch,votes,sources} from '../src/fiction.js'
import {mergeCharts,categoryIds,chartId} from '../src/boards.js'
import {tomatoBook,authorBookIds} from '../cloud/tomato.js'
import worker from '../cloud/wall.js'

const {books,day}=JSON.parse(readFileSync('public/novels.json','utf8'))
const list=indexBooks(books)
afterEach(()=>vi.unstubAllGlobals())

test('五站都有可追溯的作者、简介、榜单和站内书页，保留原站口碑',()=>{
  expect(list.length).toBe(books.length)
  expect([...new Set(list.map(b=>b.source))].sort()).toEqual(Object.keys(sources).sort())
  expect(list.filter(b=>b.source==='f').length).toBeGreaterThan(500)
  for(const b of list){
    expect([b.title,b.author,b.intro,b.category,boardLabel(b)].every(Boolean)).toBe(true)
    if(!b.rank){
      expect(b.source).toBe('f')
      expect(boardURL(b)).toMatch(/^https:\/\/fanqienovel\.com\/author-page\/\d+$/)
      expect(chartId(b)).toBe('')
    }
    expect(new URL(bookURL(b.id)).hostname).toBe(new URL(boardURL(b)).hostname)
    expect(b.title+b.author+b.intro).not.toMatch(/[\ue000-\uf8ff]/)
    if(b.votes)expect(votes(b)).toBeGreaterThan(0)
    if(b.source==='f')expect(b.votes).toBeUndefined()
  }
  expect(list.filter(b=>votes(b)).length).toBeGreaterThan(100)
  expect(bookURL('f4/../../etc')).toBe('')
})

test('番茄优先，换批不重复，叠加完结、避开、题材和多关键词',()=>{
  const ranked=recommend(list,{day})
  const first=nextBatch(ranked,new Set())
  expect(first.length).toBe(12)
  expect(first.filter(x=>x.b.source==='f').length).toBeGreaterThanOrEqual(2)
  const second=nextBatch(ranked,new Set(first.map(x=>x.b.key)))
  expect(new Set([...first,...second].map(x=>x.b.key)).size).toBe(24)
  const taste={...initialTaste(),finished:true,source:'f',avoid:['校园']}
  const results=recommend(list,{taste,topic:'重生'})
  expect(results.length).toBeGreaterThan(0)
  expect(results.every(({b})=>b.done&&b.source==='f'&&!b.tags.includes('校园')&&b.tags.includes('重生'))).toBe(true)
  const {title,author}=results[0].b
  expect(recommend(list,{taste,query:author+' '+title})[0].b.title).toBe(title)
})

test('连续追加到 48 本，已有书卡不移位，后续批次遍历整个候选集',()=>{
  const ranked=recommend(list,{taste:{...initialTaste(),source:'f'}})
  let shown=[]
  for(const limit of [12,24,36,48]){
    const next=nextBatch(ranked,new Set(),limit)
    expect(next.length).toBe(limit)
    expect(next.slice(0,shown.length).map(x=>x.b.id)).toEqual(shown.map(x=>x.b.id))
    shown=next
  }
  const seen=new Set()
  while(seen.size<ranked.length){
    const batch=nextBatch(ranked,seen,48)
    expect(batch.length).toBe(Math.min(48,ranked.length-seen.size))
    for(const {b} of batch){
      expect(seen.has(b.key)).toBe(false)
      seen.add(b.key)
    }
  }
  expect(nextBatch(ranked,seen)).toEqual([])
})

test('番茄双榜保留榜单原名次，同类书目严格分开并遵守筛选',()=>{
  expect(categoryIds.length).toBe(18)
  for(const id of categoryIds)for(const mode of [1,2]){
    const board=mode+'_'+id
    const top=recommend(list,{board})
    expect(top.length).toBeGreaterThan(5)
    expect(top.length).toBeLessThanOrEqual(10)
    const ranks=top.map(x=>x.b.rank)
    expect(ranks).toEqual([...ranks].sort((a,b)=>a-b))
    const options={board,related:true}
    const extra=recommend(list,options)
    expect(extra.length).toBeGreaterThan(0)
    const keys=new Set(top.map(x=>x.b.key))
    expect(extra.every(x=>x.b.source==='f'&&x.b.category===top[0].b.category&&!keys.has(x.b.key)&&!x.reason.includes('undefined'))).toBe(true)
    const filtered=recommend(list,{...options,taste:{...initialTaste(),finished:true,skip:[extra[0].b.id]}})
    expect(filtered.every(x=>x.b.done&&x.b.id!==extra[0].b.id)).toBe(true)
  }
})

test('作者其他作品要核对作者编号，不生成榜单名次',()=>{
  const bookId='1234567890123456789',writer='7457123'
  const html=data=>'window.__INITIAL_STATE__='+JSON.stringify(data)+';</script>'
  const author=html({author:{bookListRes:{book_list:[{book_id:bookId},{book_id:'1234/a'}]}}})
  expect(authorBookIds(author)).toEqual([bookId])
  const page=html({page:{bookId,bookName:'春秋',author:'作者',authorId:writer,categoryV2:'[{"Name":"古言脑洞"}]',abstract:'公开书籍简介',creationStatus:0,readCount:1234}})
  expect(tomatoBook(page,{bookId,writer:'11111'})).toBeUndefined()
  const book=tomatoBook(page,{bookId,writer})
  expect(book).toMatchObject({category:'古言脑洞',readers:1234,writer,done:true})
  expect(book.rank).toBeUndefined()
  expect(boardLabel(book)).toBe('作者作品页')
})

const fixtures=indexBooks([
  ['f101','故园','小雨','重生，深宅、复仇与嫡女的故事'],
  ['j101','故园','小雨','嫡女重生'],
  ['q101','故园','星星','悬疑刑侦'],
  ['f102','新园','小雨','重生，深宅、复仇与嫡女的故事'],
  ['f103','小巷','月亮','校园甜宠']
].map(([id,title,author,intro])=>({id,title,author,intro,rank:1,category:'小说'})))
const neutral={...initialTaste(),likes:[],source:'all'}
const fav={type:'小说',title:'故园',author:'小雨',score:5,fictionId:'f101',tags:[]}
test('区分同名不同作者，屏蔽已读和不喜欢的跨站版本，不读取示例',()=>{
  const feed=options=>recommend(fixtures,{taste:neutral,...options}).map(x=>x.b.key)
  expect(feed({}).length).toBe(4)
  expect(feed({books:[{...fav,sample:true}]})).toEqual(feed({}))
  expect(feed({books:[fav]})).not.toContain(fixtures[0].key)
  expect(feed({books:[fav]})).toContain(fixtures[2].key)
  expect(feed({taste:{...neutral,skip:['j101']}})).not.toContain(fixtures[0].key)
})
test('评分、想看、不感兴趣会改变相似作品排序，找相似排除自身',()=>{
  const top=(books=[],skip=[],similar=null)=>recommend(fixtures,{books,taste:{...neutral,skip},similar})[0].b.id
  expect(top([fav])).toBe('f102')
  expect(top([{...fav,state:'想看',score:0}])).toBe('f102')
  expect(top([{...fav,score:1}])).not.toBe('f102')
  expect(top([],['f101'])).not.toBe('f102')
  expect(top([],[],fixtures[0])).toBe('f102')
})
test('仅替换刷新成功的番茄分类和名次，保留缺失条目和另一种榜单',()=>{
  const base=recommend(list,{board:'2_246'}).map(x=>x.b)
  const first={...base[0],id:'f1234'}
  const merged=mergeCharts(list,{'2_246':{books:[first],partial:true}},'2_246')
  expect(merged).toContain(first)
  expect(merged).not.toContain(base[0])
  expect(merged).toContain(base[1])
  expect(merged.some(b=>b.source==='f'&&b.board==='246'&&b.fresh)).toBe(true)
})
test('番茄只请求允许的公开榜单和作品页，忽略任意网址，不转发私密信息',async()=>{
  const bookId='7234567890123456789'
  const body=state=>new Response('window.__INITIAL_STATE__='+JSON.stringify(state)+';</script>')
  const mock=vi.fn().mockResolvedValueOnce(body({rank:{book_list:[
    {bookId,currentPos:1,read_count:'18000'},{bookId:'https://elsewhere.test',currentPos:2}
  ]}})).mockResolvedValueOnce(body({page:{bookId,author:'甲',bookName:'测试',abstract:'一段用于测试的简介',creationStatus:0}}))
  vi.stubGlobal('fetch',mock)
  const get=id=>worker.fetch(new Request('https://island.test/wall/tomato/'+id,{headers:{Cookie:'local=private'}}),{})
  expect((await get('1_9999')).status).toBe(404)
  expect((await get('1_999')).status).toBe(404)
  const response=await get('1_246?foo=secret')
  expect(response.status).toBe(200)
  const data=await response.json()
  expect(data.books).toHaveLength(1)
  expect(data.books[0]).toMatchObject({id:'f'+bookId,readers:18000,rank:1,done:true,fresh:true})
  expect(mock.mock.calls.map(a=>a[0])).toEqual(['https://fanqienovel.com/rank/0_1_246','https://fanqienovel.com/page/'+bookId])
  expect(JSON.stringify(mock.mock.calls)).not.toContain('local=private')
  mock.mockResolvedValueOnce(new Response('unavailable',{status:403}))
  expect((await get('2_246')).status).toBe(503)
})
