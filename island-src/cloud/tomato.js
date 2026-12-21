// Public ranking and book metadata only. No reader sessions or chapter text.
import {tomatoCategories,newCategories} from '../src/boards.js'
const root='https://fanqienovel.com'
export const rankURL=(id,fresh)=>root+'/rank/0_'+(fresh?1:2)+'_'+id
export const pageURL=id=>root+'/page/'+id
export function plain(value){
  return String(value??'').replace(/<[^>]{0,240}>/g,' ').replace(/&(?:nbsp|amp|quot|lt|gt|#39);/g,t=>({'&nbsp;':' ','&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'"}[t])).replace(/[\u200b-\u200f\ufeff]/g,'').replace(/\s+/g,' ').trim()
}
export function excerpt(value){
  const s=plain(value).replace(/(?:QQ群|读者群|书友群|加群|粉丝群)[：: ]*[\d\s]+.*/g,'').trim()
  if(s.length<=118)return s
  const part=Array.from(s).slice(0,115).join('')
  const end=Math.max(...['。','！','？'].map(mark=>part.lastIndexOf(mark)))
  return end>=65?part.slice(0,end+1)+'…':part+'…'
}
function state(html){
  const raw=html.split('window.__INITIAL_STATE__=')[1]?.split('</script>')[0]
  if(!raw)throw Error('Missing public book data')
  // Some pages use JS undefined for optional fields. Never execute remote JS.
  return JSON.parse(raw.slice(0,raw.indexOf('};')+1).replace(/:undefined(?=[,}])/g,':null'))
}
export function rankIds(html){
  return state(html).rank.book_list.filter(x=>/^\d{15,21}$/.test(x.bookId)).slice(0,10)
}
export function tomatoBook(html,row,category,fresh,day){
  const b=state(html).page
  if(!b.bookName||!b.author||!b.abstract||b.bookId!==row.bookId)return
  const tags=JSON.parse(b.categoryV2||'[]').map(t=>t.Name).filter(t=>t&&t.length<16)
  const title=plain(b.bookName),author=plain(b.author),intro=excerpt(b.abstract)
  if(!title||title.length>90||!author||author.length>60||!intro||/[\ue000-\uf8ff]/.test(title+author+intro))return
  if(!Number.isInteger(+row.currentPos)||+row.currentPos<1)return
  const count=Number(row.read_count)
  return {id:'f'+b.bookId,title,author,intro,category:tomatoCategories[category],board:String(category),
    style:tags.slice(0,9).join(' '),fresh,rank:Number(row.currentPos),day,
    done:b.creationStatus==null?undefined:Number(b.creationStatus)===0,words:Number(b.wordNumber)||undefined,
    readers:count>0?count:undefined}
}

async function publicHTML(url,signal){
  const r=await fetch(url,{redirect:'manual',signal,headers:{Accept:'text/html'},cf:{cacheTtlByStatus:{'200-299':21600,'400-599':0}}})
  if(!r.ok){await r.body?.cancel();throw Error('Source unavailable')}
  return r.text()
}
// Fixed list of public boards. No personal data or arbitrary URL can be forwarded.
export async function tomatoFeed(req,path,reply,fail,ctx){
  const match=path.match(/^tomato\/([12])_(\d{1,4})$/)
  if(!match||req.method!=='GET')return fail(404,'missing')
  const fresh=match[1]==='1',category=Number(match[2])
  if(!tomatoCategories[category]||(fresh&&!newCategories.includes(category)))return fail(404,'missing')
  const cache=globalThis.caches?.default
  const key=new Request(new URL(req.url).origin+'/wall/tomato/'+match[1]+'_'+category)
  const hit=await cache?.match(key)
  if(hit)return hit
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12500)
  try{
    const day=new Date(Date.now()+28800000).toISOString().slice(0,10)
    const ids=rankIds(await publicHTML(rankURL(category,fresh),ctrl.signal))
    const books=[]
    for(let i=0;i<ids.length&&!ctrl.signal.aborted;i+=4){
      const group=await Promise.allSettled(ids.slice(i,i+4).map(async row=>
        tomatoBook(await publicHTML(pageURL(row.bookId),ctrl.signal),row,category,fresh,day)))
      for(const result of group)if(result.value)books.push(result.value)
    }
    if(!books.length)return fail(503,'source')
    const response=reply({books,day,partial:books.length<ids.length})
    response.headers.set('Cache-Control','public, max-age=900, s-maxage='+(books.length===ids.length?21600:1800))
    if(cache&&ctx)ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}))
    return response
  }catch{return fail(503,'source')}
  finally{clearTimeout(timer)}
}
