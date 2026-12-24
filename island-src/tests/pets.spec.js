import {expect,test} from 'vitest'
import {readFileSync} from 'node:fs'
import {priceLabel,priceFor} from '../src/petPrices'
import {breedCount} from '../src/breedCount'
import {pets,hot,quickTags,metricNames,compareRows,difficulty,filterPets,initialFilters,priceQuery,source} from '../src/pets'

test('保留收藏编号，资料、参考来源和七项属性完整',()=>{
  expect(pets.length).toBe(breedCount)
  expect(pets.filter(p=>p.cat)).toHaveLength(17)
  expect(pets.filter(p=>!p.cat)).toHaveLength(33)
  expect(pets.slice(0,12).map(p=>p.name)).toEqual('布偶猫 英国短毛猫 暹罗猫 缅因猫 波斯猫 孟加拉豹猫 柴犬 彭布罗克威尔士柯基犬 金毛寻回犬 萨摩耶犬 博美犬 比格犬'.split(' '))
  expect(hot.slice(0,8).map(p=>p.id)).toEqual([0,8,40,41,1,7,6,9])
  pets.forEach((p,i)=>{
    expect(p.id).toBe(i)
    for(const field of ['name','en','aliases','origin','size','weight','life','about','look','personality','care','food','risks'])expect(p[field].length).toBeGreaterThan(0)
    if(p.profile){
      expect(['www.xiaokeai.com','www.chongwunet.com']).toContain(new URL(source(p)).hostname)
      expect(p.profileName).toBeTruthy()
    }else expect(source(p)).toContain(p.cat?'https://cfa.org/breed/':'https://www.akc.org/dog-breeds/')
    expect(metricNames(p)[6]).toBe(p.cat?'独立程度':'吠叫程度')
    expect(new Set(p.tags).size).toBe(3)
    expect(p.scores).toHaveLength(7)
    for(const s of [...p.scores,p.difficulty])expect(Number.isInteger(s)&&s>=1&&s<=10).toBe(true)
  })
})

test('每个品种有三张 JPEG、一段 MP4 和对应的素材署名',()=>{
  const credits=readFileSync('public/pets/sources.txt','utf8').trim().split('\n').slice(3)
  const urls=new Set()
  for(const {id} of pets){
    for(const tail of ['-0.jpg','-1.jpg','-2.jpg','.mp4']){
      const name=id+tail
      const media=readFileSync('public/pets/'+name)
      if(tail==='.mp4')expect(media.toString('ascii',4,8)).toBe('ftyp')
      else expect(media.readUInt16BE(0)).toBe(0xffd8)
      const url=credits.find(s=>s.startsWith(name+' '))?.split(' ').pop()
      expect(url).toMatch(/^https:\/\/www\.pexels\.com\/(video|photo)\//)
      urls.add(url)
    }
  }
  expect(urls.size).toBe(4*breedCount)
})

const find=(q='',options={},by='热门',likes=[])=>filterPets(q,{...initialFilters(),...options},by,likes)
test('中英文与别名可联想，非连续字母也能匹配',()=>{
  for(const [q,id] of [['英短',1],['二哈',24],['gOldEn retriEVER',8],['gldn retr',8],['柯基',7],['泰迪',26],['波斯',4]]){
    expect(find(q).map(p=>p.id)).toContain(id)
  }
  expect(find('无此品种')).toEqual([])
  expect(priceQuery(pets[0])).toBe('布偶猫 幼猫 近期 价格 人民币')
  expect(priceQuery(pets[8],'杭州')).toContain('杭州 金毛寻回犬')
})

test('多选体型取并集，特征取交集，难度和掉毛区间可叠加，名称与难度按序',()=>{
  for(const t of quickTags)expect(find('',{tags:[t]}).length).toBeGreaterThan(0)
  const opts={sizes:['大型','中型'],type:'猫',level:'新手友好',min:2,max:6,tags:['适合公寓','有娃友好']}
  const filtered=find('',opts)
  expect(filtered.map(p=>p.id)).toContain(0)
  expect(filtered).toEqual(hot.filter(p=>p.cat&&p.size!=='小型'&&difficulty(p.difficulty)===opts.level&&p.apartment&&p.scores[5]>=8&&p.scores[2]>=2&&p.scores[2]<=6))
  expect(find('',{liked:true},'热门',[0,39])).toEqual([pets[0],pets[39]])
  expect(find('',{},'名称')).toEqual([...hot].sort((a,b)=>a.name.localeCompare(b.name,'zh-CN')))
  expect(find('',{},'新手友好')).toEqual([...hot].sort((a,b)=>a.difficulty-b.difficulty))
})

test('跨物种对比区分专属属性、差异和参考价',()=>{
  const rows=compareRows([pets[0],pets[8],pets[1]])
  const row=n=>rows.find(r=>r.name===n)
  expect(row('参考价')).toMatchObject({cells:['2,000–10,000 元','800–3,000 元','1,500–5,000 元'],diff:true})
  expect(row('独立程度').cells[1]).toBeNull()
  expect(row('吠叫程度').cells).toEqual([null,pets[8].scores[6],null])
  expect(row('掉毛程度').diff).toBe(true)
  expect(row('疾病条目数').cells[0]).toBe(pets[0].risks.length)
  expect(compareRows(pets.slice(0,2)).some(r=>r.name==='吠叫程度')).toBe(false)
})

test('本土猫犬分类、地域别称和外形示意声明',()=>{
  const local=find('',{tags:['本土猫犬']})
  expect(local).toHaveLength(12)
  expect(local.every(p=>p.origin.startsWith('中国'))).toBe(true)
  expect(find('本土猫').map(p=>p.id)).toEqual([40,41,42])
  expect(find('本土犬')).toEqual(local.filter(p=>!p.cat))
  for(const [q,id] of [['临清狮猫',41],['山东狮子猫',41],['中华田园猫',40],['简州猫',42],['京巴',43],['土狗',49]]){
    expect(find(q).map(p=>p.id)).toContain(id)
  }
  for(const id of [40,41,42,49]){
    expect(pets[id].illustrative).toBe(true)
    expect(pets[id].mediaNote).toBeTruthy()
  }
  expect(pets[42].lifeRef).toBeTruthy()
  expect(pets[42].weightRef).toBeTruthy()
})

test('每条人民币区间都能核对原报价，缺资料时保持待查',()=>{
  for(const p of pets){
    const {min,max,url}=p.price
    expect(Number.isInteger(min)&&Number.isInteger(max)&&min>0&&min<max).toBe(true)
    expect(new URL(url).protocol).toBe('https:')
    expect(['www.xiaokeai.com','www.chongwunet.com','www.boqii.com']).toContain(new URL(url).hostname)
    expect(priceLabel(p)).toMatch(/^[0-9,]+–[0-9,]+ 元$/)
    expect(compareRows([p]).find(r=>r.name==='参考价').cells).toEqual([priceLabel(p)])
  }
  expect(priceLabel({price:priceFor(breedCount)})).toBe('待查')
})
