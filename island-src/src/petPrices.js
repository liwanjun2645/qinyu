// Public reference quotes in CNY per animal, indexed by the stable collection ID.
// Bounds, source, optional publication year and scope. Do not infer dates from retrieval.
const ranges={
  0: [2000,10000,"https://www.chongwunet.com/cwm/bom/wd/143436",2023,"不含赛级报价。"], // 布偶猫
  1: [1500,5000,"https://www.xiaokeai.com/cat/232.html"], // 英国短毛猫
  2: [500,1500,"https://www.boqii.com/entry/detail/359.html"], // 暹罗猫
  3: [5000,12000,"https://www.chongwunet.com/cwm/mym"], // 缅因猫
  4: [2000,6000,"https://www.xiaokeai.com/cat/236.html"], // 波斯猫
  5: [5000,20000,"https://www.chongwunet.com/cwm/mjlmao/wd/150988",2023,"仅指家养孟加拉猫，不涉及野生豹猫。"], // 孟加拉豹猫
  6: [2000,5000,"https://www.xiaokeai.com/dog/72.html"], // 柴犬
  7: [2000,3500,"https://www.chongwunet.com/cwg/kjq/wd/1032",2020,"来源按柯基幼犬合并介绍，未细分两种威尔士柯基犬。"], // 彭布罗克威尔士柯基犬
  8: [800,3000,"https://www.boqii.com/entry/detail/332.html"], // 金毛寻回犬
  9: [1000,2000,"https://www.chongwunet.com/cwg/smyq/wd/39481",2022,"普通家养犬的参考区间。"], // 萨摩耶犬
  10: [1300,6500,"https://www.xiaokeai.com/dog/32.html"], // 博美犬
  11: [1700,10000,"https://www.xiaokeai.com/dog/114.html"], // 比格犬
  12: [1500,2000,"https://www.xiaokeai.com/cat/243.html"], // 俄罗斯蓝猫
  13: [5000,10000,"https://www.chongwunet.com/cwm/jndwmm"], // 斯芬克斯猫
  14: [4000,5000,"https://www.xiaokeai.com/cat/249.html"], // 挪威森林猫
  15: [10000,20000,"https://www.chongwunet.com/cwm/xblym"], // 西伯利亚猫
  16: [2000,6000,"https://www.xiaokeai.com/cat/230.html",null,"折耳基因与骨软骨发育不良相关，请优先考虑动物福利。"], // 苏格兰折耳猫
  17: [2000,6000,"https://www.xiaokeai.com/dog/127.html"], // 伯恩山犬
  18: [3000,5000,"https://www.chongwunet.com/cwm/dwjmm"], // 德文卷毛猫
  19: [4000,5000,"https://www.xiaokeai.com/cat/242.html"], // 美国短毛猫
  20: [1300,3500,"https://www.xiaokeai.com/dog/43.html"], // 日本秋田犬
  21: [3000,12000,"https://www.chongwunet.com/cwm/ygdmm"], // 异国短毛猫
  22: [1500,5500,"https://www.xiaokeai.com/dog/67.html"], // 边境牧羊犬
  23: [1500,5000,"https://www.chongwunet.com/cwg/lbld"], // 拉布拉多寻回犬
  24: [1300,1800,"https://www.xiaokeai.com/dog/40.html"], // 西伯利亚雪橇犬
  25: [1000,3000,"https://www.xiaokeai.com/dog/63.html"], // 比熊犬
  26: [3000,5000,"https://www.chongwunet.com/cwg/gbq/wd/30545",2022,"采用文中玩具型的报价。"], // 玩具贵宾犬
  27: [3000,8000,"https://www.chongwunet.com/cwg/fgdnq/wd/39759",2022,"幼犬报价。"], // 法国斗牛犬
  28: [1600,4000,"https://www.chongwunet.com/cwg/lcq"], // 腊肠犬
  29: [1200,3000,"https://www.chongwunet.com/cwg/dgmyq"], // 德国牧羊犬
  30: [1000,2000,"https://www.chongwunet.com/cwg/xrnq/wd/5368",2020,"采用宠物级雪纳瑞的报价，未单列迷你型。"], // 迷你雪纳瑞犬
  31: [2000,4600,"https://www.xiaokeai.com/dog/74.html"], // 约克夏梗
  32: [4000,6000,"https://www.xiaokeai.com/dog/55.html"], // 马尔济斯犬
  33: [1300,8000,"https://www.xiaokeai.com/dog/68.html"], // 吉娃娃
  34: [1500,5000,"https://www.xiaokeai.com/dog/73.html"], // 骑士查理王小猎犬
  35: [2000,12000,"https://www.xiaokeai.com/dog/184.html"], // 澳大利亚牧羊犬
  36: [1500,6800,"https://www.xiaokeai.com/dog/104.html"], // 大麦町犬
  37: [1300,2000,"https://www.xiaokeai.com/dog/84.html"], // 巴哥犬
  38: [3000,10000,"https://www.xiaokeai.com/dog/105.html"], // 西施犬
  39: [1300,3000,"https://www.xiaokeai.com/dog/52.html"], // 阿拉斯加雪橇犬
  40: [1000,3000,"https://www.chongwunet.com/cwm/lihm/zs/25313",2023,"取文中宠物市场的标价区间。普通家猫也可通过领养遇到，费用可能低得多。"], // 狸花猫
  41: [500,1500,"https://www.chongwunet.com/cwm/sdszm/wd/101907",2023,"来源按山东狮子猫报价，未单列特定眼色或毛色。"], // 临清狮子猫
  42: [1000,5000,"https://www.chongwunet.com/cwm/jzmao/zs/44272",2023,"取文中按品种出售的报价。地方家猫的领养费用可能低得多。"], // 四川简州猫
  43: [1000,3500,"https://www.chongwunet.com/cwg/bjq"], // 北京犬
  44: [1500,3500,"https://www.xiaokeai.com/dog/86.html"], // 松狮犬
  45: [1500,4500,"https://www.chongwunet.com/cwg/zgspq"], // 中国沙皮犬
  46: [4000,5000,"https://www.chongwunet.com/cwg/zggmq/wd/50022",2023,"不含赛级报价。"], // 中国冠毛犬
  47: [5000,8000,"https://www.xiaokeai.com/dog/69.html",null,"养犬前先核对所在城市的禁限养规定。"], // 藏獒
  48: [3000,10000,"https://www.chongwunet.com/cwg/lsq"], // 拉萨犬
  49: [100,500,"https://www.chongwunet.com/cwg/zhtyq/wd/32154",2022,"地区差别很大，部分幼犬也由原主人免费送养。"], // 中华田园犬
}
export function priceFor(id){
  const entry=ranges[id]
  if(!entry)return null
  const [min,max,url,year,note]=entry
  const publisher=url.includes('chongwunet.com/')?'多多宠物网':url.includes('boqii.com/')?'波奇百科':'小可爱宠物网'
  return {min,max,url,year,note,publisher}
}
export function priceLabel(p){
  if(!p.price)return '待查'
  const {min,max}=p.price
  return min.toLocaleString('zh-CN')+'–'+max.toLocaleString('zh-CN')+' 元'
}
