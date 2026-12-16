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

// ---------- 高校 id 映射（键为去掉空格与括号内容后的校名） ----------
const ID_MAP = {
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
    const key = normalizeName(name)
    const id = ID_MAP[key]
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
    if (extra) note = note ? `原校名说明：${extra}。${note}` : `原校名说明：${extra}。`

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