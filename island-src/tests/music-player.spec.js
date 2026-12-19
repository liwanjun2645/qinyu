import {mount,flushPromises} from '@vue/test-utils'
import {afterEach,beforeEach,expect,test,vi} from 'vitest'
import {useMusic,breeze} from '../src/music'
import {soundStore,request} from '../src/wall'
import SongPicker from '../src/SongPicker.vue'

vi.mock('../src/wall',()=>({soundStore:vi.fn(),request:vi.fn()}))
let wrapper,music,players
const a={id:'net-123',title:'蓝天',artist:'星星'}
const b={id:'aud-xYz9',title:'晚安',artist:'月亮'}
class Player{
  constructor(url){this.url=url;this.paused=true;this.currentTime=0;players.push(this)}
  play(){this.paused=false}
  pause(){this.paused=true;this.onpause?.()}
  load(){}
  removeAttribute(){}
}
beforeEach(()=>{
  players=[]
  vi.stubGlobal('Audio',Player)
  soundStore.mockResolvedValue([])
})
afterEach(()=>{
  wrapper?.unmount()
  vi.unstubAllGlobals()
  vi.resetAllMocks()
})
async function setup(){
  wrapper=mount({setup(){music=useMusic();return ()=>null}})
  await flushPromises()
}
test('恢复选曲不自动播放，点击才加载，支持拖动、暂停和移除',async()=>{
  soundStore.mockResolvedValueOnce([{id:'history',last:a.id,recent:[a]}])
  await setup()
  expect(music.track.value).toEqual(a)
  expect(players).toHaveLength(0)
  await music.toggle()
  const p=players[0]
  expect(p.url).toBe('/wall/music/net-123')
  expect(p.loop).toBe(true)
  p.onplaying()
  p.duration=90;p.onloadedmetadata();music.seek(35);p.ontimeupdate()
  expect(music.position.value).toBe(35)
  music.toggle()
  expect(p.paused).toBe(true)
  music.forget(a)
  expect(music.track.value).toEqual(breeze)
  expect(music.recent.value).toEqual([])
  expect(soundStore).toHaveBeenLastCalledWith('put',{id:'history',last:'breeze',recent:[]})
})
test('换歌停止旧播放器，播放失败的歌曲不会写入历史',async()=>{
  await setup()
  music.select(a)
  const stale=players[0].onplaying
  music.select(b)
  expect(players[0].paused).toBe(true)
  stale()
  players[1].onerror()
  expect(music.unavailable.value).toBe(true)
  expect(music.recent.value).toEqual([])
  music.select(a);players[2].onplaying()
  expect(music.unavailable.value).toBe(false)
  expect(music.recent.value).toEqual([a])
  expect(soundStore).toHaveBeenLastCalledWith('put',{id:'history',last:a.id,recent:[a]})
})
test('输入时只筛选本机，明确搜索才联网，旧结果不会覆盖新结果',async()=>{
  await setup()
  const host=wrapper
  let finish
  request.mockImplementationOnce(()=>new Promise(r=>{finish=r})).mockResolvedValueOnce({songs:[b]})
  wrapper=mount(SongPicker,{global:{provide:{music}}})
  try{
    const field=wrapper.get('input[type=search]')
    await field.setValue(a.title)
    expect(request).not.toHaveBeenCalled()
    await wrapper.get('form').trigger('submit')
    await field.setValue(b.title)
    expect(request.mock.calls[0][5].aborted).toBe(true)
    await wrapper.get('form').trigger('submit')
    finish({songs:[a]})
    await flushPromises()
    expect(wrapper.get('.song-result b').text()).toBe(b.title)
    await wrapper.get('.song-result').trigger('click')
    expect(music.track.value).toEqual(b)
    expect(wrapper.emitted('selected')).toHaveLength(1)
  }finally{host.unmount()}
})
