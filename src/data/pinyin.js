// 汉语拼音基础表（统编版一年级上册汉语拼音单元）
export const SHENGMU = [
  'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h',
  'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w',
]

export const YUNMU = [
  'a', 'o', 'e', 'i', 'u', 'ü',
  'ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er',
  'an', 'en', 'in', 'un', 'ün',
  'ang', 'eng', 'ing', 'ong',
]

// 整体认读音节：要整个记住，不能拼
export const ZHENGTI = [
  'zhi', 'chi', 'shi', 'ri', 'zi', 'ci', 'si',
  'yi', 'wu', 'yu', 'ye', 'yue', 'yuan', 'yin', 'yun', 'ying',
]

// 容易读混的声母（n/l、平翘舌、b/p、d/t …）
export const CONFUSE_SM = {
  b: ['p', 'd'],
  p: ['b', 'q'],
  m: ['n', 'b'],
  f: ['h', 'p'],
  d: ['t', 'b'],
  t: ['d', 'n'],
  n: ['l', 'm'],
  l: ['n', 'r'],
  g: ['k', 'h'],
  k: ['g', 'h'],
  h: ['f', 'g'],
  j: ['q', 'x'],
  q: ['j', 'x'],
  x: ['j', 'q'],
  zh: ['z', 'ch'],
  ch: ['c', 'zh'],
  sh: ['s', 'zh'],
  r: ['l', 'y'],
  z: ['zh', 'c'],
  c: ['ch', 'z'],
  s: ['sh', 'c'],
  y: ['w', 'r'],
  w: ['y', 'h'],
}

// 声母呼读音（用于朗读单字母，借助常用字发音）
export const SM_SOUND = {
  b: '玻', p: '坡', m: '摸', f: '佛', d: '得', t: '特', n: '讷', l: '勒',
  g: '哥', k: '科', h: '喝', j: '鸡', q: '七', x: '西', zh: '知', ch: '吃',
  sh: '诗', r: '日', z: '资', c: '次', s: '丝', y: '衣', w: '屋',
}

// 整体认读音节的朗读字
export const ZHENGTI_SOUND = {
  zhi: '知', chi: '吃', shi: '诗', ri: '日', zi: '字', ci: '词', si: '四',
  yi: '衣', wu: '屋', yu: '鱼', ye: '叶', yue: '月', yuan: '圆', yin: '音',
  yun: '云', ying: '鹰',
}

