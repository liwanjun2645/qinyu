import {afterEach,expect,test,vi} from 'vitest'
import {mount} from '@vue/test-utils'
import {h,ref,nextTick} from 'vue'
import {useMotion} from '../src/motion.js'

let wrapper
const original=Element.prototype.animate
afterEach(()=>{
  wrapper?.unmount()
  if(original)Element.prototype.animate=original
  else delete Element.prototype.animate
  vi.unstubAllGlobals()
})
function setup(reduce=false){
  vi.stubGlobal('matchMedia',q=>({matches:q.includes('max-width')||reduce}))
  vi.stubGlobal('CSS',{supports:()=>true})
  const cancel=vi.fn()
  const animate=Element.prototype.animate=vi.fn(()=>({cancel,currentTime:79}))
  const tab=ref(0),busy=ref(false),modal=ref('entry'),close=vi.fn()
  let motion
  wrapper=mount({setup(){
    motion=useMotion({tab,detail:ref(false),busy,modal,close})
    return ()=>h('main',{ref:motion.content},h('button','保存'))
  }},{attachTo:document.body})
  const el=wrapper.get('button').element
  const pointer=(name,x=5)=>el.dispatchEvent(Object.assign(new Event(name,{bubbles:true}),{button:0,isPrimary:true,clientX:x,clientY:5,pointerId:1}))
  return {tab,busy,modal,close,animate,cancel,motion,pointer}
}
test('滑动会取消按压回弹，快速点按能恢复原始尺寸',()=>{
  const {pointer,animate,cancel}=setup()
  pointer('pointerdown')
  pointer('pointermove',30)
  pointer('pointerup')
  expect(cancel).toHaveBeenCalled()
  expect(animate.mock.calls.at(-1)[0]).toHaveLength(2)
  pointer('pointerdown')
  pointer('pointerup')
  const frames=animate.mock.calls.at(-1)[0]
  expect(frames[0].scale).toBeLessThan(1)
  expect(frames.at(-1).scale).toBe(1)
})
test('开启减少动态效果时跳过弹跳和页面滑动',async()=>{
  const {pointer,animate,tab}=setup(true)
  pointer('pointerdown')
  pointer('pointerup')
  tab.value=2
  await nextTick()
  expect(animate).not.toHaveBeenCalled()
})
test('短距离下拉、手势中断、正在保存时不关闭面板，正常下拉交给已有的草稿确认流程',()=>{
  const {close,busy,motion}=setup()
  const sheet=wrapper.element
  const e={isPrimary:true,button:0,pointerId:1,clientY:40,timeStamp:40,target:sheet,currentTarget:{closest:()=>sheet,setPointerCapture:vi.fn()}}
  Object.defineProperty(sheet,'clientHeight',{value:560})
  function drag(dy,cancel=false){
    motion.beginDrag(e)
    motion.dragSheet({...e,clientY:e.clientY+dy})
    motion.finishDrag({...e,timeStamp:510},cancel)
  }
  drag(25);drag(230,true)
  busy.value=true
  drag(240)
  expect(close).not.toHaveBeenCalled()
  busy.value=false
  drag(180)
  expect(close).toHaveBeenCalledOnce()
  expect(sheet.style.transform).toBe('')
})
