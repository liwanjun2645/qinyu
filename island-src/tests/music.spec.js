// @vitest-environment node
import {beforeEach,afterEach,expect,test,vi} from 'vitest'
import worker from '../cloud/wall.js'

const origin='https://island.test'
const headers={Origin:origin,'X-Qingyu':'wall',Cookie:'example=local',Authorization:'local'}
const send=(path,extra={})=>worker.fetch(new Request(origin+'/wall/music/'+path,{headers,...extra}),{})
const find=body=>send('find',{method:'POST',body})
const net={id:123,fee:0,name:'海风',artists:[{name:'歌手'}],duration:100300}
const aud={id:'xyZ9',is_streamable:true,title:'Piano',user:{name:'Sky'},duration:160}
const redirect=url=>new Response(null,{status:302,headers:{Location:url}})
beforeEach(()=>vi.stubGlobal('fetch',vi.fn()))
afterEach(()=>vi.unstubAllGlobals())

test('搜索只返回公开可播放曲目，去重并过滤受限歌曲和失效链接',async()=>{
  fetch.mockImplementation(async(url,init)=>{
    const u=new URL(url)
    if(u.pathname==='/api/search/get'){
      expect(u.searchParams.get('s')).toBe('海风 & Piano')
      return Response.json({result:{songs:[net,net,{...net,id:124,fee:1},{...net,id:125,fee:8}]}})
    }
    if(u.pathname==='/v1/tracks/search'){
      expect(u.searchParams.get('query')).toBe('海风 & Piano')
      return Response.json({data:[aud,{...aud,id:'abcd',is_stream_gated:true},{...aud,id:'defg',is_streamable:false}]})
    }
    expect(init.method).toBe('HEAD')
    return redirect(u.searchParams.get('id')==='123.mp3'?'http://m7.music.126.net/public.mp3':'https://music.163.com/404')
  })
  const r=await find('  海风 & Piano ')
  expect(await r.json()).toEqual({songs:[
    {id:'net-123',title:'海风',artist:'歌手',duration:100},
    {id:'aud-xyZ9',title:'Piano',artist:'Sky',duration:160}
  ],partial:false})
  expect(r.headers.get('Cache-Control')).toContain('no-store')
  expect(fetch).toHaveBeenCalledTimes(4)
  for(const [url,init] of fetch.mock.calls){
    expect(['music.163.com','api.audius.co']).toContain(new URL(url).hostname)
    expect(init.redirect).toBe('manual')
    for(const key of ['cookie','authorization','origin'])expect(new Headers(init.headers).has(key)).toBe(false)
  }
})
test('优先展示同名歌曲或歌手和曲名都匹配的结果，保留其他版本',async()=>{
  fetch.mockImplementation(async url=>{
    if(url.includes('/api/search/'))return Response.json({result:{songCount:0}})
    return Response.json({data:[
      {...aud,id:'abc1',title:'Piano 伴奏'},
      {...aud,id:'abc2',title:'Piano',user:{name:'Another'}},
      {...aud,id:'abc3',title:'Piano',user:{name:'Sky'}}
    ]})
  })
  const ids=async q=>(await (await find(q)).json()).songs.map(t=>t.id)
  expect(await ids('piano')).toEqual(['aud-abc2','aud-abc3','aud-abc1'])
  expect(await ids('Sky Ｐiano')).toEqual(['aud-abc3','aud-abc1','aud-abc2'])
})
test('曲库返回重定向时不会继续向别的网址发送请求',async()=>{
  fetch.mockImplementation(()=>redirect('https://elsewhere.test/'))
  expect((await find('piano')).status).toBe(503)
  expect(fetch).toHaveBeenCalledTimes(2)
})
test('一方离线时仍能选择另一方的歌曲，均离线时报告错误',async()=>{
  fetch.mockRejectedValueOnce(Error('offline')).mockResolvedValueOnce(Response.json({data:[aud]}))
  const data=await (await find('piano')).json()
  expect(data.partial).toBe(true)
  expect(data.songs[0].id).toBe('aud-xyZ9')
  fetch.mockRejectedValue(Error('offline'))
  expect((await find('piano')).status).toBe(503)
})
test('跨站请求、空搜索、超长搜索、非法曲目与多重范围不会访问曲库',async()=>{
  expect((await send('find',{method:'POST',body:'歌',headers:{...headers,Origin:'https://other.test'}})).status).toBe(403)
  for(const q of ['  ','a\nb','a'.repeat(73)])expect((await find(q)).status).toBe(400)
  expect((await send('net-bad')).status).toBe(404)
  expect((await send('aud-song',{headers:{...headers,Range:'bytes=0-1,4-5'}})).status).toBe(416)
  expect(fetch).not.toHaveBeenCalled()
})
test('网易云外链只接受指定音频域名，且仅返回 HTTPS 地址',async()=>{
  fetch.mockResolvedValueOnce(redirect('https://m7.music.126.net.other.test/a.mp3'))
  expect((await send('net-123')).status).toBe(404)
  fetch.mockResolvedValueOnce(redirect('http://m7.music.126.net/example.mp3'))
  const r=await send('net-123')
  expect(r.status).toBe(302)
  expect(r.headers.get('location')).toBe('https://m7.music.126.net/example.mp3')
})
test('播放时支持分段读取，过滤外部响应头和非音频内容',async()=>{
  fetch.mockResolvedValueOnce(new Response(new Uint8Array([12,13]),{status:206,headers:{
    'Content-Type':'audio/mpeg','Content-Range':'bytes 12-13/500','Set-Cookie':'bad=bad'
  }}))
  const r=await send('aud-xyZ9',{headers:{...headers,Range:'bytes=12-13'}})
  expect(fetch.mock.calls[0][1].headers).toEqual({Range:'bytes=12-13'})
  expect(r.status).toBe(206)
  expect(r.headers.get('Content-Range')).toBe('bytes 12-13/500')
  expect(r.headers.has('Set-Cookie')).toBe(false)
  expect(Array.from(new Uint8Array(await r.arrayBuffer()))).toEqual([12,13])
  fetch.mockResolvedValueOnce(new Response('<html/>',{headers:{'Content-Type':'text/html'}}))
  expect((await send('aud-xyZ9')).status).toBe(404)
})
