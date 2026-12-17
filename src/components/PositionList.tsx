import { useMemo } from 'react'
import type { PositionWithUni } from '../types'
import { TIER_META, CATEGORY_META, STATUS_META } from '../constants'
import { daysUntilDeadline, effectiveStatus, isJournalismFriendly } from '../data'

interface PositionListProps {
  positions: PositionWithUni[]
  onOpen: (p: PositionWithUni) => void
}

/** 按报名截止日期升序排列；无截止日期的排在后面 */
function sortPositions(positions: PositionWithUni[]): PositionWithUni[] {
  return [...positions].sort((a, b) => {
    if (!a.applyEnd && !b.applyEnd) return 0
    if (!a.applyEnd) return 1
    if (!b.applyEnd) return -1
    return a.applyEnd.localeCompare(b.applyEnd)
  })
}

function deadlineLabel(p: PositionWithUni): { text: string; cls: string } {
  const status = effectiveStatus(p)
  if (status === 'ongoing') return { text: '常年招聘', cls: 'text-purple-600' }
  if (!p.applyEnd) return { text: '详见公告', cls: 'text-slate-400' }
  const days = daysUntilDeadline(p)
  if (days === null) return { text: '详见公告', cls: 'text-slate-400' }
  if (days < 0)
    return { text: `已于 ${p.applyEnd} 截止`, cls: 'text-slate-400 line-through' }
  if (days === 0) return { text: '今天截止！', cls: 'text-red-600 font-semibold' }
  if (days <= 7)
    return { text: `仅剩 ${days} 天 · ${p.applyEnd}`, cls: 'text-red-600 font-semibold' }
  if (days <= 30)
    return { text: `剩 ${days} 天 · ${p.applyEnd}`, cls: 'text-amber-600' }
  return { text: `${p.applyEnd} 截止`, cls: 'text-slate-500' }
}

export default function PositionList({ positions, onOpen }: PositionListProps) {
  const sorted = useMemo(() => sortPositions(positions), [positions])

  return (
    <div>
      {/* 空状态 */}
      {positions.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 py-16 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <p className="text-slate-500">没有符合筛选条件的岗位</p>
          <p className="text-slate-400 text-sm mt-1">试试调整或清除筛选条件</p>
        </div>
      )}

      {/* 岗位卡片网格 */}
      {positions.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          {sorted.map((p) => {
            const status = effectiveStatus(p)
            const deadline = deadlineLabel(p)
            return (
              <article
                key={p.id}
                className="fade-up bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-sky-200 transition flex flex-col [overflow-wrap:anywhere]"
              >
                {/* 头部：高校 + 层次 + 状态 */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-slate-800">
                        {p.university.name}
                      </span>
                      {p.university.tiers.map((t) => (
                        <span
                          key={t}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${TIER_META[t].bg} ${TIER_META[t].text}`}
                        >
                          {TIER_META[t].label}
                        </span>
                      ))}
                      {isJournalismFriendly(p) && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">
                          新闻可报
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-sky-700 mt-1 leading-snug break-words">
                      {p.title}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-1 rounded-full text-[11px] font-medium ${STATUS_META[status].bg} ${STATUS_META[status].text}`}
                  >
                    {STATUS_META[status].label}
                  </span>
                </div>

                {/* 基本信息 */}
                <div className="mt-2.5 text-[13px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                  {p.department && <span>📂 {p.department}</span>}
                  {p.degree && <span>🎓 {p.degree}</span>}
                  {p.headcount ? <span>👥 招 {p.headcount} 人</span> : null}
                </div>

                {/* 类别 + 专业 */}
                <div className="mt-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${CATEGORY_META[p.category].bg} ${CATEGORY_META[p.category].text}`}
                  >
                    {p.category}
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {p.majors.map((m) => (
                      <span
                        key={m}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 备注 */}
                {p.notes && (
                  <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                    {p.notes}
                  </p>
                )}

                {/* 底部：截止时间 + 操作 */}
                <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100 mt-4">
                  <span className={`text-xs ${deadline.cls}`}>{deadline.text}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {p.sourceUrl && (
                      <a
                        href={p.sourceUrl}
                        target="_blank"
                        rel="noopener"
                        className="text-xs text-slate-500 hover:text-sky-600 hover:underline"
                      >
                        原文 ↗
                      </a>
                    )}
                    <button
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium transition"
                      onClick={() => onOpen(p)}
                    >
                      详情
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}