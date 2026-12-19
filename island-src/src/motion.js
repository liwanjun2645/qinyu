import {onBeforeUnmount,onMounted,ref,watch} from 'vue'

// One passive press handler for the entire app. Use the independent scale
// property so buttons can keep their own translation and rotation.
export function useMotion({tab,detail,close,busy,modal}){
  const scrolled=ref(false),content=ref(null)
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  // Keep the small press feedback, skip large-area compositing on
  // constrained devices and when the browser asks for data savings.
  const light=navigator.hardwareConcurrency<=2||navigator.deviceMemory<=2||!!navigator.connection?.saveData
  const canMove=()=>!reduce?.matches&&typeof Element.prototype.animate==='function'
  const handles=new WeakMap()
  let press,drag,turn
  function scroll(){scrolled.value=window.scrollY>12}
  function start(e){
    if(!e.isPrimary||e.button!==0||!canMove()||!window.CSS?.supports?.('scale','1'))return
    const el=e.target.closest('button:enabled,a[href],.photo-input label')
    if(!el||el.closest('[inert]'))return
    release(null,true)
    const amount=el.matches('.panel,.wall-prints,.open-space,.book-content,.pat,.event-row,.paragraph,.day-pups,.envelope,.wish-body,.capsule-photo') ? .982 :
        el.matches('.icon,.step,.avatar,.music,.music-toggle,.moods button,nav button,.tick-wish,.month-grid button') ? .908 : .956
    handles.get(el)?.cancel()
    const animation=el.animate([{scale:1},{scale:amount}],{duration:90,fill:'forwards',easing:'ease-out'})
    handles.set(el,animation)
    press={el,amount,animation,id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  function release(e,cancelled=false){
    if(!press||(e&&e.pointerId!==press.id))return
    const {el,amount,animation}=press
    press=null
    const t=Number(animation.currentTime)||0
    animation.cancel()
    if(!el.isConnected||!canMove())return
    // Even a very quick tap gets feedback. A scroll never rebounds.
    const depth=(1-amount)*Math.min(1,Math.max(cancelled ? 0 : .62,t/70))
    const frames=cancelled?[{scale:1-depth},{scale:1}]:
      [{scale:1-depth},{scale:1+depth*.16,offset:.56},{scale:1}]
    handles.set(el,el.animate(frames,{duration:cancelled?100:255,easing:'cubic-bezier(.2,.65,.32,1)'}))
  }
  function move(e){
    if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>9)release(e,true)
  }
  const cancel=e=>release(e,true)
  function clear(){
    release(null,true)
    if(drag)finishDrag(null,true)
  }
  function beginDrag(e){
    if(busy.value||!e.isPrimary||e.button!==0||e.target.closest('button')||!window.matchMedia?.('(max-width:760px)').matches)return
    const sheet=e.currentTarget.closest('.sheet')
    if(!sheet||!e.currentTarget.setPointerCapture)return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag={sheet,id:e.pointerId,y:e.clientY,start:e.timeStamp,dy:0,height:sheet.clientHeight}
  }
  function dragSheet(e){
    if(!drag||e.pointerId!==drag.id)return
    drag.dy=Math.max(0,e.clientY-drag.y)
    if(!reduce?.matches)drag.sheet.style.transform='translateY('+drag.dy+'px)'
  }
  function finishDrag(e,aborted=false){
    if(!drag||(e&&drag.id!==e.pointerId))return
    const {sheet,dy,height,start}=drag
    drag=null
    if(!aborted&&(dy>Math.min(height*.28,112)||(dy>40&&e.timeStamp-start<180)))close()
    if(!modal.value)sheet.style.setProperty('--swipe-from',dy+'px')
    sheet.style.transform=''
    if(modal.value&&canMove()&&dy)sheet.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:240,easing:'cubic-bezier(.22,.86,.22,1)'})
  }
  watch([tab,detail],([to,sub],[from])=>{
    const main=content.value
    turn?.cancel()
    if(!main||!canMove()||light)return
    const direction=to===from?(sub?1:-1):Math.sign(to-from)
    // Only the incoming view is animated. Never remount the player or briefly
    // retain the outgoing view with private records in it.
    turn=main.animate([{opacity:.5,transform:'translateX('+direction*12+'px)'},{opacity:1,transform:'none'}],
      {duration:225,easing:'cubic-bezier(.21,.75,.25,1)'})
  },{flush:'post'})
  const events={scroll,pointerdown:start,pointermove:move,pointerup:release,pointercancel:cancel,blur:clear}
  onMounted(()=>{
    scroll()
    for(const [type,fn] of Object.entries(events))window.addEventListener(type,fn,{passive:true,capture:true})
  })
  onBeforeUnmount(()=>{
    for(const [type,fn] of Object.entries(events))window.removeEventListener(type,fn,true)
    clear();turn?.cancel()
  })
  return {content,scrolled,light,beginDrag,dragSheet,finishDrag}
}
