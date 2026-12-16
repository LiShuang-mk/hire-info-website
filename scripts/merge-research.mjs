/**
 * 合并调研批次数据 → src/data/universities.json + src/data/positions.json
 *
 * 用法：node scripts/merge-research.mjs
 * 读取 research/batch*.json（schema：[{university, tiers, province, city, hrUrl, website?, note?, positions[]}]），
 * 生成带 id 的正式数据文件，并做完整性校验。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const researchDir = path.join(root, 'research')
const dataDir = path.join(root, 'src', 'data')

// ---------- 常量（与 src/constants.ts 保持一致） ----------
const TIER_ORDER = ['985', '211', '双一流', '双非', '大专']
const TIERS = new Set(TIER_ORDER)
const CATEGORIES = new Set(['辅导员', '行政', '专任教师', '博士后', '宣传/编辑', '实验技术', '其他'])
const STATUSES = new Set(['open', 'upcoming', 'closed', 'ongoing'])
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

// ---------- 高校 id 映射 ----------
// 键为去掉空格与括号内容后的校名；分校区高校用「校名|校区」作键（如 中国石油大学|华东）
const ID_MAP = {
  // —— 已上线（batch1-3） ——
  中山大学: 'sysu',
  华南理工大学: 'scut',
  武汉大学: 'whu',
  厦门大学: 'xmu',
  四川大学: 'scu',
  中南大学: 'csu',
  暨南大学: 'jnu',
  华南师范大学: 'scnu',
  华中师范大学: 'ccnu',
  武汉理工大学: 'whut',
  苏州大学: 'suda',
  郑州大学: 'zzu',
  深圳大学: 'szu',
  广州大学: 'gzu',
  广东工业大学: 'gdut',
  广东财经大学: 'gdufe',
  深圳职业技术大学: 'szptu',
  广州职业技术大学: 'gzvtu',
  广州番禺职业技术学院: 'gzvtu', // 同一学校旧称

  // —— 985（新增 32 所；不含已上线 6 所与军校国防科技大学） ——
  北京大学: 'pku',
  清华大学: 'thu',
  中国人民大学: 'ruc',
  北京航空航天大学: 'buaa',
  北京理工大学: 'bit',
  北京师范大学: 'bnu',
  中国农业大学: 'cau',
  中央民族大学: 'muc',
  南开大学: 'nku',
  天津大学: 'tju',
  大连理工大学: 'dlut',
  东北大学: 'neu',
  吉林大学: 'jlu',
  哈尔滨工业大学: 'hit',
  复旦大学: 'fudan',
  上海交通大学: 'sjtu',
  同济大学: 'tongji',
  华东师范大学: 'ecnu',
  南京大学: 'nju',
  东南大学: 'seu',
  浙江大学: 'zju',
  中国科学技术大学: 'ustc',
  山东大学: 'sdu',
  中国海洋大学: 'ouc',
  华中科技大学: 'hust',
  湖南大学: 'hnu',
  重庆大学: 'cqu',
  电子科技大学: 'uestc',
  西安交通大学: 'xjtu',
  西北工业大学: 'nwpu',
  西北农林科技大学: 'nwafu',
  兰州大学: 'lzu',

  // —— 211（非 985，新增 65 所；不含已上线 6 所与军校） ——
  // 北京
  北京交通大学: 'bjtu',
  北京工业大学: 'bjut',
  北京科技大学: 'ustb',
  北京化工大学: 'buct',
  北京林业大学: 'bjfu',
  北京中医药大学: 'bucm',
  北京外国语大学: 'bfsu',
  中国传媒大学: 'cuc',
  中央财经大学: 'cufe',
  对外经济贸易大学: 'uibe',
  中国政法大学: 'cupl',
  华北电力大学: 'ncepu',
  北京邮电大学: 'bupt',
  北京体育大学: 'bsu',
  中央音乐学院: 'ccom',
  '中国矿业大学|北京': 'cumtb',
  '中国石油大学|北京': 'cup',
  '中国地质大学|北京': 'cugb',
  // 天津 / 河北 / 山西 / 内蒙古
  天津医科大学: 'tmu',
  河北工业大学: 'hebut',
  太原理工大学: 'tyut',
  内蒙古大学: 'imu',
  // 辽宁 / 吉林 / 黑龙江
  大连海事大学: 'dlmu',
  辽宁大学: 'lnu',
  延边大学: 'ybu',
  哈尔滨工程大学: 'hrbeu',
  东北林业大学: 'nefu',
  东北农业大学: 'neau',
  // 上海
  上海大学: 'shu',
  东华大学: 'dhu',
  华东理工大学: 'ecust',
  上海财经大学: 'sufe',
  上海外国语大学: 'shisu',
  // 江苏
  南京师范大学: 'njnu',
  南京航空航天大学: 'nuaa',
  南京理工大学: 'njust',
  中国矿业大学: 'cumt', // 徐州校本部
  河海大学: 'hhu',
  江南大学: 'jiangnan',
  南京农业大学: 'njau',
  中国药科大学: 'cpu',
  // 安徽 / 江西 / 山东
  合肥工业大学: 'hfut',
  南昌大学: 'ncu',
  '中国石油大学|华东': 'upc',
  // 湖北 / 湖南
  中南财经政法大学: 'zuel',
  '中国地质大学|武汉': 'cug',
  华中农业大学: 'hzau',
  湖南师范大学: 'hunnu',
  // 广西 / 海南
  广西大学: 'gxu',
  海南大学: 'hainu',
  // 四川 / 重庆
  西南交通大学: 'swjtu',
  西南财经大学: 'swufe',
  四川农业大学: 'sicau',
  西南大学: 'swu',
  // 贵州 / 云南 / 陕西
  贵州大学: 'gyu',
  云南大学: 'ynu',
  长安大学: 'chd',
  西北大学: 'nwu',
  陕西师范大学: 'snnu',
  西安电子科技大学: 'xidian',
  // 青海 / 宁夏 / 新疆 / 西藏
  青海大学: 'qhu',
  宁夏大学: 'nxu',
  新疆大学: 'xju',
  石河子大学: 'shzu',
  西藏大学: 'tibet',

  // —— 双一流（非 211）/ 双非 / 大专（适当扩充） ——
  华南农业大学: 'scau',
  广州医科大学: 'gzhmu',
  广州中医药大学: 'gzhtcm',
  广东外语外贸大学: 'gdufs',
  深圳技术大学: 'sztu',
  东莞理工学院: 'dgut',
  中国科学院大学: 'ucas',
  上海科技大学: 'shanghaitech',
  南方科技大学: 'sustech',
  山西大学: 'sxu',
  宁波大学: 'nbu',
  南京邮电大学: 'njupt',
  南京信息工程大学: 'nuist',
  南京林业大学: 'njfu',
  成都理工大学: 'cdut',
  西南石油大学: 'swpu',
  佛山大学: 'fsu',
  北京工业职业技术学院: 'bjpi',
  深圳信息职业技术学院: 'szit',
  深圳信息职业技术大学: 'szit', // 2025-06 教育部批复升格为本科层次职业院校，同一学校
  广东工贸职业技术学院: 'gdip',
  无锡职业技术学院: 'wxit',
  无锡职业技术大学: 'wxit', // 升格为本科层次职业院校，同一学校
}

function normalizeName(name) {
  return String(name)
    .replace(/[（(][^（）()]*[)）]/g, '')
    .replace(/\s+/g, '')
}

/** 拆分“校名（别名/旧称）”：主名 + 并入备注的补充信息 */
function splitName(rawName) {
  const m = String(rawName).match(/^([^（(]+)[（(]([^（）()]*)[)）]\s*$/)
  if (!m) return { name: String(rawName).trim(), extra: null }
  return { name: m[1].trim(), extra: m[2].trim() }
}

// ---------- 读取批次 ----------
const batchFiles = fs
  .readdirSync(researchDir)
  .filter((f) => /^batch\d+\.json$/.test(f))
  .sort()
if (!batchFiles.length) {
  console.error('research/ 下没有 batch*.json')
  process.exit(1)
}
console.log('批次文件：', batchFiles.join(', '))

const errors = []
const universities = []
const positions = []
const seenUniIds = new Set()
const seenPosIds = new Set()

for (const file of batchFiles) {
  let batch
  try {
    batch = JSON.parse(fs.readFileSync(path.join(researchDir, file), 'utf8'))
  } catch (e) {
    errors.push(`${file}: JSON 解析失败 - ${e.message}`)
    continue
  }
  if (!Array.isArray(batch)) {
    errors.push(`${file}: 顶层不是数组`)
    continue
  }

  for (const u of batch) {
    const { name, extra } = splitName(u.university)
    const bareKey = normalizeName(name)
    const fullKey = extra ? `${bareKey}|${extra.replace(/\s+/g, '')}` : bareKey
    const id = ID_MAP[fullKey] || ID_MAP[bareKey]
    if (!id) {
      errors.push(`${file}: 未知高校「${u.university}」，请在 ID_MAP 中补充`)
      continue
    }
    if (seenUniIds.has(id)) {
      errors.push(`${file}: 高校 id 重复 ${id}（${u.university}）`)
      continue
    }
    seenUniIds.add(id)

    const tiers = Array.isArray(u.tiers) ? u.tiers : []
    for (const t of tiers) {
      if (!TIERS.has(t)) errors.push(`${file}: ${name} 非法层次「${t}」`)
    }

    let note = typeof u.note === 'string' && u.note.trim() ? u.note.trim() : null
    if (extra) {
      const tag = extra.includes('原') ? '原校名说明' : '校区说明'
      note = note ? `${tag}：${extra}。${note}` : `${tag}：${extra}。`
    }

    universities.push({
      id,
      name,
      tiers: TIER_ORDER.filter((t) => tiers.includes(t)),
      province: u.province || '',
      city: u.city || '',
      hrUrl: u.hrUrl || null,
      website: u.website || null,
      note,
    })

    const uniPositions = Array.isArray(u.positions) ? u.positions : []
    uniPositions.forEach((p, i) => {
      const posId = `${id}-p${String(i + 1).padStart(2, '0')}`
      if (seenPosIds.has(posId)) errors.push(`${file}: 岗位 id 重复 ${posId}`)
      seenPosIds.add(posId)

      for (const [field, label] of [
        ['title', '岗位名称'],
        ['category', '岗位类别'],
        ['status', '状态'],
      ]) {
        if (!p[field]) errors.push(`${file}: ${name}/${posId} 缺少${label}`)
      }
      if (p.category && !CATEGORIES.has(p.category))
        errors.push(`${file}: ${posId} 非法类别「${p.category}」`)
      if (p.status && !STATUSES.has(p.status))
        errors.push(`${file}: ${posId} 非法状态「${p.status}」`)
      for (const [field, label] of [
        ['applyStart', '报名开始'],
        ['applyEnd', '报名截止'],
      ]) {
        if (p[field] != null && !DATE_RE.test(p[field]))
          errors.push(`${file}: ${posId} ${label}日期格式错误「${p[field]}」`)
      }
      if (!Array.isArray(p.majors)) p.majors = []
      if (!p.sourceUrl)
        console.warn(`  ⚠ ${file}: ${name}/${posId} 无 sourceUrl`)

      positions.push({
        id: posId,
        universityId: id,
        title: p.title,
        category: p.category,
        department: p.department ?? null,
        majors: p.majors,
        degree: p.degree ?? null,
        headcount: p.headcount ?? null,
        applyStart: p.applyStart ?? null,
        applyEnd: p.applyEnd ?? null,
        status: p.status,
        sourceUrl: p.sourceUrl ?? null,
        notes: p.notes ?? null,
      })
    })
  }
}

// ---------- 排序：高校按层次顺序 + 名称；岗位保持批次顺序 ----------
universities.sort(
  (a, b) =>
    TIER_ORDER.indexOf(a.tiers[0]) - TIER_ORDER.indexOf(b.tiers[0]) ||
    a.name.localeCompare(b.name, 'zh-CN')
)

// ---------- 输出 ----------
fs.writeFileSync(
  path.join(dataDir, 'universities.json'),
  JSON.stringify(universities, null, 2) + '\n',
  'utf8'
)
fs.writeFileSync(
  path.join(dataDir, 'positions.json'),
  JSON.stringify(positions, null, 2) + '\n',
  'utf8'
)

console.log('---')
console.log(`高校 ${universities.length} 所，岗位 ${positions.length} 条`)
const byTier = {}
for (const u of universities) {
  const t = u.tiers[0] || '未分层'
  byTier[t] = (byTier[t] || 0) + 1
}
console.log('层次分布：', Object.entries(byTier).map(([k, v]) => `${k}×${v}`).join('  '))
const byStatus = {}
for (const p of positions) byStatus[p.status] = (byStatus[p.status] || 0) + 1
console.log('状态分布：', Object.entries(byStatus).map(([k, v]) => `${k}×${v}`).join('  '))

if (errors.length) {
  console.error('\n=== 校验错误 ===')
  for (const e of errors) console.error(' -', e)
  process.exit(1)
}
console.log('校验通过 ✔')