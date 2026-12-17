import universitiesJson from './universities.json'
import positionsJson from './positions.json'
import type { University, Position, PositionWithUni, Status } from '../types'
import { JOURNALISM_KEYWORDS } from '../constants'
import {
  parseISO,
  differenceInCalendarDays,
  isBefore,
  isAfter,
  startOfDay,
} from 'date-fns'

export const universities = universitiesJson as University[]
export const positions = positionsJson as Position[]

const uniMap = new Map<string, University>(universities.map((u) => [u.id, u]))

export function getUniversity(id: string): University | undefined {
  return uniMap.get(id)
}

/** 岗位联表（附带高校信息），并过滤掉引用缺失的记录 */
export const positionsWithUni: PositionWithUni[] = positions
  .map((p) => {
    const university = uniMap.get(p.universityId)
    return university ? { ...p, university } : null
  })
  .filter((p): p is PositionWithUni => p !== null)

/**
 * 岗位是否满足专业筛选条件：
 * 任一选中专业命中岗位任一需求专业即通过（双向包含，兼容"法学（法律）"之类写法）；
 * 选中"不限/专业不限"时同样覆盖两种写法。未写明专业的岗位不参与专业筛选。
 */
export function matchesMajorFilter(p: Position, selected: string[]): boolean {
  if (selected.length === 0) return true
  return p.majors.some((m) =>
    selected.some((s) =>
      s.includes('不限')
        ? m.includes('不限')
        : m === s || m.includes(s) || s.includes(m),
    ),
  )
}

/** 岗位需求专业是否与新闻/传播相关 */
export function isJournalismFriendly(p: Position): boolean {
  return p.majors.some((m) =>
    JOURNALISM_KEYWORDS.some((k) => m.includes(k))
  )
}

/** 距截止日期的天数（负数=已过期，null=无截止日期） */
export function daysUntilDeadline(p: Position): number | null {
  if (!p.applyEnd) return null
  return differenceInCalendarDays(parseISO(p.applyEnd), new Date())
}

/**
 * 运行时的有效状态：
 * 若已过截止日期，则视为 closed（即使数据里仍写着 open）。
 * 这样静态站点无需重新构建也能正确显示过期状态。
 */
export function effectiveStatus(p: Position): Status {
  if (p.status === 'ongoing') return 'ongoing'
  const today = startOfDay(new Date())
  if (p.applyEnd && isBefore(parseISO(p.applyEnd), today)) return 'closed'
  if (p.applyStart && isAfter(parseISO(p.applyStart), today)) return 'upcoming'
  return p.status
}

/** 岗位是否仍在报名窗口内（用于日历/时间轴高亮） */
export function isOpenOn(p: Position, day: Date): boolean {
  if (!p.applyStart && !p.applyEnd) return false
  const start = p.applyStart ? parseISO(p.applyStart) : null
  const end = p.applyEnd ? parseISO(p.applyEnd) : null
  const afterStart = start ? !isBefore(day, start) : true
  const beforeEnd = end ? !isAfter(day, end) : true
  return afterStart && beforeEnd
}