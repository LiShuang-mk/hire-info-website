import { useState } from 'react'
import {
  TIER_ORDER,
  CATEGORY_ORDER,
  TIER_META,
  CATEGORY_META,
  STATUS_META,
} from '../constants'
import type { Tier, Category, Status } from '../types'

/** 专业 chips 默认展示数量（其余折叠进"更多"） */
const MAJOR_CHIP_LIMIT = 12

/** 全局筛选状态（由 App 持有，FilterBar 只负责展示与触发变更） */
export interface Filters {
  tiers: Tier[]
  categories: Category[]
  majors: string[]
  status: Status | 'all'
  search: string
  onlyJournalism: boolean
}

interface FilterBarProps {
  filters: Filters
  hasActive: boolean
  onReset: () => void
  onToggleTier: (t: Tier) => void
  onToggleCategory: (c: Category) => void
  majorOptions: { name: string; count: number }[]
  onToggleMajor: (m: string) => void
  onSetStatus: (s: Status | 'all') => void
  onSetSearch: (search: string) => void
  onToggleOnlyJournalism: (v: boolean) => void
}

const statusOptions: { value: Status | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'open', label: STATUS_META.open.label },
  { value: 'upcoming', label: STATUS_META.upcoming.label },
  { value: 'ongoing', label: STATUS_META.ongoing.label },
  { value: 'closed', label: STATUS_META.closed.label },
]

export default function FilterBar({
  filters,
  hasActive,
  onReset,
  onToggleTier,
  onToggleCategory,
  majorOptions,
  onToggleMajor,
  onSetStatus,
  onSetSearch,
  onToggleOnlyJournalism,
}: FilterBarProps) {
  const [showAllMajors, setShowAllMajors] = useState(false)
  const visibleMajors = showAllMajors
    ? majorOptions
    : majorOptions.slice(0, MAJOR_CHIP_LIMIT)
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 shadow-sm">
      {/* 搜索 + 开关 + 重置 */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
            🔍
          </span>
          <input
            value={filters.search}
            onChange={(e) => onSetSearch(e.target.value)}
            type="text"
            placeholder="搜索高校 / 岗位 / 专业 / 部门…"
            className="w-full pl-9 pr-3 py-2.5 sm:py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition"
          />
        </div>

        <label
          className={`flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none px-3 py-2 rounded-xl border transition ${
            filters.onlyJournalism
              ? 'border-amber-300 bg-amber-50 text-amber-700'
              : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
          }`}
        >
          <input
            checked={filters.onlyJournalism}
            onChange={(e) => onToggleOnlyJournalism(e.target.checked)}
            type="checkbox"
            className="accent-amber-500"
          />
          只看新闻/传播可报
        </label>

        {hasActive && (
          <button
            className="text-sm text-sky-600 hover:text-sky-700 hover:underline px-2"
            onClick={onReset}
          >
            清除筛选 ✕
          </button>
        )}
      </div>

      {/* 院校层次 */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 w-16 shrink-0">院校层次</span>
        {TIER_ORDER.map((t) => (
          <button
            key={t}
            className={`px-3 py-2 sm:py-1 rounded-full text-xs font-medium border transition ${
              filters.tiers.includes(t)
                ? `${TIER_META[t].bg} ${TIER_META[t].text} border-current`
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
            }`}
            onClick={() => onToggleTier(t)}
          >
            {TIER_META[t].label}
          </button>
        ))}
      </div>

      {/* 岗位类别 */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 w-16 shrink-0">岗位类别</span>
        {CATEGORY_ORDER.map((c) => (
          <button
            key={c}
            className={`px-3 py-2 sm:py-1 rounded-full text-xs font-medium border transition ${
              filters.categories.includes(c)
                ? `${CATEGORY_META[c].bg} ${CATEGORY_META[c].text} border-current`
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
            }`}
            onClick={() => onToggleCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* 专业要求 */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 w-16 shrink-0">专业要求</span>
        {visibleMajors.map((opt) => (
          <button
            key={opt.name}
            className={`px-3 py-2 sm:py-1 rounded-full text-xs font-medium border transition ${
              filters.majors.includes(opt.name)
                ? 'bg-violet-600 text-white border-violet-600'
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
            }`}
            onClick={() => onToggleMajor(opt.name)}
          >
            {opt.name}
            <span className="ml-1 opacity-60">{opt.count}</span>
          </button>
        ))}
        {majorOptions.length > MAJOR_CHIP_LIMIT && (
          <button
            className="px-3 py-2 sm:py-1 rounded-full text-xs border border-dashed border-slate-300 text-slate-500 hover:bg-slate-100 transition"
            onClick={() => setShowAllMajors((v) => !v)}
          >
            {showAllMajors
              ? '收起 ▴'
              : `更多 ${majorOptions.length - MAJOR_CHIP_LIMIT} ▾`}
          </button>
        )}
      </div>
      <p className="mt-2 pl-16 text-[11px] leading-relaxed text-slate-400">
        多选为"或"关系；仅对公告中写明专业要求的岗位生效，未写明专业的岗位不参与专业筛选。
      </p>

      {/* 报名状态 */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-400 w-16 shrink-0">报名状态</span>
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            className={`px-3 py-2 sm:py-1 rounded-full text-xs font-medium border transition ${
              filters.status === opt.value
                ? 'bg-sky-600 text-white border-sky-600'
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
            }`}
            onClick={() => onSetStatus(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}