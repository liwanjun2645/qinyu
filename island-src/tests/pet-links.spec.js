import {mount,flushPromises} from '@vue/test-utils'
import {expect,test,vi} from 'vitest'
import App from '../src/App.vue'
import {blank} from '../src/model'

test('已登录用户通过分享链接进入时，恢复身份后仍停在品种详情且显示本人收藏',async()=>{
  const data={slot:1,people:[{slot:1},{slot:2}],letters:[],version:1,
    items:[{...blank('prefs'),id:'prefs1',likes:[39],samples:false}]}
  let finish
  const delayed=new Promise(resolve=>{finish=resolve})
  history.replaceState({},'','/?pet=39')
  vi.stubGlobal('isSecureContext',true)
  vi.stubGlobal('scrollTo',vi.fn())
  vi.stubGlobal('fetch',vi.fn(url=>url==='/wall/space/status'?delayed:Promise.reject(Error('Unexpected URL'))))
  let app
  try{
    app=mount(App)
    await vi.dynamicImportSettled()
    await flushPromises()
    expect(app.get('.z-paper h2').text()).toContain('阿拉斯加')
    expect(app.get('.z-action').attributes('disabled')).toBeDefined()
    finish(Response.json(data))
    await flushPromises()
    expect(app.get('.z-paper h2').text()).toContain('阿拉斯加')
    expect(app.get('.z-action').attributes('aria-pressed')).toBe('true')
    expect(app.get('.z-action').attributes('disabled')).toBeUndefined()
  }finally{
    app?.unmount()
    history.replaceState({},'','/')
    vi.unstubAllGlobals()
  }
})
