import {mount,flushPromises} from '@vue/test-utils'
import {expect,test,vi} from 'vitest'
import App from '../src/App.vue'
import {blank} from '../src/model'

test('已登录用户通过分享链接进入时，恢复身份后仍停在品种详情且显示本人收藏',async()=>{
  const data={slot:1,people:[{slot:1},{slot:2}],letters:[],version:1,
    items:[{...blank('prefs'),id:'prefs1',likes:[41],samples:false}]}
  let finish
  const delayed=new Promise(resolve=>{finish=resolve})
  history.replaceState({},'','/?pet=41')
  vi.stubGlobal('isSecureContext',true)
  vi.stubGlobal('scrollTo',vi.fn())
  vi.stubGlobal('fetch',vi.fn(url=>url==='/wall/space/status'?delayed:Promise.reject(Error('Unexpected URL'))))
  let app
  try{
    app=mount(App)
    await vi.dynamicImportSettled()
    await flushPromises()
    expect(app.get('.z-paper h2').text()).toContain('临清狮子猫')
    expect(app.get('.z-action').attributes('disabled')).toBeDefined()
    expect(app.get('.z-sample').text()).toBe('外形示意')
    expect(app.get('.z-rate').text()).toContain('500–1,500 元')
    await app.get('.z-rate').trigger('click')
    expect(app.get('.z-price a').text()).toContain('2023')
    expect(app.get('.z-price a').attributes('href')).toBe('https://www.chongwunet.com/cwm/sdszm/wd/101907')
    finish(Response.json(data))
    await flushPromises()
    expect(app.get('.z-paper h2').text()).toContain('临清狮子猫')
    expect(app.get('.z-action').attributes('aria-pressed')).toBe('true')
    expect(app.get('.z-action').attributes('disabled')).toBeUndefined()
  }finally{
    app?.unmount()
    history.replaceState({},'','/')
    vi.unstubAllGlobals()
  }
})
