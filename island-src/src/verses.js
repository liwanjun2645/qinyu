// Times in seconds in the edited soundtrack. Section boundaries include the
// musical lead-ins. Each line's cue is independent of the playback speed.
export const duration=114.90
export const passages=[
  {
    id:'autumn',name:'九月三秋',title:'滕王阁序',start:0,
    lines:[
      [0.66,'时维九月，'],[2.37,'序属三秋。'],
      [4.85,'潦水尽而寒潭清，'],[7.64,'烟光凝而暮山紫。'],
      [12.02,'俨骖騑于上路，'],[14.43,'访风景于崇阿。'],
      [18.44,'临帝子之长洲，'],[20.66,'得天人之旧馆。']
    ],
    meanings:[
      '正是农历九月，秋天的最后一个月。',
      '积水退去，寒潭清澈。薄暮的烟岚凝在山间，映出一片紫色。',
      '备好车马，登上大路，去高高的山岭间寻访秋景。',
      '来到滕王当年的江中长洲，见到了他昔日的楼阁。'
    ]
  },
  {
    id:'sunset',name:'落霞秋水',title:'滕王阁序',start:25.45,
    lines:[
      [26.03,'云销雨霁，'],[27.41,'彩彻区明。'],
      [30.28,'落霞与孤鹜齐飞，'],[33.24,'秋水共长天一色。'],
      [37.71,'渔舟唱晚，'],[39.24,'响穷彭蠡之滨；'],
      [43.73,'雁阵惊寒，'],[45.10,'声断衡阳之浦。']
    ],
    meanings:[
      '云散雨停，阳光穿透云层，天地一片澄明。',
      '晚霞与一只野鸭一同飞翔，秋日的江水与无边的天空连成一色。',
      '傍晚，渔船上响起的歌声，传遍了彭蠡湖畔。',
      '雁群惊觉寒意，鸣声一路向南，消失在衡阳的水边。'
    ]
  },
  {
    id:'resolve',name:'青云之志',title:'滕王阁序',start:50.85,
    lines:[
      [51.40,'老当益壮，'],[52.91,'宁移白首之心？'],
      [55.55,'穷且益坚，'],[56.87,'不坠青云之志。'],
      [59.70,'酌贪泉而觉爽，'],[61.82,'处涸辙以犹欢。'],
      [63.77,'北海虽赊，'],[64.95,'扶摇可接；'],
      [66.47,'东隅已逝，'],[68.59,'桑榆非晚。']
    ],
    meanings:[
      '年岁渐长，志气更要壮盛。怎能因为白了头，就改变当初的心意？',
      '处境越艰难，心志越要坚定，不让凌云的志向坠落。',
      '喝了贪泉的水，心中依然清明。身陷干涸的车辙，仍能自得其乐。',
      '北海虽然遥远，乘着旋风也能抵达。',
      '清晨的光阴已经过去，珍惜傍晚的时光也还不迟。'
    ]
  },
  {
    id:'poem',name:'滕王阁诗',title:'滕王阁诗',start:71.30,
    lines:[
      [73.04,'滕王高阁临江渚，'],[76.82,'佩玉鸣鸾罢歌舞。'],
      [81.56,'画栋朝飞南浦云，'],[86.01,'珠帘暮卷西山雨。'],
      [92.24,'闲云潭影日悠悠，'],[96.32,'物换星移几度秋。'],
      [102.70,'阁中帝子今何在？'],[105.82,'槛外长江空自流。']
    ],
    meanings:[
      '滕王的高阁俯临江中小洲。玉佩和车铃的叮当声、当年的歌舞，都已停歇。',
      '清晨，南浦的云飞过彩绘的屋梁。傍晚，卷起珠帘，望见西山的雨。',
      '白云悠闲地映在潭中，日子缓缓流过。景物变换，星辰推移，已经过了多少个秋天。',
      '昔日阁中的滕王，如今在哪里？栏杆外，只有长江依然独自流淌。'
    ]
  }
]
export const defaultPassage=passages[0]
export function passageAt(time){
  return [...passages].reverse().find(p=>time>=p.start)||defaultPassage
}
export function lineAt(p,time){
  const next=p.lines.findIndex(([at])=>at>time)
  return next===-1?p.lines.length-1:Math.max(0,next-1)
}
export function studyLocation(){
  const id=new URLSearchParams(location.search).get('study')
  return id==='1'?defaultPassage:passages.find(p=>p.id===id)
}
export function studyUrl(passage){
  const url=new URL(location.href)
  if(passage)url.searchParams.set('study',passage.id)
  else url.searchParams.delete('study')
  return url.href
}
