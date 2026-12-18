import {it,expect} from 'vitest'
import {mount} from '@vue/test-utils'
import Album from '../src/Album.vue'
import {geometry,formats,finishes,layouts,coverSize} from '../src/prints'
import {examples} from '../src/model'

it('keeps all 1–9 pictures inside every paper with no overlaps even at extreme spacing',()=>{
  for(const theme of [...finishes.map(t=>t.id),'collage'])
    for(const format in formats)
      for(const layout of layouts)
        for(const gap of [0,16,45])
          for(let n=1;n<=9;n++){
            const {cells,height}=geometry(n,{format,layout,gap,theme,mode:theme==='collage'?theme:'card'})
            if(cells.length!==n)throw Error('Lost photos')
            for(const [i,c] of cells.entries()){
              if(c.x < 0||c.y < 0||c.w<=0||c.h<=0||c.x+c.w>1000.001||c.y+c.h>height+.001)throw Error('Overflow')
              for(const b of cells.slice(i+1)){
                if(c.x+c.w>b.x+.001&&b.x+b.w>c.x+.001&&c.y+c.h>b.y+.001&&b.y+b.h>c.y+.001)throw Error('Overlap')
              }
            }
          }
})
it('crops both wide and tall images without distorting the pixels',()=>{
  const box={w:100,h:150}
  for(const image of [{width:50,height:1000},{width:500,height:100},{width:1,height:1}]){
    const {width,height}=coverSize(box,image,1.5)
    expect(width).toBeGreaterThanOrEqual(150)
    expect(height).toBeGreaterThanOrEqual(225)
    expect(width/height).toBeCloseTo(image.width/image.height)
  }
})
it('preserves selection order across album months and removes deselected items',async()=>{
  const photos=examples('2026-05-04').flatMap(r=>r.photos?.map((p,i)=>({r,p,i}))||[])
  const w=mount(Album,{props:{photos}})
  await w.get('.album-tools button:last-child').trigger('click')
  await w.findAll('.album button')[2].trigger('click')
  await w.findAll('.album button')[1].trigger('click')
  await w.findAll('.album button')[2].trigger('click')
  await w.get('select').setValue('2026-04')
  await w.get('.album button').trigger('click')
  await w.get('.selection .primary').trigger('click')
  const [mode,picks]=w.emitted('make')[0]
  expect(mode).toBe('card')
  expect(picks.map(o=>o.p.id)).toEqual(['us','coffee'])
})
