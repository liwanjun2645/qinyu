import {mount,flushPromises} from '@vue/test-utils'
import {expect,beforeEach,afterEach,vi,test} from 'vitest'
import App from '../src/App.vue'
import Share from '../src/Share.vue'
import PlanSheet from '../src/PlanSheet.vue'
import QRCode from 'qrcode'
import {giftDay,together,examples,today,blank,eventsWithSystem} from '../src/model.js'
import {persist,cleanPhotos} from '../src/client'
import {readFileSync,readdirSync} from 'node:fs'
let w
beforeEach(()=>{
  window.scrollTo=vi.fn()
  globalThis.fetch=vi.fn(()=>{throw Error('No network in demo')})
  window.confirm=()=>true
})
afterEach(()=>{
  w?.unmount();w=null
  expect(fetch).not.toHaveBeenCalled()
  vi.restoreAllMocks()
})
async function click(sel){await w.get(sel).trigger('click');await flushPromises()}
async function enter(){
  w=mount(App)
  expect(w.get('.invite h1').text()).toBe('给最爱的你')
  await click('.open-button')
  expect(w.get('.handwritten').text()).toContain('见字如面')
  await click('.paper .primary')
  expect(w.get('.trial-chip').text()).toBe('体验版')
}
test('no account needed, local changes end on page close',async()=>{
  await enter()
  await click('.moods button')
  await w.get('textarea').setValue('测试新心情')
  await w.get('form').trigger('submit');await flushPromises()
  expect(w.text()).toContain('测试新心情')
  await click('.avatar')
  expect(w.text()).toContain('日记、普通相册和收藏在刷新后清空')
  expect(w.text()).not.toContain('登录账号')
  w.unmount();await enter()
  expect(w.text()).not.toContain('测试新心情')
  expect(localStorage.length).toBe(0)
})
test('访客能浏览愿望和胶囊入口，写入前须登录双人空间',async()=>{
  await enter()
  await click('nav button:nth-child(4)')
  await click('.plan-links .wish-link')
  await click('.wish-starters button')
  expect(w.find('.access-form').exists()).toBe(true)
  await click('.sheet-head .icon')
  await click('.back-plan')
  await click('.plan-links .capsule-link')
  await click('.create-plan')
  expect(w.find('.access-form').exists()).toBe(true)
  expect(w.find('.plan-form').exists()).toBe(false)
})
test('胶囊的一年后按公历算，遇到闰日回落至二月底',async()=>{
  for(const [day,next] of [['2027-06-19','2028-06-19'],['2028-02-29','2029-02-28']]){
    const item={kind:'capsule',couple:false,date:'',title:'',text:'',photos:[]}
    w=mount(PlanSheet,{props:{day,item,since:'2024-09-23'}})
    expect(w.get('.audience button').attributes('aria-pressed')).toBe('true')
    await w.findAll('.quick-date button').find(b=>b.text()==='一年后').trigger('click')
    expect(item.date).toBe(next)
    w.unmount();w=null
  }
})
test('album, pet gallery, interest status and calendar',async()=>{
  await enter();await click('.book .step')
  expect(w.get('.book .progress-meta').text()).toContain('13 / 20')
  await click('.pet-link')
  expect(w.findAll('.breed')).toHaveLength(12)
  await click('.breed button')
  await click('.pet-photo button')
  expect(w.get('.pet-photo span').text()).toContain('2 / 2')
  await click('.pet-sheet .soft')
  expect(w.get('.pet-sheet .soft').text()).toContain('已喜欢')
  await click('.pet-sheet .icon')
  await click('nav button:nth-child(4)')
  await click('.album button')
  await click('[aria-label="下一张"]')
  expect(w.get('.viewer span').text()).toContain('2 / 5')
  await click('[aria-label="收藏照片"]')
  await click('[aria-label="关闭照片"]')
  await click('nav button:nth-child(5)')
  expect(w.findAll('.month-grid button')).toHaveLength(42)
  expect(w.text()).toContain('1000')
})
test('selected pictures live in a blob map and can be removed without network access',()=>{
  URL.createObjectURL=vi.fn(()=>'blob:demo-test')
  URL.revokeObjectURL=vi.fn()
  const row=persist({kind:'entry',photos:[{id:'new1',file:new Blob(['my picture'])}]})
  expect(row.photos[0].url).toBe('blob:demo-test')
  row.photos[0].favorite=true
  const saved=persist(row)
  expect(saved.photos[0].favorite).toBe(true)
  cleanPhotos([saved,...examples(today())])
  expect(URL.revokeObjectURL).not.toHaveBeenCalled()
  cleanPhotos([])
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:demo-test')
})
test('day uses valid local fragment only and ignores invalid dates',()=>{
  expect(giftDay('#day=2020-03-08')).toBe('2020-03-08')
  expect(together('2020-03-09',giftDay('#day=2020-03-08'))).toBe(2)
  expect(giftDay('#day=2021-02-29')).toBe('')
  expect(giftDay('#day=2098-01-05')).toBe('')
  expect(giftDay('')).toBe('')
})
test('纪念日、初次拆信、相册和首页使用同一套设置',async()=>{
  const {since}=blank('prefs')
  expect(since).toBe('2024-09-23')
  expect(together(since,since)).toBe(1)
  expect(eventsWithSystem([],since).find(e=>e.id==='thousand').date).toBe('2027-06-19')
  await enter()
  expect(w.get('.love-day strong').text()).toBe(String(together(today(),since)))
  expect(w.get('.wall-card').element.style.display).not.toBe('none')
  await click('nav button:nth-child(2)')
  expect(w.get('.wall-card').element.style.display).toBe('none')
  await click('nav button:nth-child(4)')
  expect(w.get('.wall-card').element.style.display).not.toBe('none')
})
test('QR points to the opening letter, not the sharing page, including the day',async()=>{
  history.replaceState({},'','/?share=1#day=2020-03-08')
  const qr=vi.spyOn(QRCode,'toDataURL').mockResolvedValue('data:image/png;base64,AA')
  w=mount(Share);await flushPromises()
  const dest=location.origin+'/#day=2020-03-08'
  expect(qr.mock.calls[0][0]).toBe(dest)
  expect(w.find('a').attributes('href')).toBe(dest)
  expect(w.find('.qr').exists()).toBe(true)
})
test('release limits private album operations to the same origin and isolates cloud access from guest records',()=>{
  const html=readFileSync('index.html','utf8')
  expect(html).toContain("connect-src 'self'")
  expect(html).toContain('referrer" content="no-referrer')
  for(const f of readdirSync('src')){
    const code=readFileSync('src/'+f,'utf8')
    if(f==='wall.js'){
      expect(code).toContain("fetch('/wall/'+path")
      expect(code).toContain("credentials:'same-origin'")
      expect(code).not.toMatch(/https?:\/\/|localStorage|XMLHttpRequest/)
      continue
    }
    expect(code).not.toMatch(/\/api\/|signin-with-chatgpt|signout-with-chatgpt|fetch\(|localStorage|indexedDB|XMLHttpRequest|\.chatgpt\.site/)
  }
})

test('点探头小狗可拆信，首页小狗能打开相同天数的故事卡片',async()=>{
  w=mount(App)
  await flushPromises()
  const count=w.get('.days-line strong').text()
  expect(w.get('.mail-pups').attributes('src')).toBe('/art/delivery.svg')
  await click('.mail-pups')
  const friends=w.get('.letter-end img')
  expect(friends.attributes('alt')).toContain('小白和小金毛')
  const art=friends.attributes('src')
  expect(art).toMatch(/^(?:\/art\/friends\.svg$|data:image\/svg\+xml,)/)
  await click('.paper .primary')
  expect(w.get('.love-day strong').text()).toBe(count)
  expect(w.get('.day-pups img').attributes('src')).toBe(art)
  await click('.day-pups')
  expect(w.get('.puppy-print img').attributes('alt')).toContain('小金毛抱住')
  expect(w.get('.puppy-print img').attributes('src')).toMatch(/^(?:\/art\/valentine\.svg$|data:image\/svg\+xml,)/)
  expect(w.get('.story-hero strong').text()).toBe(count)
  await click('.story-hero button')
  expect(w.get('input[type=date]').element.value).toBeTruthy()
})