// 拼读练习：声母 + 韵母 = 音节（带调，配一个熟悉的字帮助听音）
export const BLENDS = [
  { sm: 'b', ym: 'ā', py: 'bā', zi: '八', ci: '八个' },
  { sm: 'p', ym: 'á', py: 'pá', zi: '爬', ci: '爬山' },
  { sm: 'm', ym: 'ā', py: 'mā', zi: '妈', ci: '妈妈' },
  { sm: 'f', ym: 'ēi', py: 'fēi', zi: '飞', ci: '飞机' },
  { sm: 'd', ym: 'à', py: 'dà', zi: '大', ci: '大小' },
  { sm: 't', ym: 'ù', py: 'tù', zi: '兔', ci: '兔子' },
  { sm: 'n', ym: 'ǐ', py: 'nǐ', zi: '你', ci: '你好' },
  { sm: 'l', ym: 'ǎo', py: 'lǎo', zi: '老', ci: '老师' },
  { sm: 'g', ym: 'ē', py: 'gē', zi: '哥', ci: '哥哥' },
  { sm: 'k', ym: 'ǒu', py: 'kǒu', zi: '口', ci: '开口' },
  { sm: 'h', ym: 'ǎo', py: 'hǎo', zi: '好', ci: '好人' },
  { sm: 'j', ym: 'ī', py: 'jī', zi: '鸡', ci: '小鸡' },
  { sm: 'q', ym: 'ī', py: 'qī', zi: '七', ci: '七天' },
  { sm: 'x', ym: 'ī', py: 'xī', zi: '西', ci: '西瓜' },
  { sm: 'zh', ym: 'ū', py: 'zhū', zi: '猪', ci: '小猪' },
  { sm: 'ch', ym: 'ē', py: 'chē', zi: '车', ci: '汽车' },
  { sm: 'sh', ym: 'ū', py: 'shū', zi: '书', ci: '看书' },
  { sm: 'r', ym: 'ì', py: 'rì', zi: '日', ci: '日出' },
  { sm: 'z', ym: 'ǒu', py: 'zǒu', zi: '走', ci: '走路' },
  { sm: 'c', ym: 'ài', py: 'cài', zi: '菜', ci: '白菜' },
  { sm: 's', ym: 'ān', py: 'sān', zi: '三', ci: '三个' },
  { sm: 'm', ym: 'ǎ', py: 'mǎ', zi: '马', ci: '小马' },
  { sm: 'b', ym: 'ǐ', py: 'bǐ', zi: '笔', ci: '铅笔' },
  { sm: 'l', ym: 'ì', py: 'lì', zi: '力', ci: '力气' },
  { sm: 'g', ym: 'ǒu', py: 'gǒu', zi: '狗', ci: '小狗' },
  { sm: 'h', ym: 'uā', py: 'huā', zi: '花', ci: '红花' },
  { sm: 'sh', ym: 'uǐ', py: 'shuǐ', zi: '水', ci: '喝水' },
  { sm: 'zh', ym: 'ǐ', py: 'zhǐ', zi: '纸', ci: '白纸' },
  { sm: 'ch', ym: 'ǐ', py: 'chǐ', zi: '尺', ci: '尺子' },
  { sm: 't', ym: 'ǔ', py: 'tǔ', zi: '土', ci: '泥土' },
  { sm: 'd', ym: 'ì', py: 'dì', zi: '弟', ci: '弟弟' },
  { sm: 'f', ym: 'ēng', py: 'fēng', zi: '风', ci: '大风' },
  { sm: 'h', ym: 'é', py: 'hé', zi: '河', ci: '小河' },
  { sm: 'j', ym: 'iā', py: 'jiā', zi: '家', ci: '回家' },
  { sm: 'q', ym: 'ù', py: 'qù', zi: '去', ci: '出去' },
  { sm: 'x', ym: 'ué', py: 'xué', zi: '学', ci: '上学' },
  { sm: 'b', ym: 'ái', py: 'bái', zi: '白', ci: '白云' },
  { sm: 'p', ym: 'í', py: 'pí', zi: '皮', ci: '皮球' },
  { sm: 'n', ym: 'iú', py: 'niú', zi: '牛', ci: '水牛' },
  { sm: 'm', ym: 'ǐ', py: 'mǐ', zi: '米', ci: '大米' },
  { sm: 'd', ym: 'ōng', py: 'dōng', zi: '东', ci: '东方' },
  { sm: 't', ym: 'īng', py: 'tīng', zi: '听', ci: '听话' },
  { sm: 'zh', ym: 'ǎng', py: 'zhǎng', zi: '长', ci: '长大' },
  { sm: 'ch', ym: 'áng', py: 'cháng', zi: '常', ci: '常常' },
  { sm: 'sh', ym: 'ēng', py: 'shēng', zi: '声', ci: '声音' },
  { sm: 'z', ym: 'ài', py: 'zài', zi: '在', ci: '在家' },
  { sm: 'c', ym: 'ǎo', py: 'cǎo', zi: '草', ci: '小草' },
  { sm: 's', ym: 'è', py: 'sè', zi: '色', ci: '颜色' },
  { sm: 'j', ym: 'īn', py: 'jīn', zi: '金', ci: '金子' },
  { sm: 'q', ym: 'īng', py: 'qīng', zi: '清', ci: '清水' },
  { sm: 'x', ym: 'īn', py: 'xīn', zi: '新', ci: '新书' },
  { sm: 'b', ym: 'ǎ', py: 'bǎ', zi: '把', ci: '一把' },
  { sm: 'p', ym: 'ǎo', py: 'pǎo', zi: '跑', ci: '跑步' },
  { sm: 'm', ym: 'āo', py: 'māo', zi: '猫', ci: '小猫' },
  { sm: 'f', ym: 'àn', py: 'fàn', zi: '饭', ci: '吃饭' },
  { sm: 'l', ym: 'án', py: 'lán', zi: '蓝', ci: '蓝色' },
]

// ü 遇 j q x 去两点
// wrong 里的音节都来自常用字表，保证「读题目」时每个选项都能读准
export const JQX_RULE = [
  { sm: 'j', ym: 'ü', right: 'ju', wrong: ['jī', 'qù', 'xī'], zi: '居' },
  { sm: 'q', ym: 'üe', right: 'que', wrong: ['qī', 'xué', 'jīn'], zi: '缺' },
  { sm: 'x', ym: 'üan', right: 'xuan', wrong: ['xué', 'jīn', 'qīng'], zi: '选' },
  { sm: 'j', ym: 'ün', right: 'jun', wrong: ['jīn', 'qīng', 'xīn'], zi: '军' },
  { sm: 'x', ym: 'üe', right: 'xue', wrong: ['xī', 'jī', 'qù'], zi: '雪' },
  { sm: 'q', ym: 'ü', right: 'qu', wrong: ['qī', 'jī', 'xī'], zi: '去' },
]
