// Only public search metadata and publisher-enabled streams. Never forward
// island cookies, user IDs, photo URLs or arbitrary client-provided URLs.
const cloud='https://music.163.com'
const audio='https://api.audius.co/v1'
const number=/^[1-9]\d{0,12}$/
const slug=/^[A-Za-z0-9]{4,16}$/
const limited=(value,n=90)=>typeof value==='string'?value.trim().slice(0,n):''
const length=n=>Number.isFinite(n)&&n>0?Math.round(n):0
const clean=(list)=>[...new Map(list.filter(t=>t.title&&t.artist).map(t=>[t.id,t])).values()]

// Preserve each catalog's order for styles, where the query often isn't in the title.
const compact=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·•\-–—]+/g,'')
function ranked(songs,query){
  const q=compact(query),words=query.split(/\s+/).map(compact).filter(Boolean)
  function score(song){
    const title=compact(song.title),artist=compact(song.artist)
    if(q===title||q===title+artist||q===artist+title)return 0
    if(q===artist)return 1
    if(words.length>1&&words.every(w=>title.includes(w)||artist.includes(w)))return 2
    return 3
  }
  return songs.map(song=>({song,rank:score(song)})).sort((a,b)=>a.rank-b.rank).map(item=>item.song)
}

async function metadata(url,signal){
  // Pages deployments with older compatibility dates only support manual/follow.
  const r=await fetch(url,{signal,redirect:'manual',headers:{Accept:'application/json, text/plain'}})
  if(!r.ok){
    await r.body?.cancel()
    throw Error('catalog')
  }
  return r.json()
}
async function audius(query,signal){
  const json=await metadata(audio+'/tracks/search?query='+encodeURIComponent(query)+'&limit=14',signal)
  if(!Array.isArray(json.data))throw Error('catalog')
  return clean(json.data.filter(t=>slug.test(t?.id)&&t.is_streamable===true&&t.is_available!==false&&!t.is_stream_gated&&
    !t.is_unlisted&&!t.is_delete&&t.access?.stream!==false).map(t=>({
      id:'aud-'+t.id,title:limited(t.title),artist:limited(t.user?.name),duration:length(t.duration)
    })))
}
async function publicSong(id,signal){
  const r=await fetch(cloud+'/song/media/outer/url?id='+id+'.mp3',{method:'HEAD',redirect:'manual',signal})
  if(![301,302,303,307,308].includes(r.status))return null
  const url=new URL(r.headers.get('Location'),cloud)
  if(!/^https?:$/.test(url.protocol)||url.port||url.username||url.password||
    !/^[a-z0-9-]+\.music\.126\.net$/.test(url.hostname)||!url.pathname.endsWith('.mp3'))return null
  url.protocol='https:'
  return url.href
}
async function netease(query,signal){
  const data=await metadata('https://music.163.com/api/search/get?s='+encodeURIComponent(query)+'&type=1&limit=20',signal)
  const list=data?.result?.songs
  if(!Array.isArray(list)){
    if(data?.result?.songCount===0)return []
    throw Error('catalog')
  }
  const songs=clean(list.filter(t=>number.test(t?.id)&&[0,8].includes(t.fee)&&!(t.status<0)).map(t=>({
    id:'net-'+t.id,title:limited(t.name),artist:limited(t.artists?.map(a=>a.name).join(' / ')),duration:length(t.duration/1000)
  }))).slice(0,12)
  // A catalog hit alone doesn't mean the publisher permits a web player.
  const ok=await Promise.allSettled(songs.map(t=>publicSong(t.id.slice(4),signal)))
  if(songs.length&&ok.every(r=>r.status==='rejected'))throw Error('catalog')
  return songs.filter((_,i)=>ok[i].status==='fulfilled'&&ok[i].value)
}

const privateHeaders={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}
async function stream(id,req,fail){
  // Audius chooses a distributed host for each track. Restrict this relay
  // to the public streaming endpoint and a single byte range for iOS seeking.
  const range=req.headers.get('Range')
  if(range&&!/^bytes=(?:\d{1,12}-\d{0,12}|-\d{1,12})$/.test(range))return fail(416,'range')
  const r=await fetch(audio+'/tracks/'+id+'/stream',{headers:range?{Range:range}:{},method:req.method,redirect:'follow'})
  const type=r.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
  if(![200,206].includes(r.status)||!['audio/mpeg','audio/mp3','audio/mp4','audio/aac','audio/ogg','audio/x-m4a'].includes(type)){
    await r.body?.cancel()
    return fail(r.status===416?416:404,'noTrack')
  }
  const headers=new Headers({...privateHeaders,'Content-Type':type,'Cross-Origin-Resource-Policy':'same-origin'})
  for(const name of ['Content-Range','Accept-Ranges','Content-Length']){
    if(r.headers.has(name))headers.set(name,r.headers.get(name))
  }
  return new Response(r.body,{status:r.status,headers})
}
export async function music(req,path,reply,fail){
  if(path==='music/find'&&req.method==='POST'){
    if(Number(req.headers.get('Content-Length'))>512)return fail(400,'query')
    const q=(await req.text()).trim()
    if(!q||q.length>72||/[\u0000-\u001f]/.test(q))return fail(400,'query')
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6500)
    try{
      const results=await Promise.allSettled([netease(q,ctrl.signal),audius(q,ctrl.signal)])
      if(results.every(r=>r.status==='rejected'))return fail(503,'catalog')
      const songs=ranked(results.flatMap(r=>r.value||[]),q)
      return reply({songs,partial:results.some(r=>r.status==='rejected')})
    }finally{clearTimeout(timer)}
  }
  const match=path.match(/^music\/(net|aud)-([A-Za-z0-9]+)$/)
  if(!match||!['GET','HEAD'].includes(req.method))return fail(404,'noTrack')
  const [,source,id]=match
  if(source==='aud'&&slug.test(id))return stream(id,req,fail)
  if(source==='net'&&number.test(id)){
    const href=await publicSong(id,req.signal)
    if(href)return new Response(null,{status:302,headers:{...privateHeaders,Location:href}})
  }
  return fail(404,'noTrack')
}
