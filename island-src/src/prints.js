// The editor and high-resolution export use the same paper coordinates.
export const formats = {'3:4':1333,'1:1':1000,'9:16':1778}
export const finishes = [
  {id:'post',name:'海风来信',paper:'#fffdf4',ink:'#25486b',accent:'#4385bb'},
  {id:'instant',name:'奶油拍立得',paper:'#fff5e6',ink:'#613f37',accent:'#ba624f'},
  {id:'film',name:'午夜胶片',paper:'#202533',ink:'#fff6e1',accent:'#ffb37d'},
  {id:'love',name:'恋爱纪念',paper:'#ffefee',ink:'#663439',accent:'#a04954'},
  {id:'daily',name:'日常碎片',paper:'#f2f6e8',ink:'#263f37',accent:'#4c705e'}
]
export const layouts = ['均分','主图','竖列','横排']
export const captions = ['把这一刻，寄给未来的我们','今天的光，刚刚好','和你一起，慢慢收集四季','小小的事，也值得记很久','把喜欢的日子装进口袋']
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))

// Give every occupied row all its width, including partially filled grids.
export function split(area,n,mode,gap){
  if(!n)return []
  if(n===1)return [area]
  const {x,y,w,h}=area
  if(mode==='主图'){
    const first=(h-gap)*(n===2 ? .64 : n<5 ? .57 : .44)
    return [{x,y,w,h:first},...split({x,y:y+first+gap,w,h:h-first-gap},n-1,'均分',gap)]
  }
  const count=mode==='竖列'?1:mode==='横排'?n:Math.min(n,Math.round(Math.sqrt(n*h/w)))
  const rowH=(h-(count-1)*gap)/count
  const cells=[]
  for(let k=0;k<count;k++){
    const cols=Math.floor(n/count)+(k<n%count?1:0)
    const width=(w-(cols-1)*gap)/cols
    for(let col=0;col<cols;col++)cells.push({x:x+col*(width+gap),y:y+k*(rowH+gap),w:width,h:rowH})
  }
  return cells
}
export function geometry(count,options){
  const {format,mode,layout,gap,theme}=options
  const height=formats[format],card=mode==='card'
  const edge=gap-16
  const pad=card?(theme==='post'?57:47)+edge:gap
  const top=card?({post:120,love:135,daily:130}[theme]||66)+edge:pad
  const bottom=card?(theme==='post'?222:200)+Math.max(edge,-6):pad
  const area={x:pad,y:top,w:1000-2*pad,h:height-top-bottom}
  return {height,area,cells:split(area,count,layout,gap)}
}
export function coverSize(cell,image,zoom){
  const scale=Math.max(cell.w/image.width,cell.h/image.height)*zoom
  return {width:image.width*scale,height:image.height*scale}
}
function roundRect(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2)
  ctx.beginPath()
  ctx.moveTo(x+r,y)
  ctx.arcTo(x+w,y,x+w,y+h,r)
  ctx.arcTo(x+w,y+h,x,y+h,r)
  ctx.arcTo(x,y+h,x,y,r)
  ctx.arcTo(x,y,x+w,y,r)
  ctx.closePath()
}
function write(ctx,text,x,y,style,color,maxWidth){
  ctx.fillStyle=color
  ctx.font=style
  ctx.fillText(text,x,y,maxWidth)
}
function paper(ctx,H,opt,theme){
  ctx.fillStyle=opt.mode==='card'?theme.paper:opt.bg
  ctx.fillRect(0,0,1000,H)
  if(opt.mode!=='card')return
  if(theme.id==='post'){
    ctx.save()
    ctx.rotate(-Math.PI/4)
    for(let x=-H;x<1000;x+=98){
      ctx.fillStyle='#8bbfe6';ctx.fillRect(x,-100,26,H*2.3)
      ctx.fillStyle='#fa9487';ctx.fillRect(x+49,-100,26,H*2.3)
    }
    ctx.restore()
    ctx.fillStyle=theme.paper;ctx.fillRect(17,17,966,H-34)
    write(ctx,'Her Little Island',55,87,'600 48px Letter, cursive',theme.ink,400)
    ctx.strokeStyle='#85aacc';ctx.lineWidth=2.6
    for(let y=51;y<87;y+=12){
      ctx.beginPath();ctx.moveTo(768,y)
      for(let x=768;x<914;x+=48)ctx.bezierCurveTo(x+24,y-11,x+24,y+11,x+48,y)
      ctx.stroke()
    }
    ctx.save();ctx.translate(919,68);ctx.rotate(.15)
    ctx.fillStyle='#ff9a8d'
    ctx.beginPath();ctx.moveTo(0,22);ctx.bezierCurveTo(-70,-28,-11,-31,0,-15);ctx.bezierCurveTo(16,-37,61,-22,0,22);ctx.fill()
    ctx.restore()
  }
  if(theme.id==='love'){
    write(ctx,'Love, us',54,94,'600 76px Letter, cursive',theme.ink,376)
    write(ctx,'♥',360,86,'56px sans-serif',theme.accent,58)
    ctx.textAlign='right'
    write(ctx,opt.days>0?'在一起的第 '+opt.days+' 天':'写给最爱的你',944,86,'bold 39px sans-serif',theme.accent,500)
    ctx.textAlign='left'
  }
  if(theme.id==='daily'){
    write(ctx,'Little Moments',46,84,'bold 67px Georgia,serif',theme.ink,640)
    write(ctx,'日 常 碎 片',768,78,'500 32px sans-serif',theme.accent,178)
    ctx.fillStyle=theme.accent
    ctx.fillRect(48,105,900,3)
  }
  if(theme.id==='film'){
    ctx.fillStyle='#fff6df'
    for(let i=0;i<18;i++){
      roundRect(ctx,34+i*53,21,31,19,4);ctx.fill()
      roundRect(ctx,34+i*53,H-40,31,19,4);ctx.fill()
    }
  }
}
function details(ctx,H,opt,theme,sticker){
  if(opt.mode!=='card')return
  if(theme.id==='instant'){
    ctx.save();ctx.translate(500,64);ctx.rotate(-.07)
    ctx.fillStyle='#ffa99fbe';ctx.fillRect(-125,-27,250,54)
    ctx.fillStyle='#fff9'
    for(let i=-108;i<120;i+=27)for(let j=-13;j<20;j+=25){
      ctx.beginPath();ctx.arc(i,j,4,0,Math.PI*2);ctx.fill()
    }
    ctx.restore()
  }
  const baseline=H-(theme.id==='instant'?52:73)
  const available=opt.sticker?668:895
  const characters=Array.from(opt.caption.trim())
  const lines=characters.length>16?[characters.slice(0,16),characters.slice(16)]:[characters]
  lines.forEach((line,i)=>write(ctx,line.join(''),55,baseline-62+(i-(lines.length-1)*.5)*49,
    '500 43px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',theme.ink,available))
  const subtitle=[opt.date.replaceAll('-',' . '),opt.note.trim()].filter(Boolean).join('    /    ')
  write(ctx,subtitle,58,baseline,'500 28px "PingFang SC","Microsoft YaHei",sans-serif',theme.accent,available)
  if(opt.sticker&&sticker)ctx.drawImage(sticker,738,baseline-116,204,124)
}
export async function loadImage(url){
  const img=new Image()
  await new Promise((resolve,reject)=>{
    img.onerror=()=>reject(new Error('有张照片没能打开，请重新选取。'))
    img.onload=resolve
    img.src=url
  })
  return img
}
// Keep small working images. Decode full photos one at a time only for export.
export async function thumbnail(url){
  const img=await loadImage(url)
  if(!img.naturalWidth||!img.naturalHeight)throw new Error('这张照片无法打开。')
  const scale=Math.min(1,1024/Math.max(img.naturalWidth,img.naturalHeight))
  const c=document.createElement('canvas')
  c.width=Math.max(1,Math.round(img.naturalWidth*scale))
  c.height=Math.max(1,Math.round(img.naturalHeight*scale))
  c.getContext('2d').drawImage(img,0,0,c.width,c.height)
  return c
}
export async function renderPrint(canvas,items,opt,sticker,full=false){
  const {height:H,cells}=geometry(items.length,opt)
  const theme=finishes.find(t=>t.id===opt.theme)
  const w=full?Math.round(2048*1000/H):840,h=full?2048:Math.round(H*.84)
  if(canvas.width!==w)canvas.width=w
  if(canvas.height!==h)canvas.height=h
  const ctx=canvas.getContext('2d')
  if(!ctx)throw new Error('手机内存不足，请减少照片数量再试。')
  ctx.setTransform(w/1000,0,0,h/H,0,0)
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality=full?'high':'medium'
  paper(ctx,H,opt,theme)
  for(const [i,item] of items.entries()){
    const image=full?await loadImage(item.url):item.image
    const cell=cells[i]
    const {x,y,w:width,h:height}=cell
    const size=coverSize(cell,image,item.zoom)
    ctx.save()
    roundRect(ctx,x,y,width,height,opt.round)
    ctx.clip()
    ctx.drawImage(image,x-(size.width-width)*item.x,y-(size.height-height)*item.y,size.width,size.height)
    ctx.restore()
  }
  details(ctx,H,opt,theme,sticker)
}
export async function printFile(items,opt,sticker){
  const c=document.createElement('canvas')
  try{
    await renderPrint(c,items,opt,sticker,true)
    const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.95))
    if(!blob)throw new Error('生成图片失败，请减少照片数量再试。')
    const label=opt.mode==='card'?'回忆卡片':'照片拼图'
    return new File([blob],label+'-'+(opt.date||Date.now())+'.jpg',{type:'image/jpeg'})
  }finally{c.width=c.height=1}
}
