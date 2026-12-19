import {zipSync,strToU8} from 'fflate'
import {today} from './model.js'
// Temporary guest photos stay in this tab.
const photos=new Map()
let counter=0
export function persist(row){
  const next=JSON.parse(JSON.stringify(row))
  if(!next.id)next.id='trial'+(++counter)
  next.updated=Date.now()
  if(row.photos)next.photos=row.photos.map(p=>{
    if(p.sample)return {id:p.id,sample:true,favorite:!!p.favorite}
    if(p.file&&!photos.has(p.id)){
      photos.set(p.id,{file:p.file,url:URL.createObjectURL(p.file)})
    }
    const data=photos.get(p.id)
    if(!data)throw Error('照片已失效，请重新选择。')
    return {id:p.id,url:data.url,favorite:!!p.favorite}
  })
  return next
}
export function cleanPhotos(rows){
  const retained=new Set(rows.flatMap(row=>(row.photos||[]).map(p=>p.id)))
  for(const [id,photo] of photos){
    if(retained.has(id))continue
    URL.revokeObjectURL(photo.url)
    photos.delete(id)
  }
}
let sequence=0
export async function preparePhoto(file){
  if(file.size>30*1024*1024)throw Error('单张照片请控制在 30 MB 内。')
  const img=new Image(), url=URL.createObjectURL(file)
  try{
    await new Promise((resolve,reject)=>{
      img.onload=resolve
      img.onerror=()=>reject(Error('这张照片无法解码，请换成 JPG 或 PNG。'))
      img.src=url
    })
    const scale=Math.min(1,2560/Math.max(img.naturalWidth,img.naturalHeight))
    const canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.drawImage(img,0,0,canvas.width,canvas.height)
    const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.91))
    canvas.width=canvas.height=1
    if(!jpg||jpg.size>5*1024*1024)throw Error('照片处理失败，请试试更小的照片。')
    return {id:'new'+Date.now()+'x'+(++sequence),url:URL.createObjectURL(jpg),file:jpg,favorite:false}
  }finally{URL.revokeObjectURL(url)}
}
export async function backup(rows,progress,loadPhoto){
  const items=rows.filter(r=>!r.sample)
  const files={'晴屿.json':strToU8(JSON.stringify({version:1,date:today(),items},(key,value)=>key==='url'?undefined:value,2))}
  const allImages=items.flatMap(r=>(r.photos||[]).map(p=>[r,p]))
  let n=0,size=0,part=1
  const results=[]
  function pack(){
    results.push({url:URL.createObjectURL(new Blob([zipSync(files,{level:0})],{type:'application/zip'})),name:'晴屿-'+today()+'-'+part+'.zip'})
    for(const key in files)delete files[key]
    size=0;part++
  }
  try{
    for(const [r,p] of allImages){
      progress(++n+' / '+allImages.length)
      const file=loadPhoto?await loadPhoto(r,p):photos.get(p.id)?.file
      if(!file)throw Error('这张照片已失效，请重新选择。')
      const bytes=new Uint8Array(await file.arrayBuffer())
      files['photos/'+p.id+'.jpg']=bytes
      size+=bytes.length
      if(size>=32*1024*1024&&n<allImages.length)pack()
    }
    pack()
    return results
  }catch(e){results.forEach(a=>URL.revokeObjectURL(a.url));throw e}
}
