import { useMemo, useState } from 'react'
import type { PositionWithUni } from '../types'
import { CATEGORY_META, CATEGORY_ORDER } from '../constants'
import TimelineView from './TimelineView'
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isSameDay,
  parseISO,
  isBefore,
  isAfter,
} from 'date-fns'
import { zhCN } from 'date-fns/locale'

interface CalendarViewProps {
  positions: PositionWithUni[]
  onOpen: (p: PositionWithUni) => void
}

const MAX_CHIPS = 3
/** 图例中展示的岗位类别（排除「其他」） */
const CATEGORY_ORDER_USED = CATEGORY_ORDER.filter((c) => c !== '其他')
const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

export default function CalendarView({ positions, onOpen }: CalendarViewProps) {
  const [subView, setSubView] = useState<'month' | 'timeline'>('month')
  const [current, setCurrent] = useState(() => new Date())
  const [selectedDay, setSelectedDay] = useState<Date | null>(null)

  const monthLabel = format(current, 'yyyy年M月')

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(current), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(current), { weekStartsOn: 1 })
    const arr: Date[] = []
    let d = start
    while (!isAfter(d, end)) {
      arr.push(d)
      d = addDays(d, 1)
    }
    return arr
  }, [current])

  function key(d: Date) {
    return format(d, 'yyyy-MM-dd')
  }
  function opensOn(d: Date) {
    const k = key(d)
    return positions.filter((p) => p.applyStart === k)
  }
  function deadlinesOn(d: Date) {
    const k = key(d)
    return positions.filter((p) => p.applyEnd === k)
  }
  function activeOn(d: Date) {
    return positions.filter((p) => {
      if (!p.applyStart || !p.applyEnd) return false
      return (
        !isBefore(d, parseISO(p.applyStart)) && !isAfter(d, parseISO(p.applyEnd))
      )
    })
  }
  function chipsFor(d: Date) {
    const list: { p: PositionWithUni; type: 'deadline' | 'open' }[] = []
    for (const p of deadlinesOn(d)) list.push({ p, type: 'deadline' })
    for (const p of opensOn(d)) list.push({ p, type: 'open' })
    return list
  }

  const today = new Date()
  const selectedInfo = selectedDay
    ? {
        date: selectedDay,
        label: format(selectedDay, 'yyyy年M月d日 Eeee', { locale: zhCN }),
        opens: opensOn(selectedDay),
        deadlines: deadlinesOn(selectedDay),
        active: activeOn(selectedDay),
      }
    : null

  function prevMonth() {
    setCurrent((c) => subMonths(c, 1))
    setSelectedDay(null)
  }
  function nextMonth() {
    setCurrent((c) => addMonths(c, 1))
    setSelectedDay(null)
  }
  function goToday() {
    const now = new Date()
    setCurrent(now)
    setSelectedDay(now)
  }

  return (
    <div>
      {/* 子视图切换 */}
      <div className="flex items-center gap-2 mb-4">
        <button
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
            subView === 'month'
              ? 'bg-sky-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
          onClick={() => setSubView('month')}
        >
          🗓️ 月视图
        </button>
        <button
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
            subView === 'timeline'
              ? 'bg-sky-600 text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
          onClick={() => setSubView('timeline')}
        >
          📊 时间轴
        </button>
        <span className="text-xs text-slate-400 ml-1">
          共 {positions.length} 个岗位
        </span>
      </div>

      {/* ===== 月视图 ===== */}
      {subView === 'month' && (
        <div>
          <div className="bg-white rounded-2xl border border-slate-200 p-2 sm:p-4 shadow-sm">
            {/* 月份导航 */}
            <div className="flex items-center justify-between mb-3">
              <button
                className="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-500 transition"
                onClick={prevMonth}
              >
                ‹
              </button>
              <div className="text-center">
                <div className="text-lg font-bold text-slate-800">
                  {monthLabel}
                </div>
                <button className="text-xs text-sky-600 hover:underline" onClick={goToday}>
                  回到今天
                </button>
              </div>
              <button
                className="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-500 transition"
                onClick={nextMonth}
              >
                ›
              </button>
            </div>

            {/* 星期表头 */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAYS.map((w) => (
                <div
                  key={w}
                  className="text-center text-xs font-medium text-slate-400 py-1"
                >
                  {w}
                </div>
              ))}
            </div>

            {/* 日历格子 */}
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const chips = chipsFor(day)
                return (
                  <button
                    key={day.toISOString()}
                    className={`relative rounded-lg border p-1 min-h-[74px] text-left flex flex-col transition ${
                      isSameMonth(day, current)
                        ? 'bg-white border-slate-200 hover:border-sky-300'
                        : 'bg-slate-50/60 border-transparent opacity-45'
                    } ${isSameDay(day, today) ? 'ring-2 ring-sky-400' : ''} ${
                      selectedDay && isSameDay(day, selectedDay)
                        ? 'ring-2 ring-sky-500 bg-sky-50'
                        : ''
                    }`}
                    onClick={() => setSelectedDay(day)}
                  >
                    <span
                      className={`text-[11px] font-semibold mb-0.5 ${
                        isSameDay(day, today) ? 'text-sky-600' : 'text-slate-500'
                      }`}
                    >
                      {format(day, 'd')}
                      {isSameDay(day, today) && (
                        <span className="ml-0.5 text-[9px] text-sky-500">今</span>
                      )}
                    </span>

                    <div className="flex flex-col gap-0.5 overflow-hidden">
                      {chips.slice(0, MAX_CHIPS).map((chip) => (
                        <span
                          key={`${chip.type}-${chip.p.id}`}
                          className={`flex items-center gap-1 text-[9px] leading-tight px-1 py-0.5 rounded truncate cursor-pointer ${
                            chip.type === 'deadline'
                              ? 'bg-red-100 text-red-700 font-semibold'
                              : `${CATEGORY_META[chip.p.category].bg} ${CATEGORY_META[chip.p.category].text}`
                          }`}
                          title={`${chip.p.university.name} · ${chip.p.title}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            onOpen(chip.p)
                          }}
                        >
                          {chip.type === 'deadline' ? (
                            <span className="shrink-0 font-bold">截</span>
                          ) : (
                            <span
                              className={`shrink-0 w-1 h-1 rounded-full ${CATEGORY_META[chip.p.category].dot}`}
                            ></span>
                          )}
                          <span className="truncate">{chip.p.university.name}</span>
                        </span>
                      ))}
                      {chips.length > MAX_CHIPS && (
                        <span className="text-[9px] text-slate-400 pl-1">
                          +{chips.length - MAX_CHIPS}
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* 图例 */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="inline-block w-2.5 h-2.5 rounded bg-red-200"></span>
                当日截止
              </span>
              <span className="text-slate-300">|</span>
              {CATEGORY_ORDER_USED.map((c) => (
                <span key={c} className="flex items-center gap-1">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${CATEGORY_META[c].dot}`}
                  ></span>
                  {c}开放
                </span>
              ))}
            </div>
          </div>

          {/* 选中日期的详情面板 */}
          {selectedInfo && (
            <div className="mt-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm fade-up">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-800">
                  📌 {selectedInfo.label} 招聘动态
                </h3>
                <button
                  className="text-slate-400 hover:text-slate-600 text-sm"
                  onClick={() => setSelectedDay(null)}
                >
                  收起 ✕
                </button>
              </div>

              {selectedInfo.opens.length === 0 &&
                selectedInfo.deadlines.length === 0 &&
                selectedInfo.active.length === 0 && (
                  <div className="text-sm text-slate-400 py-2">
                    这一天没有相关的招聘节点。
                  </div>
                )}

              <div className="space-y-4">
                {selectedInfo.deadlines.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-red-600 mb-1.5">
                      ⏰ 当日报名截止
                    </h4>
                    <div className="space-y-1.5">
                      {selectedInfo.deadlines.map((p) => (
                        <button
                          key={'d' + p.id}
                          className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 transition"
                          onClick={() => onOpen(p)}
                        >
                          <span className="font-medium text-slate-800 text-sm">
                            {p.university.name}
                          </span>
                          <span className="text-slate-600 text-sm truncate">
                            {p.title}
                          </span>
                          <span
                            className={`ml-auto shrink-0 px-1.5 py-0.5 rounded text-[10px] ${CATEGORY_META[p.category].bg} ${CATEGORY_META[p.category].text}`}
                          >
                            {p.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedInfo.opens.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-sky-600 mb-1.5">
                      🚀 当日开放报名
                    </h4>
                    <div className="space-y-1.5">
                      {selectedInfo.opens.map((p) => (
                        <button
                          key={'o' + p.id}
                          className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 transition"
                          onClick={() => onOpen(p)}
                        >
                          <span className="font-medium text-slate-800 text-sm">
                            {p.university.name}
                          </span>
                          <span className="text-slate-600 text-sm truncate">
                            {p.title}
                          </span>
                          <span
                            className={`ml-auto shrink-0 px-1.5 py-0.5 rounded text-[10px] ${CATEGORY_META[p.category].bg} ${CATEGORY_META[p.category].text}`}
                          >
                            {p.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedInfo.active.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 mb-1.5">
                      📈 报名窗口进行中（{selectedInfo.active.length}）
                    </h4>
                    <div className="space-y-1.5">
                      {selectedInfo.active.map((p) => (
                        <button
                          key={'a' + p.id}
                          className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 border border-slate-100 transition"
                          onClick={() => onOpen(p)}
                        >
                          <span className="font-medium text-slate-700 text-sm">
                            {p.university.name}
                          </span>
                          <span className="text-slate-500 text-sm truncate">
                            {p.title}
                          </span>
                          <span className="ml-auto shrink-0 text-[10px] text-slate-400">
                            截止 {p.applyEnd}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== 时间轴视图 ===== */}
      {subView === 'timeline' && (
        <TimelineView positions={positions} onOpen={onOpen} />
      )}
    </div>
  )
}