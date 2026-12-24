// Stable IDs 0–11 preserve earlier collections. Append new breeds, never reorder.
// Scores use the order in petMetrics. For AKC profiles use twice AKC's 1–5 ratings,
// except friendliness = affection with family + openness to strangers.
// Cats, local populations without AKC data and care difficulty are editorial estimates. sort_weight is curated.
export const breeds=[
  {
    "id": 0,
    "cat": true,
    "name": "布偶猫",
    "en": "Ragdoll",
    "aliases": "布拉多尔 玩偶猫 rag 布偶 布娃娃",
    "slug": "ragdoll",
    "origin": "美国",
    "size": "大型",
    "weight": "4.5–9",
    "life": "12–17",
    "difficulty": 4,
    "sort_weight": 102,
    "tags": [
      "温柔",
      "跟人",
      "半长毛"
    ],
    "scores": [
      10,
      4,
      6,
      6,
      6,
      9,
      3
    ],
    "apartment": true,
    "about": "它的名字来自软绵绵的布偶。它在美国加州发展成型，成熟较慢，长到成年后仍可能保留一脸稚气。",
    "personality": "常爱在家人身边找个位置躺下。喜欢跟随不等于喜欢被抱，要让它自己选择距离。",
    "look": "蓝眼睛、半长丝质被毛，重点色、手套色和双色都很常见。",
    "care": "每周梳几次腋下和腿根。给大个子准备宽砂盆和不摇晃的跳台。",
    "food": "把一份主食分装进慢食碗，留意浓密毛发下的腰身。",
    "risks": [
      "肥厚型心肌病",
      "多囊肾病"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/ragdoll"
  },
  {
    "id": 1,
    "cat": true,
    "name": "英国短毛猫",
    "en": "British Shorthair",
    "aliases": "英短 蓝猫 英短蓝猫 蓝白 金渐层 英短银渐层 BSH",
    "slug": "british-shorthair",
    "origin": "英国",
    "size": "中型",
    "weight": "3–7.7",
    "life": "12–17",
    "difficulty": 3,
    "sort_weight": 98,
    "tags": [
      "沉稳",
      "圆脸",
      "短毛"
    ],
    "scores": [
      8,
      4,
      6,
      4,
      5,
      7,
      8
    ],
    "apartment": true,
    "about": "它源自英国的家猫，常见的蓝灰色只是众多毛色之一。渐层是一种被毛表现，单靠颜色不能判断品种。",
    "personality": "更常坐在你旁边作伴，有些并不乐意久抱。慢慢邀请它玩，比突然凑近更合适。",
    "look": "脸颊饱满，眼睛圆，短毛厚而有弹性，身体结实。",
    "care": "每周梳毛，换毛期增加次数。每天分几轮逗玩，观察活动意愿和体重。",
    "food": "从当天口粮中留出一部分做漏食球奖励，别把圆脸当成需要加餐的理由。",
    "risks": [
      "肥厚型心肌病",
      "多囊肾病"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/british-shorthair"
  },
  {
    "id": 2,
    "cat": true,
    "name": "暹罗猫",
    "en": "Siamese",
    "aliases": "暹罗 泰国猫 重点色 挖煤工 煤老板 xianluo",
    "slug": "siamese",
    "origin": "泰国",
    "size": "中型",
    "weight": "5–6.5",
    "life": "8–15",
    "difficulty": 6,
    "sort_weight": 89,
    "tags": [
      "健谈",
      "亲人",
      "短毛"
    ],
    "scores": [
      9,
      9,
      3,
      2,
      9,
      8,
      2
    ],
    "apartment": true,
    "about": "名字来自泰国旧称暹罗。它的重点色会随年龄和温度变化，幼猫的颜色通常较浅。",
    "personality": "喜欢跟人一问一答，日常需要较多互动，独处太久可能会无聊。",
    "look": "蓝色杏仁眼，耳、脸、尾和四肢颜色深。现代 CFA 标准强调修长的身体和楔形头。",
    "care": "安排攀爬和寻物游戏，定时陪玩。持续咳嗽或喘息要就诊。",
    "food": "可让它寻找藏在益智盘里的口粮，先从容易取到的格子开始。",
    "risks": [
      "进行性视网膜萎缩",
      "猫哮喘"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/siamese"
  },
  {
    "id": 3,
    "cat": true,
    "name": "缅因猫",
    "en": "Maine Coon",
    "aliases": "缅因 缅因库恩 缅因库恩猫 mainecoon",
    "slug": "maine-coon",
    "origin": "美国",
    "size": "大型",
    "weight": "4.8–8.2",
    "life": "9–15",
    "difficulty": 7,
    "sort_weight": 94,
    "tags": [
      "大骨架",
      "爱探索",
      "长毛"
    ],
    "scores": [
      9,
      7,
      8,
      8,
      8,
      9,
      5
    ],
    "apartment": false,
    "about": "美国东北部的自然品种，长得慢，部分成年公猫可超过 9 千克。",
    "personality": "不少个体会用轻轻的颤音回应主人。体格虽大，也爱追逐和探索。",
    "look": "长方形躯干、方正口鼻、蓬松长尾和宽大的耳朵很醒目。",
    "care": "大号砂盆和承重充足的跳台很重要。规律梳开腹毛和领毛，留意步态和跳跃变化。",
    "food": "按体况而非品种极限体重定量，幼猫用完整生长期配方。",
    "risks": [
      "肥厚型心肌病",
      "髋关节发育不良",
      "脊髓性肌萎缩"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/maine-coon"
  },
  {
    "id": 4,
    "cat": true,
    "name": "波斯猫",
    "en": "Persian",
    "aliases": "波斯 长毛波斯 金吉拉 波斯长毛猫",
    "slug": "persian",
    "origin": "伊朗等地，英国发展",
    "size": "中型",
    "weight": "3.2–5.4",
    "life": "10–12",
    "difficulty": 8,
    "sort_weight": 72,
    "tags": [
      "安静",
      "温和",
      "长毛"
    ],
    "scores": [
      8,
      3,
      8,
      10,
      4,
      6,
      7
    ],
    "apartment": true,
    "about": "在早期欧洲猫展中就能看到它的身影。育种形成了许多毛色，也要特别注意短鼻带来的健康负担。",
    "personality": "偏爱安静、规律的生活，喜欢在柔软的低处观察周围。",
    "look": "头圆、耳小、眼睛大，颈部有厚厚的领毛，鼻部较短。",
    "care": "每天分层梳毛并清洁眼周。避免高温，呼吸费力或张口呼吸要立即就医。",
    "food": "试试宽而浅的食碟，观察能否顺利拾取食物。饭后擦净下巴。",
    "risks": [
      "多囊肾病",
      "短头阻塞性气道综合征",
      "肥厚型心肌病"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/persian"
  },
  {
    "id": 5,
    "cat": true,
    "name": "孟加拉豹猫",
    "en": "Bengal",
    "aliases": "孟加拉猫 孟加拉豹猫 bengal cat 家养豹猫",
    "slug": "bengal",
    "origin": "美国",
    "size": "中型",
    "weight": "3.6–7.7",
    "life": "10–16",
    "difficulty": 8,
    "sort_weight": 83,
    "tags": [
      "敏捷",
      "爱攀爬",
      "短毛"
    ],
    "scores": [
      7,
      10,
      4,
      3,
      9,
      7,
      5
    ],
    "apartment": false,
    "about": "这里介绍的是家养孟加拉猫。野生豹猫属于野生动物，两者不能混为一谈。",
    "personality": "擅长追逐和解谜，部分个体对流水很感兴趣。需要足够的游戏时间。",
    "look": "肌肉线条清晰，常见玫瑰斑或大理石纹，毛短而贴身。",
    "care": "设置高低错落的攀爬路线，封好门窗。把追逐游戏安排在每天固定时段。",
    "food": "可将全价主食分几处藏好让它寻找，花纹像野猫也不需要喂生肉。",
    "risks": [
      "肥厚型心肌病",
      "丙酮酸激酶缺乏症",
      "髌骨脱位"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/bengal"
  },
  {
    "id": 6,
    "cat": false,
    "name": "柴犬",
    "en": "Shiba Inu",
    "aliases": "柴柴 小柴 豆柴 日本柴犬 shiba",
    "slug": "shiba-inu",
    "origin": "日本",
    "size": "小型",
    "weight": "7.7–10.4",
    "life": "13–16",
    "difficulty": 6,
    "sort_weight": 96,
    "tags": [
      "机敏",
      "独立",
      "双层毛"
    ],
    "scores": [
      8,
      6,
      6,
      4,
      4,
      6,
      6
    ],
    "apartment": false,
    "about": "日本古老猎犬之一，过去在山林中寻找小型猎物。豆柴是市场俗称，AKC 没有另列这一犬种。",
    "personality": "有自己的主意，可能对移动的小动物很感兴趣。以短回合和奖励练习召回。",
    "look": "三角立耳、紧凑的身体，尾巴弯曲或卷在背上。常见赤色、黑褐色与胡麻色。",
    "care": "外出用合身的胸背和牵引，居家防逃。换毛季多梳底毛。",
    "food": "用小粒口粮奖励主动回头，训练前先分出全天奖励额度。",
    "risks": [
      "髋关节发育不良",
      "髌骨脱位"
    ]
  },
  {
    "id": 7,
    "cat": false,
    "name": "彭布罗克威尔士柯基犬",
    "en": "Pembroke Welsh Corgi",
    "aliases": "柯基 柯基犬 威尔士柯基犬 小短腿 pembroke",
    "slug": "pembroke-welsh-corgi",
    "origin": "英国威尔士",
    "size": "小型",
    "weight": "公≤13.6，母≤12.7",
    "life": "12–13",
    "difficulty": 5,
    "sort_weight": 97,
    "tags": [
      "短腿",
      "聪敏",
      "牧牛犬"
    ],
    "scores": [
      9,
      8,
      8,
      4,
      8,
      6,
      8
    ],
    "apartment": false,
    "about": "来自威尔士的牧牛犬，个头低却很灵活。卡迪根威尔士柯基是另一个独立品种。",
    "personality": "喜欢参与家庭活动，也可能追着脚跟跑。用玩具引导追逐，奖励安静等候。",
    "look": "耳朵直立，胸深，腿短而有力，身体较长。不能只凭尾巴长短区分两种柯基。",
    "care": "光滑地面铺防滑垫，减少高处跳落。每天散步并练习嗅闻找物。",
    "food": "容易因零食超量而增重，按克称量主食，把奖励也计入全天热量。",
    "risks": [
      "髋关节发育不良",
      "退行性脊髓病",
      "血管性血友病"
    ]
  },
  {
    "id": 8,
    "cat": false,
    "name": "金毛寻回犬",
    "en": "Golden Retriever",
    "aliases": "金毛 金毛犬 黄金猎犬 金毛巡回犬 大暖男 golden",
    "slug": "golden-retriever",
    "origin": "英国苏格兰",
    "size": "大型",
    "weight": "24.9–34",
    "life": "10–12",
    "difficulty": 4,
    "sort_weight": 101,
    "tags": [
      "亲人",
      "爱衔取",
      "爱玩水"
    ],
    "scores": [
      10,
      6,
      8,
      4,
      10,
      10,
      2
    ],
    "apartment": false,
    "about": "它在苏格兰发展为寻回猎犬，天生喜欢把找到的东西带回来。许多金毛也活跃在辅助工作中。",
    "personality": "多数对人热情、喜欢合作。幼犬兴奋时容易扑人，要练习四脚着地再打招呼。",
    "look": "深浅不一的金色被毛，宽头、垂耳，尾巴和四肢后侧有明显饰毛。",
    "care": "每天安排散步和衔取游戏。玩水后擦干耳廓，梳开耳后和尾部的毛结。",
    "food": "幼犬选大型犬生长期全价粮，保持匀速生长，不额外补钙。",
    "risks": [
      "髋关节发育不良",
      "肘关节发育不良",
      "色素性葡萄膜炎"
    ]
  },
  {
    "id": 9,
    "cat": false,
    "name": "萨摩耶犬",
    "en": "Samoyed",
    "aliases": "萨摩 萨摩耶 微笑天使 萨摩狗",
    "slug": "samoyed",
    "origin": "西伯利亚北部",
    "size": "大型",
    "weight": "15.9–29.5",
    "life": "12–14",
    "difficulty": 7,
    "sort_weight": 95,
    "tags": [
      "爱互动",
      "双层毛",
      "爱表达"
    ],
    "scores": [
      10,
      8,
      6,
      6,
      8,
      10,
      10
    ],
    "apartment": false,
    "about": "早期与北方萨摩耶人共同生活，曾参与放牧、守护和拖曳，习惯与人合作。",
    "personality": "多半喜欢合群行动，也很乐意用叫声表达想法。独处训练要循序渐进。",
    "look": "深色眼睛、立耳和微微上扬的嘴角，厚毛常呈白色、奶油色或带饼干色。",
    "care": "分层梳到底毛，洗后吹透。炎热天气改在清晨或傍晚散步，室内保持凉爽。",
    "food": "根据季节与运动量调整主食，随时提供清水。不要靠高脂饮食来养毛。",
    "risks": [
      "髋关节发育不良",
      "眼部遗传病",
      "心脏病"
    ]
  },
  {
    "id": 10,
    "cat": false,
    "name": "博美犬",
    "en": "Pomeranian",
    "aliases": "博美 俊介 松鼠犬 波美拉尼亚犬 pom",
    "slug": "pomeranian",
    "origin": "欧洲波美拉尼亚地区",
    "size": "小型",
    "weight": "1.4–3.2",
    "life": "12–16",
    "difficulty": 5,
    "sort_weight": 79,
    "tags": [
      "机警",
      "袖珍",
      "蓬松"
    ],
    "scores": [
      8,
      6,
      4,
      6,
      6,
      6,
      8
    ],
    "apartment": true,
    "about": "源自欧洲尖嘴犬家族，保留着活泼警觉的性格。俊介是常见造型昵称。",
    "personality": "个子小却爱观察门口动静。把门铃声和回到垫子上等待联系起来，有助减少吠叫。",
    "look": "轮廓紧凑，立耳小巧，颈侧毛丰厚，尾羽覆在背上。",
    "care": "选合身胸背，避免高处跳落。分层梳毛，留意膝盖和口腔健康。",
    "food": "小嘴可试小颗粒主食，幼犬分多餐。几块人类饼干就可能让热量超标。",
    "risks": [
      "髌骨脱位",
      "气管塌陷"
    ]
  },
  {
    "id": 11,
    "cat": false,
    "name": "比格犬",
    "en": "Beagle",
    "aliases": "比格 米格鲁 米格鲁猎兔犬 比格猎犬 小猎兔犬",
    "slug": "beagle",
    "origin": "英国",
    "size": "小型",
    "weight": "小规格＜9.1，较大规格9.1–13.6",
    "life": "10–15",
    "difficulty": 6,
    "sort_weight": 77,
    "tags": [
      "爱嗅闻",
      "合群",
      "垂耳"
    ],
    "scores": [
      6,
      8,
      6,
      4,
      6,
      10,
      8
    ],
    "apartment": false,
    "about": "为成群追踪野兔而发展，嗅觉很敏锐。AKC 按肩高分为两个规格。",
    "personality": "通常友善，闻到气味时却可能完全忘记主人。它的悠长叫声也很有存在感。",
    "look": "长而柔软的垂耳、方正的口鼻和常见的白色尾尖，许多个体有三色花纹。",
    "care": "在围栏内放跑，外出牵绳。定期检查耳道，给它时间边走边闻。",
    "food": "把口粮藏在嗅闻垫里，收好垃圾桶和食物，避免偷吃。",
    "risks": [
      "甲状腺功能减退",
      "癫痫",
      "髌骨脱位"
    ]
  },
  {
    "id": 12,
    "cat": true,
    "name": "俄罗斯蓝猫",
    "en": "Russian Blue",
    "aliases": "俄蓝 俄罗斯蓝 俄国蓝猫 阿契安吉蓝猫",
    "slug": "russian-blue",
    "weightSource": "CFA",
    "origin": "俄罗斯",
    "size": "中型",
    "weight": "2.3–4.5",
    "life": "10–15",
    "difficulty": 4,
    "sort_weight": 75,
    "tags": [
      "安静",
      "慢热",
      "短毛"
    ],
    "scores": [
      6,
      6,
      4,
      3,
      7,
      5,
      8
    ],
    "apartment": true,
    "about": "传统上与俄罗斯北方港口阿尔汉格尔斯克有关。它的银蓝色双层毛像一层细绒。",
    "personality": "对熟人温柔，对陌生人常先观察一会儿。搬家时给它留一间安静的适应室。",
    "look": "修长的四肢，楔形头，大耳，成年后常有鲜绿色的眼睛。",
    "care": "每周梳理，给它固定的藏身处。没有公认突出的品种特异疾病，也需要常规体检。",
    "food": "定时定量，换粮时逐步混入新食物，观察食欲和粪便。",
    "risks": [
      "牙周病",
      "肥胖症"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/russian-blue"
  },
  {
    "id": 13,
    "cat": true,
    "name": "斯芬克斯猫",
    "en": "Sphynx",
    "aliases": "加拿大无毛猫 斯芬克司 无毛猫 斯芬克斯 sphinx",
    "slug": "sphynx",
    "origin": "加拿大",
    "size": "中型",
    "weight": "2.5–5.5",
    "life": "8–14",
    "difficulty": 9,
    "sort_weight": 62,
    "tags": [
      "亲人",
      "怕冷",
      "绒毛少"
    ],
    "scores": [
      10,
      8,
      1,
      9,
      7,
      8,
      2
    ],
    "apartment": true,
    "about": "来自自然出现的少毛突变。皮肤表面可能有桃皮般的细绒，仍会产生过敏原。",
    "personality": "喜欢靠着人取暖，常主动凑近家中的新鲜事。",
    "look": "大耳、明显的颧骨，皮肤有褶皱，体表花色也很丰富。",
    "care": "保持室温舒适，避免暴晒。按出油情况护理皮肤、耳朵与爪周，避免过度清洗。",
    "food": "怕冷时能量消耗会变化，按体重趋势调整分量，别无限供粮。",
    "risks": [
      "肥厚型心肌病",
      "皮肤感染",
      "先天性肌无力综合征"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/sphynx"
  },
  {
    "id": 14,
    "cat": true,
    "name": "挪威森林猫",
    "en": "Norwegian Forest Cat",
    "aliases": "挪森 挪威森林 森林猫 wedgie wegie",
    "slug": "norwegian-forest-cat",
    "weightSource": "CFA",
    "origin": "挪威",
    "size": "大型",
    "weight": "4.1–7.3",
    "life": "12–15",
    "difficulty": 6,
    "sort_weight": 80,
    "tags": [
      "爱攀爬",
      "沉稳",
      "长毛"
    ],
    "scores": [
      8,
      7,
      8,
      7,
      6,
      8,
      7
    ],
    "apartment": false,
    "about": "北欧自然形成的长毛品种，双层毛适应了寒冷潮湿的气候。",
    "personality": "喜欢在高处看着一家人活动，常会自己选择来互动的时机。",
    "look": "从正面看头部接近三角形，侧面鼻梁直，尾巴像一把大毛刷。",
    "care": "给猫架做墙面固定，换毛时多梳底毛，检查耳后和后腿的毛结。",
    "food": "湿主食可以带来额外水分，长期只吃鱼肉不能满足完整营养。",
    "risks": [
      "肥厚型心肌病",
      "Ⅳ型糖原贮积症"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/norwegian-forest"
  },
  {
    "id": 15,
    "cat": true,
    "name": "西伯利亚猫",
    "en": "Siberian",
    "aliases": "西伯利亚森林猫 西森 涅瓦面具猫",
    "slug": "siberian",
    "weightSource": "CFA",
    "origin": "俄罗斯",
    "size": "大型",
    "weight": "3.6–8.2",
    "life": "11–18",
    "difficulty": 6,
    "sort_weight": 73,
    "tags": [
      "健壮",
      "爱玩",
      "长毛"
    ],
    "scores": [
      9,
      8,
      8,
      7,
      7,
      8,
      5
    ],
    "apartment": false,
    "about": "俄罗斯的自然品种，成熟较慢。少数人对某只猫症状较轻，并不代表这个品种不会致敏。",
    "personality": "动作轻巧，爱跳跃，也乐意和家人玩追逐玩具的游戏。",
    "look": "头部轮廓圆润，身体厚实，被毛层次丰富，颈部和后腿的长毛明显。",
    "care": "换季重点梳通底毛，给落脚点铺防滑垫。避免在夏天闷热的阳台久留。",
    "food": "按体况分餐，冬毛蓬松时更需要用手摸肋骨来评估胖瘦。",
    "risks": [
      "肥厚型心肌病",
      "丙酮酸激酶缺乏症"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/siberian-forest"
  },
  {
    "id": 16,
    "cat": true,
    "name": "苏格兰折耳猫",
    "en": "Scottish Fold",
    "aliases": "折耳 折耳猫 苏折 苏格兰折耳",
    "slug": "scottish-fold",
    "origin": "英国苏格兰",
    "size": "中型",
    "weight": "2.5–6",
    "life": "11–15",
    "difficulty": 10,
    "sort_weight": 70,
    "tags": [
      "安静",
      "温和",
      "关节护理"
    ],
    "scores": [
      8,
      4,
      6,
      5,
      5,
      6,
      6
    ],
    "apartment": true,
    "about": "耳朵向前折的基因也会影响全身软骨和骨骼。折耳个体均有相关风险，严重程度不同，不建议为外形选育。",
    "personality": "常愿意安静作伴。突然不跳、尾巴僵硬或不愿走动可能是疼痛，不能只当它懒。",
    "look": "耳廓向前下方折叠，眼睛偏圆，有长毛与短毛类型。",
    "care": "提供低入口砂盆、坡道和软垫。请兽医定期评估疼痛和关节功能，切勿强拉尾巴。",
    "food": "保持精瘦体况可减轻关节负担。补钙无法修复遗传性软骨问题。",
    "risks": [
      "骨软骨发育不良",
      "继发性骨关节炎"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/scottish-fold"
  },
  {
    "id": 17,
    "cat": false,
    "name": "伯恩山犬",
    "en": "Bernese Mountain Dog",
    "aliases": "伯恩山 伯尔尼山犬 伯恩山地犬 bernese berner",
    "slug": "bernese-mountain-dog",
    "origin": "瑞士",
    "size": "大型",
    "weight": "31.8–52.2",
    "life": "7–10",
    "difficulty": 8,
    "sort_weight": 78,
    "tags": [
      "温和",
      "三色",
      "大骨架"
    ],
    "scores": [
      9,
      8,
      10,
      6,
      8,
      10,
      6
    ],
    "apartment": false,
    "about": "来自瑞士农场，曾帮人拉车和看护家畜，是瑞士山地犬中长毛的一员。",
    "personality": "常对家人亲近，偏爱一起散步。幼犬长得快，尽早练好松绳行走。",
    "look": "黑底带铁锈色斑纹和白色胸斑，骨量充足，被毛较长。",
    "care": "准备凉爽休息区和防滑地面。若腹部突然膨胀、反复干呕，立即急诊。",
    "food": "选适合大型犬的全价粮，分餐慢食，避免一次吞入过多食物。",
    "risks": [
      "髋关节发育不良",
      "肘关节发育不良",
      "胃扩张扭转",
      "进行性视网膜萎缩"
    ]
  },
  {
    "id": 18,
    "cat": true,
    "name": "德文卷毛猫",
    "en": "Devon Rex",
    "aliases": "德文 德文猫 德文卷毛 小精灵猫",
    "slug": "devon-rex",
    "weightSource": "CFA",
    "origin": "英国德文郡",
    "size": "小型",
    "weight": "2.7–4.1",
    "life": "9–15",
    "difficulty": 6,
    "sort_weight": 87,
    "tags": [
      "黏人",
      "爱跳",
      "卷毛"
    ],
    "scores": [
      10,
      9,
      2,
      5,
      8,
      8,
      2
    ],
    "apartment": true,
    "about": "最早在英格兰德文郡发现，它的卷毛基因与柯尼斯卷毛猫不同。",
    "personality": "对人的活动格外好奇，喜欢跳上高处靠近你。",
    "look": "低位大耳、短口鼻、突出的颧骨和柔软波浪毛让它很有辨识度。",
    "care": "毛发纤细，轻柔护理。注意保暖，定期检查皮肤和耳道分泌物。",
    "food": "把零食切成很小的块，训练时少量奖励并从一天的热量里扣除。",
    "risks": [
      "先天性肌无力综合征",
      "外耳炎"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/devon-rex"
  },
  {
    "id": 19,
    "cat": true,
    "name": "美国短毛猫",
    "en": "American Shorthair",
    "aliases": "美短 美短虎斑 美国短毛 ASH 银虎斑",
    "slug": "american-shorthair",
    "origin": "美国",
    "size": "中型",
    "weight": "2.7–6.8",
    "life": "15–20",
    "difficulty": 3,
    "sort_weight": 91,
    "tags": [
      "适应力强",
      "爱玩",
      "短毛"
    ],
    "scores": [
      8,
      6,
      5,
      3,
      6,
      8,
      7
    ],
    "apartment": true,
    "about": "从北美早期工作猫发展而来。美短有许多被毛花色，普通虎斑家猫也有很相似的纹路。",
    "personality": "经常能在陪伴家人和独自玩耍之间找到平衡，喜欢短促的捕猎游戏。",
    "look": "胸部宽，身体结实，脸颊饱满，短而密的毛常有银底黑纹。",
    "care": "定期刷牙、梳毛，用逗猫棒鼓励活动。玩完收起线绳与羽毛。",
    "food": "用定量主食做藏食游戏，活动少的成年猫要注意控制热量。",
    "risks": [
      "肥厚型心肌病",
      "牙周病"
    ],
    "ref": "https://www.petmd.com/cat/breeds/american-shorthair"
  },
  {
    "id": 20,
    "cat": false,
    "name": "日本秋田犬",
    "en": "Japanese Akitainu",
    "aliases": "秋田 秋田犬 日系秋田 八公 akita inu japanese akita",
    "slug": "japanese-akitainu",
    "origin": "日本",
    "size": "大型",
    "weight": "24.9–34",
    "life": "10–12",
    "difficulty": 9,
    "sort_weight": 67,
    "tags": [
      "独立",
      "安静",
      "立耳"
    ],
    "scores": [
      2,
      6,
      10,
      6,
      2,
      6,
      6
    ],
    "apartment": false,
    "about": "日本北部的大型犬，历史上曾用于狩猎。这里介绍日本秋田犬，与美系秋田分开看。",
    "personality": "通常对陌生人较保留，可能对其他犬有选择性，需要有经验的人管理社交距离。",
    "look": "宽额、略向前倾的立耳和卷尾。常见赤色、虎斑和白色。",
    "care": "使用牢固牵引，及早正向社会化。外出避开拥挤犬群，了解当地大型犬规定。",
    "food": "皮肤反复发痒先请兽医鉴别原因，勿频繁盲换蛋白来源。",
    "risks": [
      "皮脂腺炎",
      "葡萄膜皮肤综合征",
      "髋关节发育不良"
    ]
  },
  {
    "id": 21,
    "cat": true,
    "name": "异国短毛猫",
    "en": "Exotic Shorthair",
    "aliases": "异短 加菲 加菲猫 Exotic 异国短毛",
    "slug": "exotic",
    "origin": "美国",
    "size": "中型",
    "weight": "3–6",
    "life": "8–15",
    "difficulty": 8,
    "sort_weight": 71,
    "tags": [
      "温和",
      "圆脸",
      "短毛"
    ],
    "scores": [
      8,
      4,
      6,
      6,
      4,
      7,
      6
    ],
    "apartment": true,
    "about": "在美国由波斯猫与短毛猫的育种计划发展而来，保留了圆润的轮廓和浓密的短毛。",
    "personality": "常喜欢安静地待在身边，玩累了会自己找个舒服角落休息。",
    "look": "头圆，眼距较宽，短鼻，身体紧凑，毛绒厚而直立。",
    "care": "每天留意泪痕、眼球和鼻褶，保持皮肤干爽。睡醒时呼吸也很吃力需要就诊。",
    "food": "浅碗便于短鼻猫进食，留意是否频繁掉粮、吃饭时喘气。",
    "risks": [
      "多囊肾病",
      "短头阻塞性气道综合征"
    ],
    "ref": "https://www.purina.co.uk/find-a-pet/cat-breeds/exotic-shorthair"
  },
  {
    "id": 22,
    "cat": false,
    "name": "边境牧羊犬",
    "en": "Border Collie",
    "aliases": "边牧 边境 狗界学霸 BC",
    "slug": "border-collie",
    "origin": "英国英苏边境",
    "size": "中型",
    "weight": "13.6–24.9",
    "life": "12–15",
    "difficulty": 8,
    "sort_weight": 93,
    "tags": [
      "专注",
      "牧羊犬",
      "运动派"
    ],
    "scores": [
      9,
      10,
      6,
      6,
      10,
      6,
      8
    ],
    "apartment": false,
    "about": "在英格兰与苏格兰交界的牧羊工作中发展起来，能用目光和移动控制羊群走向。",
    "personality": "学习很快，对移动目标也格外敏感。需要脑力工作，同样需要练习放松和停下来。",
    "look": "体态匀称灵活，有粗毛型和短毛型，黑白之外还有多种花色。",
    "care": "安排嗅闻、目标训练和休息，避免持续急停跳接。不要让它追逐孩子或车辆。",
    "food": "把一部分每日主食用在训练中。休息日和高运动日按体况调整。",
    "risks": [
      "髋关节发育不良",
      "柯利犬眼异常",
      "癫痫"
    ]
  },
  {
    "id": 23,
    "cat": false,
    "name": "拉布拉多寻回犬",
    "en": "Labrador Retriever",
    "aliases": "拉布拉多 拉拉 拉布拉多犬 lab",
    "slug": "labrador-retriever",
    "origin": "加拿大纽芬兰，英国发展",
    "size": "大型",
    "weight": "24.9–36.3",
    "life": "11–13",
    "difficulty": 4,
    "sort_weight": 92,
    "tags": [
      "友好",
      "爱游泳",
      "短毛"
    ],
    "scores": [
      10,
      10,
      8,
      4,
      10,
      10,
      6
    ],
    "apartment": false,
    "about": "祖先曾协助渔民在水中工作，后来在英国发展为寻回犬。许多个体适合合作训练。",
    "personality": "对食物和玩具有热情，幼年常爱叼咬。可用合适的玩具练习交换。",
    "look": "短密的双层毛、宽头、粗壮的水獭尾，常见黑色、黄色和巧克力色。",
    "care": "幼年控制冲击运动，成年循序增加散步与游泳。下水前确认安全，上岸擦干耳朵。",
    "food": "容易吃得很快，可用慢食碗。每月称重，奖励优先用预留的主食。",
    "risks": [
      "髋关节发育不良",
      "肘关节发育不良",
      "进行性视网膜萎缩"
    ]
  },
  {
    "id": 24,
    "cat": false,
    "name": "西伯利亚雪橇犬",
    "en": "Siberian Husky",
    "aliases": "哈士奇 二哈 哈士奇犬 husky 西伯利亚哈士奇",
    "slug": "siberian-husky",
    "origin": "西伯利亚东北部",
    "size": "中型",
    "weight": "15.9–27.2",
    "life": "12–14",
    "difficulty": 8,
    "sort_weight": 85,
    "tags": [
      "耐力好",
      "爱嚎",
      "双层毛"
    ],
    "scores": [
      10,
      10,
      8,
      4,
      6,
      10,
      10
    ],
    "apartment": false,
    "about": "为长距离团队拉橇而发展，体型比阿拉斯加雪橇犬轻巧，耐力突出。",
    "personality": "多半喜欢伙伴，也有独立探索的冲动。常会用嚎叫、呜咽等声音回应人。",
    "look": "面部花纹丰富，三角立耳，眼睛可呈蓝色、棕色或异色，尾毛丰厚。",
    "care": "检查围栏底边和门锁，户外全程安全牵引。热天避开高温运动，定期梳毛。",
    "food": "以实际运动量确定份量，普通家养犬不需要照搬比赛雪橇犬的高能量食谱。",
    "risks": [
      "遗传性白内障",
      "髋关节发育不良"
    ]
  },
  {
    "id": 25,
    "cat": false,
    "name": "比熊犬",
    "en": "Bichon Frise",
    "aliases": "卷毛比熊 比熊 bichon frisé 棉花糖",
    "slug": "bichon-frise",
    "origin": "地中海地区，法国和比利时发展",
    "size": "小型",
    "weight": "5.4–8.2",
    "life": "14–15",
    "difficulty": 5,
    "sort_weight": 88,
    "tags": [
      "开朗",
      "白色卷毛",
      "亲人"
    ],
    "scores": [
      10,
      8,
      2,
      10,
      8,
      10,
      6
    ],
    "apartment": true,
    "about": "小型伴侣犬，曾在欧洲宫廷和街头表演中受到喜爱。蓬松的外形需要持续打理。",
    "personality": "通常爱和人玩，适合用短小的游戏学动作。单独留在家需要渐进适应。",
    "look": "白色柔软卷毛、黑色鼻镜和深色圆眼睛，尾巴弯向背部。",
    "care": "每天检查腋下、耳后和腿根毛结，定期修剪。掉毛少也不等于不会致敏。",
    "food": "饭后清洁嘴边毛。长期泪痕或红痒先查原因，不随意使用去泪痕补充剂。",
    "risks": [
      "髌骨脱位",
      "髋关节发育不良",
      "白内障"
    ]
  },
  {
    "id": 26,
    "cat": false,
    "name": "玩具贵宾犬",
    "en": "Toy Poodle",
    "aliases": "泰迪 泰迪犬 玩具贵宾 贵宾犬 贵宾 poodle",
    "slug": "poodle-toy",
    "origin": "德国起源，法国发展",
    "size": "小型",
    "weight": "1.8–2.7",
    "life": "10–18",
    "difficulty": 5,
    "sort_weight": 90,
    "tags": [
      "聪明",
      "卷毛",
      "爱互动"
    ],
    "scores": [
      10,
      8,
      2,
      8,
      10,
      10,
      8
    ],
    "apartment": true,
    "about": "贵宾犬有不同尺寸。这里介绍 AKC 肩高不超过约 25.4 厘米的玩具型。泰迪通常指修剪造型。",
    "personality": "爱动脑，跟人合作意愿高，适合短时训练和嗅闻游戏。",
    "look": "身体比例接近正方形，垂耳，卷曲或绳状被毛，毛色多样。",
    "care": "经常梳到毛根并定期修剪，每天练习刷牙。家中防止从沙发高处跌落。",
    "food": "小颗粒全价粮可方便咀嚼，幼犬少量多餐，训练奖励切得很小。",
    "risks": [
      "髌骨脱位",
      "进行性视网膜萎缩",
      "癫痫"
    ]
  },
  {
    "id": 27,
    "cat": false,
    "name": "法国斗牛犬",
    "en": "French Bulldog",
    "aliases": "法斗 法国斗牛 法牛 frenchie",
    "slug": "french-bulldog",
    "origin": "法国",
    "size": "小型",
    "weight": "＜12.7",
    "life": "10–12",
    "difficulty": 9,
    "sort_weight": 81,
    "tags": [
      "短鼻",
      "亲人",
      "短毛"
    ],
    "scores": [
      10,
      6,
      6,
      2,
      8,
      10,
      2
    ],
    "apartment": true,
    "about": "由小型斗牛犬在法国发展成伴侣犬。短鼻结构会增加呼吸和散热负担。",
    "personality": "爱凑热闹，乐于短时间玩耍。走几步就明显喘气需排查呼吸道问题。",
    "look": "蝙蝠状立耳，宽头，短口鼻，身体紧凑有力。",
    "care": "避免高温、高强度运动和独自下水。保持面褶干燥，呼吸困难立即急诊。",
    "food": "小份分餐，保持偏瘦体况。有吞咽困难、频繁反流请就诊。",
    "risks": [
      "短头阻塞性气道综合征",
      "角膜溃疡",
      "髌骨脱位"
    ]
  },
  {
    "id": 28,
    "cat": false,
    "name": "腊肠犬",
    "en": "Dachshund",
    "aliases": "腊肠 达克斯猎犬 香肠狗 sausage dog doxie",
    "slug": "dachshund",
    "origin": "德国",
    "size": "小型",
    "weight": "迷你≤5，标准7.3–14.5",
    "life": "12–16",
    "difficulty": 6,
    "sort_weight": 76,
    "tags": [
      "勇敢",
      "短腿",
      "爱嗅闻"
    ],
    "scores": [
      9,
      6,
      4,
      4,
      8,
      6,
      10
    ],
    "apartment": true,
    "about": "身体结构适合过去的洞穴狩猎。AKC 认可短毛、长毛和刚毛三种被毛。",
    "personality": "对气味和洞穴很好奇，警觉性高。可以让它在安全范围内找玩具。",
    "look": "身长腿短，胸部发达，耳朵下垂。标准型和迷你型的成年体重不同。",
    "care": "铺防滑垫和坡道，抱起时同时托住胸与臀。后肢突然无力需急诊。",
    "food": "用量杯或秤控制分量，保持腰线，减少脊柱额外负担。",
    "risks": [
      "椎间盘疾病",
      "髌骨脱位"
    ]
  },
  {
    "id": 29,
    "cat": false,
    "name": "德国牧羊犬",
    "en": "German Shepherd Dog",
    "aliases": "德牧 黑背 狼犬 德国狼犬 GSD",
    "slug": "german-shepherd-dog",
    "origin": "德国",
    "size": "大型",
    "weight": "22.7–40.8",
    "life": "12–14",
    "difficulty": 8,
    "sort_weight": 74,
    "tags": [
      "专注",
      "警觉",
      "工作犬"
    ],
    "scores": [
      8,
      10,
      8,
      4,
      10,
      10,
      6
    ],
    "apartment": false,
    "about": "从德国牧羊工作中发展而来，也参与搜救和警务。工作犬的稳定表现离不开筛选和专业训练。",
    "personality": "对熟悉的人合作意愿强，对陌生环境可能警觉。需要温和而一致的规则。",
    "look": "楔形头、直立耳、长而有力的躯干。常见黑褐色和狼灰色。",
    "care": "结合日常步行、嗅闻和服从游戏。关注步态，不鼓励幼犬反复跳跃或爬高。",
    "food": "大型犬生长期选对应全价粮，成年后分餐。突发腹胀干呕需立即就医。",
    "risks": [
      "髋关节发育不良",
      "肘关节发育不良",
      "退行性脊髓病",
      "胃扩张扭转"
    ]
  },
  {
    "id": 30,
    "cat": false,
    "name": "迷你雪纳瑞犬",
    "en": "Miniature Schnauzer",
    "aliases": "雪纳瑞 迷你雪纳瑞 小老头 mini schnauzer",
    "slug": "miniature-schnauzer",
    "origin": "德国",
    "size": "小型",
    "weight": "5–9.1",
    "life": "12–15",
    "difficulty": 5,
    "sort_weight": 84,
    "tags": [
      "小胡子",
      "机警",
      "刚毛"
    ],
    "scores": [
      8,
      6,
      6,
      8,
      10,
      10,
      10
    ],
    "apartment": true,
    "about": "由较大的雪纳瑞发展而来，早期是农场里能干的捕鼠犬，今天常作为家庭伙伴。",
    "personality": "思维敏捷，喜欢学习和通报门口动静，适合训练安静的替代动作。",
    "look": "眉毛和胡须明显，外毛粗硬，身形紧凑，常见椒盐色和黑银色。",
    "care": "饭后擦干胡须，经常梳腿毛，按需修剪。和兽医讨论血脂筛查。",
    "food": "避免高脂肉边和油腻剩菜，确诊胰腺问题后由兽医安排饮食。",
    "risks": [
      "高脂血症",
      "胰腺炎",
      "尿结石",
      "白内障"
    ]
  },
  {
    "id": 31,
    "cat": false,
    "name": "约克夏梗",
    "en": "Yorkshire Terrier",
    "aliases": "约克夏 约克郡梗 约克夏犬 yorkie",
    "slug": "yorkshire-terrier",
    "origin": "英国约克郡",
    "size": "小型",
    "weight": "≤3.2",
    "life": "11–15",
    "difficulty": 6,
    "sort_weight": 64,
    "tags": [
      "勇敢",
      "丝毛",
      "袖珍"
    ],
    "scores": [
      10,
      8,
      2,
      10,
      8,
      10,
      8
    ],
    "apartment": true,
    "about": "祖先曾在英格兰纺织区捕鼠，娇小的体形下保留着梗犬的勇气。",
    "personality": "好奇而有主见，容易留意走廊声响。与大狗相处时要防意外碰撞。",
    "look": "长而直的丝状毛从背中分开，成犬常呈钢蓝和棕金色，耳朵小而直立。",
    "care": "长毛每天梳理，眼前毛发固定或修短。坚持刷牙，外出用胸背。",
    "food": "按体重精确量取小型犬口粮。幼犬若拒食、发抖或无力应尽快就医。",
    "risks": [
      "髌骨脱位",
      "牙周病",
      "气管塌陷"
    ]
  },
  {
    "id": 32,
    "cat": false,
    "name": "马尔济斯犬",
    "en": "Maltese",
    "aliases": "马尔济斯 马尔他犬 马尔蒂斯 马耳他犬",
    "slug": "maltese",
    "origin": "地中海中部",
    "size": "小型",
    "weight": "＜3.2",
    "life": "12–15",
    "difficulty": 5,
    "sort_weight": 69,
    "tags": [
      "白色长毛",
      "亲人",
      "轻巧"
    ],
    "scores": [
      8,
      6,
      2,
      8,
      6,
      6,
      6
    ],
    "apartment": true,
    "about": "地中海地区历史悠久的伴侣犬。长而白的被毛是标志，家庭犬也能剪成便于护理的短造型。",
    "personality": "喜欢亲近家人，也会对新声音作出反应。独处需要逐渐练习。",
    "look": "深色眼睛、黑鼻，白色长毛柔顺垂落，尾羽弯向背部。",
    "care": "每天清理眼周、梳理长毛并练习刷牙。避免从床沿和沙发跳下。",
    "food": "将一天食物按餐称好，吃湿粮后擦干嘴边长毛，防止潮湿打结。",
    "risks": [
      "髌骨脱位",
      "门体分流"
    ]
  },
  {
    "id": 33,
    "cat": false,
    "name": "吉娃娃",
    "en": "Chihuahua",
    "aliases": "吉娃娃犬 奇瓦瓦 芝娃娃 Chihuahua dog",
    "slug": "chihuahua",
    "origin": "墨西哥",
    "size": "小型",
    "weight": "≤2.7",
    "life": "14–16",
    "difficulty": 6,
    "sort_weight": 63,
    "tags": [
      "袖珍",
      "机灵",
      "怕冷"
    ],
    "scores": [
      6,
      8,
      4,
      2,
      6,
      2,
      10
    ],
    "apartment": true,
    "about": "以墨西哥奇瓦瓦州命名。长毛与短毛都属于这一品种，不必追求极端微小的体形。",
    "personality": "常依恋熟悉的人。被抱起时也要让它能选择离开，不要强行交给陌生人。",
    "look": "大立耳、明亮圆眼，标准强调苹果形头骨，身体小巧。",
    "care": "为它安排地面玩耍区，寒冷天气注意保暖。孩子接触时由成人近距离看护。",
    "food": "体型很小，幼犬避免长时间空腹。拒食伴虚弱或震颤需及时就医。",
    "risks": [
      "髌骨脱位",
      "动脉导管未闭",
      "二尖瓣疾病"
    ]
  },
  {
    "id": 34,
    "cat": false,
    "name": "骑士查理王小猎犬",
    "en": "Cavalier King Charles Spaniel",
    "aliases": "骑士查理王 查理王小猎犬 骑士犬 查理王骑士 CKCS",
    "slug": "cavalier-king-charles-spaniel",
    "origin": "英国",
    "size": "小型",
    "weight": "5.9–8.2",
    "life": "12–15",
    "difficulty": 7,
    "sort_weight": 82,
    "tags": [
      "温柔",
      "垂耳",
      "爱陪伴"
    ],
    "scores": [
      9,
      6,
      4,
      4,
      8,
      10,
      6
    ],
    "apartment": true,
    "about": "由英国玩具猎犬发展而来，与口鼻更短的英国玩具猎犬是不同品种。",
    "personality": "常愿意安静依偎，也喜欢在户外寻味。要兼顾互动与独处练习。",
    "look": "柔和的深色大眼睛，垂耳有丝质饰毛，常见栗白、三色、黑棕或红色。",
    "care": "每周梳耳后毛并检查耳道，定期听诊。无故尖叫或反复隔空抓挠应就诊。",
    "food": "爱吃也要限制奖励热量，体重和饮食随心脏检查结果咨询兽医。",
    "risks": [
      "二尖瓣疾病",
      "脊髓空洞症",
      "髌骨脱位"
    ]
  },
  {
    "id": 35,
    "cat": false,
    "name": "澳大利亚牧羊犬",
    "en": "Australian Shepherd",
    "aliases": "澳牧 澳大利亚牧羊 澳洲牧羊犬 aussie",
    "slug": "australian-shepherd",
    "origin": "美国",
    "size": "中型",
    "weight": "18.1–29.5",
    "life": "12–15",
    "difficulty": 8,
    "sort_weight": 68,
    "tags": [
      "聪敏",
      "运动派",
      "牧羊犬"
    ],
    "scores": [
      6,
      10,
      6,
      4,
      10,
      10,
      6
    ],
    "apartment": false,
    "about": "虽然名字里有澳大利亚，这一现代牧场工作犬主要在美国西部发展定型。",
    "personality": "常对家人非常投入，也需要有目标的活动。长期缺乏任务容易出现追逐行为。",
    "look": "中长双层毛，黑、红、蓝陨和红陨都可见，眼睛颜色多样。",
    "care": "练习召回、找物和安静休息。服药前和兽医讨论 MDR1 药物敏感风险。",
    "food": "按运动量调整主食，不因毛色特殊随意加营养品。",
    "risks": [
      "髋关节发育不良",
      "癫痫",
      "白内障"
    ]
  },
  {
    "id": 36,
    "cat": false,
    "name": "大麦町犬",
    "en": "Dalmatian",
    "aliases": "斑点狗 斑点犬 达尔马提亚犬 大麦町",
    "slug": "dalmatian",
    "origin": "克罗地亚达尔马提亚地区",
    "size": "大型",
    "weight": "20.4–31.8",
    "life": "11–13",
    "difficulty": 8,
    "sort_weight": 61,
    "tags": [
      "耐力好",
      "斑点",
      "短毛"
    ],
    "scores": [
      9,
      8,
      8,
      4,
      8,
      6,
      6
    ],
    "apartment": false,
    "about": "曾经伴随马车长距离跑动，也因此和消防马车的历史联系在一起。",
    "personality": "精力充沛，喜欢跟人出门。对陌生环境可能谨慎，需要循序适应。",
    "look": "白底散布黑色或肝色斑点。幼犬出生时大多看不到日后完整的斑纹。",
    "care": "注意听力筛查，保证饮水与排尿机会。排尿困难或无尿要立即就医。",
    "food": "尿酸盐结石风险个体需兽医制定饮食，避免随意大量喂动物内脏。",
    "risks": [
      "先天性耳聋",
      "尿酸盐结石"
    ]
  },
  {
    "id": 37,
    "cat": false,
    "name": "巴哥犬",
    "en": "Pug",
    "aliases": "八哥犬 巴哥 哈巴狗 巴格犬 pug dog",
    "slug": "pug",
    "origin": "中国",
    "size": "小型",
    "weight": "6.4–8.2",
    "life": "13–15",
    "difficulty": 8,
    "sort_weight": 60,
    "tags": [
      "亲人",
      "短鼻",
      "爱陪伴"
    ],
    "scores": [
      10,
      6,
      8,
      4,
      8,
      10,
      2
    ],
    "apartment": true,
    "about": "古老的中国伴侣犬，后来传入欧洲。短鼻与突出的眼睛需要额外照护。",
    "personality": "喜欢参与日常，短时间的轻松游戏比长距离跑步更适合。",
    "look": "额头有皱褶，耳朵小且折叠，身体紧凑，尾巴卷在臀上。",
    "care": "清洁并擦干面褶，避免闷热。异常喘息和眼睛发红眯眼不能忽视。",
    "food": "浅碗小份慢食，定期称重。过重会加剧呼吸和散热负担。",
    "risks": [
      "短头阻塞性气道综合征",
      "角膜溃疡",
      "髌骨脱位"
    ]
  },
  {
    "id": 38,
    "cat": false,
    "name": "西施犬",
    "en": "Shih Tzu",
    "aliases": "西施 狮子犬 西施狗 shih-tzu",
    "slug": "shih-tzu",
    "origin": "中国",
    "size": "小型",
    "weight": "4.1–7.3",
    "life": "10–18",
    "difficulty": 6,
    "sort_weight": 66,
    "tags": [
      "亲人",
      "长毛",
      "伴侣犬"
    ],
    "scores": [
      8,
      6,
      2,
      8,
      8,
      10,
      6
    ],
    "apartment": true,
    "about": "历史上在中国宫廷中作为伴侣犬饲养。家庭犬常修剪短毛以便于日常清洁。",
    "personality": "喜欢陪在主人身边，短时散步和室内游戏往往都能让它开心。",
    "look": "头圆，眼距宽，嘴边毛向外生长，尾羽高高背在背上。",
    "care": "每天检查眼周，梳开耳后和腋下毛结。热天缩短户外时间，留意呼吸。",
    "food": "宽浅碗方便取食，保持下巴干爽。不要用硬骨头替代刷牙。",
    "risks": [
      "角膜溃疡",
      "髌骨脱位",
      "髋关节发育不良"
    ]
  },
  {
    "id": 39,
    "cat": false,
    "name": "阿拉斯加雪橇犬",
    "en": "Alaskan Malamute",
    "aliases": "阿拉斯加 阿拉 雪橇犬 马拉缪特 malamute",
    "slug": "alaskan-malamute",
    "origin": "美国阿拉斯加",
    "size": "大型",
    "weight": "约34–38.6",
    "life": "10–14",
    "difficulty": 9,
    "sort_weight": 65,
    "tags": [
      "力量型",
      "厚底毛",
      "耐寒"
    ],
    "scores": [
      6,
      8,
      6,
      6,
      10,
      6,
      6
    ],
    "apartment": false,
    "about": "为较慢地拖运重物而发展，体格通常比西伯利亚雪橇犬厚重。这里列的是理想工作体重。",
    "personality": "友好又独立，力量很大，对小动物可能有追逐冲动。尽早练好松绳行走。",
    "look": "宽头，褐色杏仁眼，骨架厚实，蓬松的尾巴像羽毛一般扬在背上。",
    "care": "需要可靠围栏和凉爽环境。换毛期分层梳毛，运动从低冲击活动开始。",
    "food": "家养活动量往往低于拉橇工作犬，按体况定量，避免追求巨型体格。",
    "risks": [
      "髋关节发育不良",
      "肘关节发育不良",
      "遗传性多发性神经病"
    ]
  },
  {
    "id": 40,
    "cat": true,
    "name": "狸花猫",
    "en": "Chinese Li Hua",
    "aliases": "中国狸花猫 中华狸花猫 狸花 狸猫 中华田园猫 狸花狸 lihua lihuamao dragonli",
    "slug": "li-hua",
    "origin": "中国",
    "size": "中型",
    "weight": "3.4–5.6",
    "life": "10–15",
    "difficulty": 4,
    "sort_weight": 100,
    "tags": [
      "虎斑",
      "短毛",
      "爱探索"
    ],
    "scores": [
      7,
      8,
      5,
      3,
      6,
      7,
      8
    ],
    "apartment": true,
    "about": "一身细密的条纹，让它在草木的光影里很容易藏起来。这里介绍中国本土的狸花猫。日常所说的狸花也常指斑纹，单凭花纹不能认定血统。",
    "personality": "不少狸花猫喜欢追逐、观察和自己巡查领地。愿意蹭人时可以轻轻回应，陌生环境里让它先躲一躲。",
    "look": "常见棕灰底色配深色鱼骨纹，额头可见 M 形纹路，尾巴有环纹。体态结实，毛短而贴身。",
    "care": "每天安排几轮逗猫棒游戏，最后让它成功扑到玩具。封好门窗和阳台，给它一个能眺望窗外的高处。",
    "food": "可把少量主粮放进益智漏食器，满足寻找猎物的兴趣。不要让它捕食野鼠。",
    "risks": [
      "牙周病",
      "肥胖症",
      "寄生虫感染"
    ],
    "illustrative": true,
    "profile": "https://www.xiaokeai.com/cat/234.html",
    "profileName": "小可爱宠物网 · 中国狸花猫",
    "mediaNote": "照片与短片展示相近的虎斑外观，无法核验个体血统。"
  },
  {
    "id": 41,
    "cat": true,
    "name": "临清狮子猫",
    "en": "Linqing Lion Cat",
    "aliases": "山东狮子猫 山东狮猫 临清狮猫 狮子猫 临清猫 山东临清狮子猫 中华田园猫 linqing shandonglioncat",
    "slug": "linqing-lion-cat",
    "origin": "中国山东临清",
    "size": "大型",
    "weight": "5–8",
    "life": "10–20",
    "difficulty": 6,
    "sort_weight": 99,
    "tags": [
      "长毛",
      "颈毛丰厚",
      "安静"
    ],
    "scores": [
      8,
      5,
      7,
      8,
      5,
      7,
      6
    ],
    "apartment": true,
    "about": "名字来自山东临清。脖颈周围蓬松的长毛很像小狮子的鬃毛，走起路来，尾巴像一把轻轻晃动的羽毛扇。",
    "personality": "有些个体喜欢安静地待在熟人身边。换环境时准备藏身处，等它主动靠近，再慢慢建立梳毛习惯。",
    "look": "白色长毛较为人熟悉，也有其他毛色。双眼可同色或异色，俗称“鸳鸯眼”的异色瞳并非必备特征。",
    "care": "每天分区梳理耳后、腋下和尾根。白毛猫如果对声音反应弱，可咨询兽医做听力检查，不能凭眼睛颜色判定听力。",
    "food": "用适口的全价湿粮增加水分摄入。频繁呕吐或吐毛球时请先排查原因。",
    "risks": [
      "毛球相关胃肠问题",
      "牙周病",
      "先天性耳聋（部分白猫）"
    ],
    "illustrative": true,
    "profile": "https://www.xiaokeai.com/cat/237.html",
    "profileName": "小可爱宠物网 · 山东狮子猫",
    "mediaNote": "照片与短片用于观察白毛、眼色及毛量差异，未核实为临清血系。"
  },
  {
    "id": 42,
    "cat": true,
    "name": "四川简州猫",
    "en": "Jianzhou Cat",
    "aliases": "简州猫 简阳猫 四川猫 简州 四川简阳猫 中华田园猫 jianzhou sichuanjianzhoucat",
    "slug": "jianzhou",
    "origin": "中国四川简阳",
    "size": "中型",
    "weight": "公猫约4–5",
    "life": "13–17",
    "difficulty": 5,
    "sort_weight": 83,
    "tags": [
      "敏捷",
      "结实",
      "爱攀爬"
    ],
    "scores": [
      6,
      8,
      5,
      3,
      6,
      6,
      8
    ],
    "apartment": true,
    "about": "名字中的简州是四川简阳的旧称。当地家猫过去因善捕鼠而受到重视。地方群体的外观差异很大，缺少统一的体重和寿命统计。",
    "personality": "常被描述为动作敏捷、好奇心强。喜欢追逐的个体适合用藏食和互动游戏消耗精力。",
    "look": "常见体格结实、四肢有力的个体，毛色多样。三花、橘色和黑白相间的“奶牛”都是花色，不能用来判定具体品种。",
    "care": "设置牢固的攀爬架和可躲藏的纸箱，定期驱虫。生活在院子附近也要留意鼠药和交通风险。",
    "food": "分几处藏少量主粮让它找，找到后再提供下一份，避免自由采食造成体重增加。",
    "risks": [
      "肥胖症",
      "寄生虫感染",
      "牙周病"
    ],
    "illustrative": true,
    "profile": "https://www.chongwunet.com/cwm/jzmao",
    "profileName": "多多宠物网 · 简州猫",
    "mediaNote": "照片与短片展示家猫常见花色，未核实为简州血系。",
    "weightRef": "https://www.chongwunet.com/cwm/jzmao/wd/80512",
    "lifeRef": "https://www.petmd.com/cat/care/how-long-do-cats-live"
  },
  {
    "id": 43,
    "cat": false,
    "name": "北京犬",
    "en": "Pekingese",
    "aliases": "京巴 京巴犬 京巴狗 北京狗 狮子狗 北京狮子犬 peking jingba",
    "slug": "pekingese",
    "origin": "中国北京",
    "size": "小型",
    "weight": "≤6.4",
    "life": "12–14",
    "difficulty": 7,
    "sort_weight": 88,
    "tags": [
      "长毛",
      "忠诚",
      "有主见"
    ],
    "scores": [
      8,
      6,
      6,
      6,
      6,
      6,
      2
    ],
    "apartment": true,
    "about": "这种小型伴侣犬与中国宫廷有很深的渊源。它前躯宽、后躯稍收，走起路来常带点从容的摇摆。",
    "personality": "和家人熟悉后很亲近，但也常有自己的主意。用短时间的奖励训练引导它，比反复发指令更有效。",
    "look": "宽头、短吻，耳边有长饰毛。颈肩一圈毛尤其丰富，尾巴向背上弯起。",
    "care": "每天检查眼睛、面部褶皱并梳毛。短鼻犬怕热，避开高温时段，使用胸背带，若静息时呼吸费力要就医。",
    "food": "试用容易够到食物的浅碗，少量分餐，定期检查牙齿。",
    "risks": [
      "短头阻塞性气道综合征",
      "角膜损伤"
    ]
  },
  {
    "id": 44,
    "cat": false,
    "name": "松狮犬",
    "en": "Chow Chow",
    "aliases": "松狮 熊狮犬 毛毛狗 songshi",
    "slug": "chow-chow",
    "origin": "中国",
    "size": "中型",
    "weight": "20.4–31.8",
    "life": "8–12",
    "difficulty": 8,
    "sort_weight": 92,
    "tags": [
      "独立",
      "双层毛",
      "沉稳"
    ],
    "scores": [
      6,
      6,
      6,
      6,
      6,
      6,
      2
    ],
    "apartment": false,
    "about": "松狮是源自中国的古老犬种，过去曾协助看护、狩猎和拉运。看上去圆滚滚的身形下，是很结实的骨架。",
    "personality": "通常对家人忠诚，对陌生人比较克制。幼年就应循序渐进地适应不同的人、环境和身体检查。",
    "look": "常见蓝黑色舌头、直立小耳和卷背尾。有粗毛与光毛两种，毛色并不限于红棕色。",
    "care": "分层梳到毛根，洗澡后吹透底毛。夏天避开热路面，注意眼睑是否摩擦角膜。",
    "food": "根据运动量称量每日口粮，定期用手检查肋骨和腰线。",
    "risks": [
      "髋关节发育不良",
      "肘关节发育不良",
      "眼睑内翻"
    ]
  },
  {
    "id": 45,
    "cat": false,
    "name": "中国沙皮犬",
    "en": "Chinese Shar-Pei",
    "aliases": "沙皮 沙皮狗 沙皮犬 广东沙皮 大沥犬 shapi sharpei",
    "slug": "chinese-shar-pei",
    "origin": "中国广东",
    "size": "中型",
    "weight": "20.4–27.2",
    "life": "8–12",
    "difficulty": 8,
    "sort_weight": 84,
    "tags": [
      "短硬毛",
      "警觉",
      "独立"
    ],
    "scores": [
      7,
      6,
      6,
      2,
      6,
      6,
      6
    ],
    "apartment": false,
    "about": "“沙皮”形容毛发短硬、摸起来有沙粒般的触感。这种犬与广东大沥一带有密切联系，曾用来看家和守护农庄。",
    "personality": "对家人亲近，对陌生环境可能保持警觉。建议从小练习温和地接受耳朵、爪子和皮肤检查。",
    "look": "口鼻宽厚，小耳向前折，幼犬往往比成犬褶皱多。褶皱越多并不代表越健康。",
    "care": "定期检查皮肤皱褶和耳道，清洁后保持干爽。反复发热、关节肿胀或持续眯眼要及时就诊。",
    "food": "持续瘙痒并不能直接推断为食物过敏，先请兽医排查，再决定是否调整饮食。",
    "risks": [
      "眼睑内翻",
      "皮肤炎症",
      "家族性沙皮犬热"
    ]
  },
  {
    "id": 46,
    "cat": false,
    "name": "中国冠毛犬",
    "en": "Chinese Crested",
    "aliases": "冠毛犬 中国无毛犬 粉扑犬 guanmao",
    "slug": "chinese-crested",
    "origin": "中国（早期源流有争议）",
    "size": "小型",
    "weight": "3.6–5.4",
    "life": "13–18",
    "difficulty": 6,
    "sort_weight": 80,
    "tags": [
      "亲人",
      "小巧",
      "爱互动"
    ],
    "scores": [
      8,
      6,
      2,
      4,
      8,
      6,
      6
    ],
    "apartment": true,
    "about": "这种小型犬与中国航海者的故事相连，更早的起源仍有争议。同一窝里可能既有无毛型，也有全身披毛的粉扑型。",
    "personality": "许多个体很喜欢与家人互动。可从短暂离开房间开始练习独处，回家后安排寻物小游戏。",
    "look": "无毛型的头顶、脚部和尾端有明显饰毛，粉扑型则有柔软的全身被毛。",
    "care": "无毛型应避免暴晒、受凉和刺激性洗剂，粉扑型需经常梳毛。两种都要从小练习刷牙。",
    "food": "根据实际牙齿状况选颗粒大小或适当软化主粮，不用啃硬骨磨牙。",
    "risks": [
      "髌骨脱位",
      "进行性视网膜萎缩",
      "牙周病"
    ]
  },
  {
    "id": 47,
    "cat": false,
    "name": "藏獒",
    "en": "Tibetan Mastiff",
    "aliases": "西藏獒犬 藏獒犬 西藏獒 zangao",
    "slug": "tibetan-mastiff",
    "origin": "中国青藏高原",
    "size": "大型",
    "weight": "31.8–68",
    "life": "10–12",
    "difficulty": 10,
    "sort_weight": 73,
    "tags": [
      "大型",
      "护卫",
      "警觉"
    ],
    "scores": [
      5,
      6,
      8,
      6,
      6,
      6,
      6
    ],
    "apartment": false,
    "about": "藏獒源于青藏高原一带，长期承担守护家园、牲畜的工作。成犬体形和力量差异很大，需要有经验的照护者。",
    "personality": "独立且领地意识强，夜间可能格外警觉。需要专业社会化训练和安全管理，儿童不得单独接触。",
    "look": "头部宽厚，骨量充足。冬季底毛丰厚，颈肩部的饰毛常比身体其他部位更显眼。",
    "care": "先核对当地禁限养规定。需要安全围栏、可靠牵引和凉爽的生活环境，换毛期分层梳理。",
    "food": "幼犬用大型犬生长期全价粮，不追求快速增重。成年后分餐，避免进食前后剧烈运动。",
    "risks": [
      "髋关节发育不良",
      "肘关节发育不良",
      "甲状腺功能减退"
    ]
  },
  {
    "id": 48,
    "cat": false,
    "name": "拉萨犬",
    "en": "Lhasa Apso",
    "aliases": "拉萨狮子犬 西藏狮子犬 拉萨狮子狗 lasa lhasa",
    "slug": "lhasa-apso",
    "origin": "中国西藏",
    "size": "小型",
    "weight": "5.4–8.2",
    "life": "12–15",
    "difficulty": 6,
    "sort_weight": 78,
    "tags": [
      "长毛",
      "敏锐",
      "有主见"
    ],
    "scores": [
      8,
      6,
      2,
      6,
      6,
      6,
      6
    ],
    "apartment": true,
    "about": "拉萨犬在西藏的住所和寺院里曾承担警戒工作。它对门外的小动静很敏感，体形虽然小，存在感却很强。",
    "personality": "对熟人常很活泼，对陌生人会先观察。可把门铃声和回到垫子上等待的训练结合起来。",
    "look": "披毛长而垂顺，背上常有自然中分线。面部有长须，尾巴向背上卷起。",
    "care": "长毛需每天梳开，特别留意耳后和腿侧。保持眼周清洁，发现持续红眼或分泌物增多应就诊。",
    "food": "用合适大小的食碗，饭后擦干嘴边长毛，观察咀嚼和口腔状态。",
    "risks": [
      "干眼症",
      "髌骨脱位",
      "肾发育不良"
    ]
  },
  {
    "id": 49,
    "cat": false,
    "name": "中华田园犬",
    "en": "Chinese Rural Dog",
    "aliases": "田园犬 中华田园狗 土狗 大黄 黄狗 柴狗 中国田园犬 tianyuanquan chinesenativedog",
    "slug": "chinese-rural-dog",
    "origin": "中国各地",
    "size": "中型",
    "weight": "约10–30",
    "life": "12–20",
    "difficulty": 5,
    "sort_weight": 86,
    "tags": [
      "多样",
      "警觉",
      "爱探索"
    ],
    "scores": [
      7,
      7,
      6,
      3,
      7,
      6,
      6
    ],
    "apartment": false,
    "about": "这是对中国各地多种本土家犬的统称。不同地域的犬只在体形、毛色和行为上差异很大，页面以常见中型个体作示例。",
    "personality": "有的热情外向，有的谨慎慢热。可以先在熟悉环境里练习牵引和召回，再逐步接触不同的声音与人群。",
    "look": "耳朵有直立、半立或下垂等不同形态，毛色既有黄色也有黑、白和花色。没有统一的外观标准。",
    "care": "办好当地要求的登记，按兽医建议接种疫苗和驱虫。外出牵绳，避免散养走失或接触有害食物。",
    "food": "成年体形跨度大，按体况和活动量选择全价犬粮。不要用含盐剩饭和骨头作为日常主食。",
    "risks": [
      "牙周病",
      "寄生虫感染",
      "肥胖症"
    ],
    "illustrative": true,
    "profile": "https://www.chongwunet.com/cwg/zhtyq",
    "profileName": "多多宠物网 · 中华田园犬",
    "mediaNote": "照片与短片为家犬外形示意，不能据此判断具体地方犬系。"
  }
]
