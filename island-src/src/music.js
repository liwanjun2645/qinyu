import {onBeforeUnmount,ref} from 'vue'
export function useMusic(){
  const playing=ref(false),unavailable=ref(false)
  let audio
  function pause(){
    audio?.pause()
    playing.value=false
  }
  async function play(){
    if(!audio){
      audio=new Audio('/audio/breeze.mp3')
      audio.loop=true
      audio.volume=.55
      audio.onpause=()=>{playing.value=false}
      audio.onplaying=()=>{playing.value=true}
      audio.onerror=()=>{unavailable.value=true;pause()}
    }
    unavailable.value=false
    try{await audio.play()}catch(e){
      if(e.name!=='AbortError')unavailable.value=true
    }
  }
  const toggle=()=>playing.value?pause():play()
  onBeforeUnmount(pause)
  return {playing,unavailable,play,pause,toggle}
}
