import { useMemo } from 'react'
import type { PositionWithUni } from '../types'
import { CATEGORY_META } from '../constants'
import { parseISO, differenceInDays, format } from 'date-fns'

interface TimelineViewProps {
  positions: PositionWithUni[]
  onOpen: (p: PositionWithUni) => void
}

export default function TimelineView({ positions, onOpen }: TimelineViewProps) {
  const today = new Date()
  // 时间轴范围：当月 1 号 → 2027 年 6 月底（覆盖求职关键期）
  const rangeStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const rangeEnd = new Date(2027, 5, 30)
  const totalDays = differenceInDays(rangeEnd, rangeStart) + 1

  function pctOf(dateStr: string): number {
    const offset = differenceInDays(parseISO(dateStr), rangeStart)
    return Math.max(0, Math.min(100, (offset / totalDays) * 100))
  }
  const todayPct = Math.max(
    0,
    Math.min(100, (differenceInDays(today, rangeStart) / totalDays) * 100),
  )

  const monthTicks = useMemo(() => {
    const arr: { label: string; pct: number }[] = []
    let d = new Date(rangeStart)
    while (d <= rangeEnd) {
      arr.push({
        label: format(d, 'yyyy年M月'),
        pct: (differenceInDays(d, rangeStart) / totalDays) * 100,
      })
      d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
    }
    return arr
  }, [])

  const rows = useMemo(
    () =>
      [...positions].sort((a, b) => {
        if (!a.applyStart && !b.applyStart) return 0
        if (!a.applyStart) return 1
        if (!b.applyStart) return -1
        return a.applyStart.localeCompare(b.applyStart)
      }),
    [positions],
  )

  function barStyle(p: PositionWithUni) {
    if (p.applyStart && p.applyEnd) {
      const left = pctOf(p.applyStart)
      const right = pctOf(p.applyEnd)
      return {
        left: left + '%',
        width: Math.max(right - left, 1.5) + '%',
      }
    }
    return null
  }
  function barTitle(p: PositionWithUni) {
    return `${p.university.name} · ${p.title}\n报名：${p.applyStart || '?'} 至 ${
      p.applyEnd || '?'
    }`
  }

  return (
    <div>
      {positions.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 py-16 text-center">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-slate-500">没有可展示的岗位</p>
        </div>
      )}

      {positions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs text-slate-400 mb-3">
            横条表示报名窗口，<span className="text-slate-500">右端为报名截止</span>；红色竖线为今天。点击横条查看详情。
          </p>

          <div className="overflow-x-auto">
            <div className="min-w-[640px] flex">
              {/* 左侧高校/岗位标签 */}
              <div className="w-44 shrink-0">
                <div className="h-7"></div>
                {rows.map((p) => (
                  <div
                    key={'l' + p.id}
                    className="h-10 flex flex-col justify-center pr-2 cursor-pointer group"
                    onClick={() => onOpen(p)}
                  >
                    <div className="text-[11px] font-semibold text-slate-700 truncate group-hover:text-sky-600">
                      {p.university.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {p.title}
                    </div>
                  </div>
                ))}
              </div>

              {/* 右侧时间轨道 */}
              <div className="flex-1 relative">
                {/* 月份刻度 */}
                <div className="h-7 relative border-b border-slate-200">
                  {monthTicks.map((t) => (
                    <span
                      key={t.label}
                      className="absolute top-1 text-[10px] text-slate-400 -translate-x-1/2 whitespace-nowrap"
                      style={{ left: t.pct + '%' }}
                    >
                      {t.label}
                    </span>
                  ))}
                </div>

                {/* 今日参考线 */}
                <div
                  className="absolute top-7 bottom-0 w-px bg-red-400/80 z-10 pointer-events-none"
                  style={{ left: todayPct + '%' }}
                ></div>

                {/* 岗位条 */}
                {rows.map((p) => {
                  const style = barStyle(p)
                  return (
                    <div
                      key={'r' + p.id}
                      className="h-10 relative border-b border-slate-50"
                    >
                      {style ? (
                        <div
                          className={`absolute top-1/2 -translate-y-1/2 h-3.5 rounded-full cursor-pointer hover:opacity-80 hover:scale-y-125 transition ${CATEGORY_META[p.category].bar}`}
                          style={style}
                          title={barTitle(p)}
                          onClick={() => onOpen(p)}
                        ></div>
                      ) : (
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-300">
                          未标注日期
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}