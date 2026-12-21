// Build a dated, independently readable fallback from public ranking metadata.
// Run from island-src with Node 22+. Never fetch the contents of chapters.
import {readFile,writeFile} from 'node:fs/promises'
import {setTimeout as wait} from 'node:timers/promises'
import {categoryIds} from '../src/boards.js'
import {rankURL,rankIds,pageURL,tomatoBook,authorBookIds,plain,excerpt} from '../cloud/tomato.js'
const day=new Date(Date.now()+28800000).toISOString().slice(0,10)
const files=process.env.CATALOG_INPUT
const items=new Map()
const grab=(s,re)=>plain(s.match(re)?.[1])
const number=s=>Number(s.replaceAll(',',''))||undefined
const words=s=>Math.round(parseFloat(s)*(s.includes('万')?10000:1))||undefined
async function get(key,url,charset='utf8'){
  if(files)return new TextDecoder(charset).decode(await readFile(files+'/'+key))
  await wait(600)
  const response=await fetch(url,{signal:AbortSignal.timeout(16000),redirect:'error'})
  if(!response.ok)throw Error('HTTP '+response.status)
  return new TextDecoder(charset).decode(await response.arrayBuffer())
}
function add(it){
  if(!it||!it.title||!it.author||!it.intro||it.title.length>90||it.author.length>60||it.intro.length<6||items.has(it.id))return
  items.set(it.id,it)
}
function weread(html,board){
  const raw=html.split('window.__INITIAL_STATE__=')[1].split(';(function()')[0]
  const list=JSON.parse(raw).categoryStoreModule
  for(const [i,{bookInfo:b,readingCount}] of list.categoryBookList.entries()){
    const key=b.readerLink?.match(/^https:\/\/weread\.qq\.com\/web\/reader\/([a-z0-9]+)$/i)?.[1]
    if(!key||b.soldout||!b.intro)continue
    const {good,fair,poor}=b.newRatingDetail||{}
    const votes=good+fair+poor===b.newRatingCount&&b.newRatingCount>0?[good,fair,poor]:undefined
    add({id:'w'+key,title:plain(b.title),author:plain(b.author),intro:excerpt(b.intro),board,category:list.categoryInfo.title,
      style:b.category,done:b.finished===1,rank:i+1,rating:b.newRating>0?b.newRating:undefined,votes,readers:readingCount||undefined})
  }
}
function jinjiang(html,board){
  for(const row of html.split(/<tr\b/i)){
    const key=grab(row,/href="onebook\.php\?novelid=(\d+)"/)
    if(!key)continue
    const title=grab(row,/class="tooltip">([^<]+)<\/a>/),author=grab(row,/oneauthor\.php\?authorid=\d+"[^>]*>([^<]+)<\/a>/)
    const intro=excerpt(grab(row,/\srel="([\s\S]*?)"\s+class="tooltip"/))
    const [rank,category,status,count,points]=[...row.matchAll(/<td [^>]*align="(?:right|center)"[^>]*>([\s\S]*?)<\/td>/g)].map(m=>plain(m[1]))
    if(!category?.startsWith('原创-言情')||!['完结','连载'].includes(status))continue
    add({id:'j'+key,title,author,intro,board,category:category.replace('原创-言情-',''),rank:number(rank),done:status==='完结',words:words(count),points:number(points)})
  }
}
function qq(html,board){
  for(const [i,m] of [...html.matchAll(/href="\/\/book\.qq\.com\/book-detail\/(\d+)"([\s\S]*?)<p class="other"[^>]*>([\s\S]*?)<\/p>/g)].entries()){
    const title=grab(m[2],/<h4[^>]*>([^<]+)</),intro=excerpt(grab(m[2],/<p class="intro"[^>]*>([\s\S]*?)<\/p>/))
    const [author,category,status,count]=plain(m[3]).split(/\s*·\s*/)
    add({id:'q'+m[1],title,intro,author,category,rank:i+1,board,done:status==='完结',words:words(count||'')})
  }
}
function xxsy(html,board){
  for(const [i,m] of [...html.matchAll(/title="([^"]+)"\s+target="_blank"\s+href="\/book\/(\d+)"([\s\S]*?)<\/a>/g)].entries()){
    const [author,count,category,metric]=grab(m[3],/class="row1"[^>]*>([^<]+)</).split(/\s*·\s*/)
    add({id:'x'+m[2],title:plain(m[1]),author,intro:excerpt(grab(m[3],/class="row2[^>]*>([\s\S]*?)<\/p>/)),
      board,category,rank:i+1,words:words(count||''),metric,done:board==='finish'?true:undefined})
  }
}
for(const id of '2000001 2000007 2000005 2000006 2000017 2000018 2000003 2000010 2000011 100018 100008 100005 2000004 2000008 2000002'.split(' ')){
  weread(await get(id,'https://weread.qq.com/web/category/'+id),id)
}
for(const [key,id] of Object.entries({jjtotal:7,jjmonth:4,jjhalf:6})){
  jinjiang(await get(key,'https://www.jjwxc.net/topten.php?orderstr='+id,'gb18030'),String(id))
}
for(const [key,id] of Object.entries({qf:'finish/cycle-1',qs:'sell/cycle-3',qn:'new/cycle-1'})){
  qq(await get(key,'https://book.qq.com/book-rank/female-'+id),id)
}
for(const [key,id] of Object.entries({xf:'finish',xr:'reading',xc:'collections'})){
  xxsy(await get(key,'https://www.xxsy.net/rank/'+id),id)
}
for(const fresh of [false,true]){
  for(const id of categoryIds){
    const rank=rankIds(await get((fresh?'n':'f')+id,rankURL(id,fresh)))
    for(const row of rank){
      try{
        const html=await get('fq'+row.bookId,pageURL(row.bookId))
        add(tomatoBook(html,row,id,fresh,day))
      }catch(e){console.warn('Skipping',row.bookId,e.message.slice(0,40))}
    }
  }
}
// Use a second, clearly labelled source for backlist titles. They have no chart position.
const priority=b=>(b.style+' '+b.intro).match(/重生|逆袭|军婚|军旅|刑侦|警察|悬疑|女强|年代|打脸|改命|破案|军人|复仇/g)?.length||0
const ranked=[...items.values()].filter(b=>b.writer).sort((a,b)=>priority(b)-priority(a))
const writers=[...new Set(ranked.map(b=>b.writer))]
const pending=new Map()
for(const writer of writers){
  try{
    const profile=await get('au'+writer,'https://fanqienovel.com/author-page/'+writer)
    for(const bookId of authorBookIds(profile)){
      if(!items.has('f'+bookId)&&!pending.has(bookId))pending.set(bookId,writer)
    }
  }catch(e){if(!files)console.warn('Unavailable bibliography',writer)}
  if(!files&&pending.size>=620)break
}
for(const [bookId,writer] of [...pending].slice(0,files?pending.size:620)){
  try{
    const html=await get('fq'+bookId,pageURL(bookId))
    add(tomatoBook(html,{bookId,writer},null,false,day))
  }catch(e){if(!files)console.warn('Unavailable title',bookId)}
}
const books=[...items.values()]
for(const [key,min] of Object.entries({f:550,w:210,j:210,q:40,x:27})){
  const source=books.filter(b=>b.id.startsWith(key))
  console.log(key,source.length,source[0]?.title,source[0]?.author,source[0]?.category)
  if(source.length<min||source.some(b=>!b.category||(!b.writer&&(!b.rank||!b.board))))throw Error('Incomplete catalog for '+key)
}
await writeFile('public/novels.json',JSON.stringify({day,books},null,0)+'\n')
console.log('Books',books.length,'as of',day)
