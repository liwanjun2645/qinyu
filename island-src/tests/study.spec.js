import {mount,flushPromises} from '@vue/test-utils'
import {expect,beforeEach,afterEach,vi,test} from 'vitest'
import App from '../src/App.vue'
import {duration,passages,passageAt,lineAt,studyUrl,studyLocation} from '../src/verses'
import {readFileSync} from 'node:fs'

vi.mock('../media/tengwang.mp3?inline',()=>({default:'data:audio/mpeg;base64,SUQz'}))
let app
beforeEach(()=>{
  history.replaceState(null,'','/')
  window.scrollTo=vi.fn()
  URL.createObjectURL=vi.fn(()=>'blob:poetry')
  URL.revokeObjectURL=vi.fn()
  vi.spyOn(HTMLMediaElement.prototype,'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
})
afterEach(()=>{
  app?.unmount()
  app=null
  history.replaceState(null,'','/')
  vi.restoreAllMocks()
})
async function click(selector){
  await app.get(selector).trigger('click')
  await flushPromises()
}

test('four chapters stay aligned to the non-overlapping cues in the edit',()=>{
  expect(passages.map(p=>p.lines.length)).toEqual([8,8,10,8])
  expect(readFileSync('media/tengwang.mp3').length).toBeGreaterThan(1000000)
  passages.forEach((p,i)=>{
    expect(p.meanings.length*2).toBe(p.lines.length)
    expect(passageAt(p.start)).toBe(p)
    expect(lineAt(p,p.start)).toBe(0)
    p.lines.forEach(([t],j)=>{
      expect(t).toBeGreaterThan(j?p.lines[j-1][0]:p.start)
      expect(t).toBeLessThan(passages[i+1]?.start??duration)
      expect(passageAt(t)).toBe(p)
      expect(lineAt(p,t)).toBe(j)
    })
  })
  expect(passages[1].lines.slice(2,4).map(l=>l[1]).join('')).toBe('落霞与孤鹜齐飞，秋水共长天一色。')
  expect(passages[3].lines.map(l=>l[1]).join('')).toBe('滕王高阁临江渚，佩玉鸣鸾罢歌舞。画栋朝飞南浦云，珠帘暮卷西山雨。闲云潭影日悠悠，物换星移几度秋。阁中帝子今何在？槛外长江空自流。')
})
test('open from home and switch chapters without losing the gift fragment',async()=>{
  history.replaceState({},'','/#day=2020-05-01')
  app=mount(App)
  await click('.open-button')
  await click('.paper .primary')
  expect(app.find('audio').exists()).toBe(false)
  await click('.study-link')
  expect(studyLocation()).toBe(passages[0])
  expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  await click('[aria-label="下一段"]')
  expect(studyLocation()).toBe(passages[1])
  expect(location.hash).toBe('#day=2020-05-01')
  expect(studyUrl(null)).toBe(location.origin+'/#day=2020-05-01')
  history.replaceState({},'',studyUrl(null))
  window.dispatchEvent(new PopStateEvent('popstate'))
  await flushPromises()
  expect(app.find('.study-link').exists()).toBe(true)
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:poetry')
})
test('direct opening defers seeking until metadata, then follows actual sound and permits playback by line',async()=>{
  history.replaceState({},'','/?study=poem')
  app=mount(App)
  await flushPromises()
  const audio=app.get('audio')
  expect(app.get('.painting h2').text()).toContain('滕王阁诗')
  Object.defineProperty(audio.element,'readyState',{value:4})
  await audio.trigger('loadedmetadata')
  expect(audio.element.currentTime).toBe(passages[3].start)
  await click('.verse:nth-child(8)')
  expect(audio.element.currentTime).toBe(passages[3].lines[7][0])
  expect(audio.element.play).toHaveBeenCalledOnce()
  await click('.meaning-btn')
  expect(app.get('.gloss').text()).toContain('只有长江')
  audio.element.currentTime=33.9
  await audio.trigger('timeupdate')
  expect(app.get('.verse[aria-current=true]').text()).toBe('秋水共长天一色。')
  await click('.speed')
  expect(audio.element.playbackRate).toBe(1.25)
  await click('[aria-label="顺序播放"]')
  await audio.trigger('playing')
  audio.element.currentTime=51
  await audio.trigger('timeupdate')
  expect(audio.element.currentTime).toBe(passages[1].start)
  await click('[aria-label="返回晴屿"]')
  expect(location.search).toBe('')
  expect(audio.element.pause).toHaveBeenCalled()
})
test('if the soundtrack is unavailable the text and translations remain usable',async()=>{
  history.replaceState({},'','/?study=1')
  app=mount(App)
  await flushPromises()
  await app.get('audio').trigger('error')
  expect(app.text()).toContain('原声加载失败')
  await click('.passages button:last-child')
  await click('.meaning-btn')
  expect(app.get('.gloss').text()).toContain('滕王')
  expect(app.findAll('.verse')).toHaveLength(8)
})
