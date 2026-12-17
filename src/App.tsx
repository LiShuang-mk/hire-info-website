import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  universities,
  positionsWithUni,
  isJournalismFriendly,
  effectiveStatus,
  matchesMajorFilter,
} from './data'
import type { Tier, Category, Status, PositionWithUni } from './types'
import FilterBar, { type Filters } from './components/FilterBar'
import PositionList from './components/PositionList'
import CalendarView from './components/CalendarView'
import UniversityGroups from './components/UniversityGroups'
import PositionModal from './components/PositionModal'

type Tab = 'list' | 'calendar' | 'universities'

const TABS: { key: Tab; label: string }[] = [
  { key: 'list', label: '📋 岗位列表' },
  { key: 'calendar', label: '🗓️ 招聘日历' },
  { key: 'universities', label: '🏫 高校分类' },
]

const EMPTY_FILTERS: Filters = {
  tiers: [],
  categories: [],
  majors: [],
  status: 'all',
  search: '',
  onlyJournalism: false,
}

export default function App() {
  const [tab, setTab] = useState<Tab>('list')
  // 模拟 Vue <Transition mode="out-in">：先淡出旧视图，再切换并淡入新视图
  const [renderedTab, setRenderedTab] = useState<Tab>('list')
  const [fadeVisible, setFadeVisible] = useState(true)

  /** 全局筛选状态（传给 FilterBar 并驱动各视图） */
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)

  useEffect(() => {
    if (tab === renderedTab) {
      setFadeVisible(true)
      return
    }
    setFadeVisible(false)
    const timer = setTimeout(() => {
      setRenderedTab(tab)
      setFadeVisible(true)
    }, 180)
    return () => clearTimeout(timer)
  }, [tab, renderedTab])

  const resetFilters = useCallback(() => setFilters(EMPTY_FILTERS), [])

  const toggleTier = useCallback((t: Tier) => {
    setFilters((f) => ({
      ...f,
      tiers: f.tiers.includes(t) ? f.tiers.filter((x) => x !== t) : [...f.tiers, t],
    }))
  }, [])

  const toggleCategory = useCallback((c: Category) => {
    setFilters((f) => ({
      ...f,
      categories: f.categories.includes(c)
        ? f.categories.filter((x) => x !== c)
        : [...f.categories, c],
    }))
  }, [])

  const toggleMajor = useCallback((m: string) => {
    setFilters((f) => ({
      ...f,
      majors: f.majors.includes(m)
        ? f.majors.filter((x) => x !== m)
        : [...f.majors, m],
    }))
  }, [])

  const setStatus = useCallback((status: Status | 'all') => {
    setFilters((f) => ({ ...f, status }))
  }, [])

  const setSearch = useCallback((search: string) => {
    setFilters((f) => ({ ...f, search }))
  }, [])

  const setOnlyJournalism = useCallback((onlyJournalism: boolean) => {
    setFilters((f) => ({ ...f, onlyJournalism }))
  }, [])

  const hasActiveFilter = useMemo(
    () =>
      filters.tiers.length > 0 ||
      filters.categories.length > 0 ||
      filters.majors.length > 0 ||
      filters.status !== 'all' ||
      filters.onlyJournalism ||
      filters.search.trim() !== '',
    [filters],
  )

  /** 专业选项：按含该专业的岗位数降序（同数按拼音） */
  const majorOptions = useMemo(() => {
    const cnt = new Map<string, number>()
    for (const p of positionsWithUni)
      for (const m of p.majors) cnt.set(m, (cnt.get(m) ?? 0) + 1)
    return [...cnt.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort(
        (a, b) =>
          b.count - a.count || a.name.localeCompare(b.name, 'zh-Hans-CN'),
      )
  }, [])

  /** 应用全部筛选后的岗位 */
  const filtered = useMemo<PositionWithUni[]>(
    () =>
      positionsWithUni.filter((p) => {
        if (
          filters.tiers.length > 0 &&
          !p.university.tiers.some((t) => filters.tiers.includes(t))
        )
          return false
        if (
          filters.categories.length > 0 &&
          !filters.categories.includes(p.category)
        )
          return false
        if (filters.status !== 'all' && effectiveStatus(p) !== filters.status)
          return false
        if (!matchesMajorFilter(p, filters.majors)) return false
        if (filters.onlyJournalism && !isJournalismFriendly(p)) return false
        if (filters.search.trim()) {
          const q = filters.search.trim().toLowerCase()
          const hay = [
            p.university.name,
            p.title,
            p.department ?? '',
            ...p.majors,
          ]
            .join(' ')
            .toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      }),
    [filters],
  )

  /** 顶部统计（基于全量数据） */
  const stats = useMemo(() => {
    const all = positionsWithUni
    // 收录高校 = 入库高校总数（与"高校分类"标签页口径一致），而非仅有岗位的高校数
    const uniCount = universities.length
    const openCount = all.filter((p) => effectiveStatus(p) === 'open').length
    const journalismCount = all.filter(isJournalismFriendly).length
    return { uniCount, total: all.length, openCount, journalismCount }
  }, [])

  const [selected, setSelected] = useState<PositionWithUni | null>(null)
  const openDetail = useCallback((p: PositionWithUni) => setSelected(p), [])
  const closeDetail = useCallback(() => setSelected(null), [])

  const buildTime = useMemo(
    () =>
      new Date(__BUILD_TIME__).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    [],
  )

  return (
    <div className="min-h-screen flex flex-col">
      {/* 顶部 Header */}
      <header className="bg-gradient-to-br from-sky-600 via-sky-600 to-indigo-700 text-white">
        <div className="max-w-6xl mx-auto px-4 pt-8 pb-7">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎓</span>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                高校招聘信息聚合
              </h1>
              <p className="text-sky-100 text-sm mt-1">
                为新闻学硕士求职定制 · 辅导员 / 行政 / 宣传 / 教师等岗位
              </p>
            </div>
          </div>

          {/* 统计卡片 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            <div className="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
              <div className="text-2xl font-bold">{stats.uniCount}</div>
              <div className="text-xs text-sky-100 mt-0.5">收录高校</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-xs text-sky-100 mt-0.5">岗位总数</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
              <div className="text-2xl font-bold text-green-200">
                {stats.openCount}
              </div>
              <div className="text-xs text-sky-100 mt-0.5">报名中</div>
            </div>
            <div className="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
              <div className="text-2xl font-bold text-amber-200">
                {stats.journalismCount}
              </div>
              <div className="text-xs text-sky-100 mt-0.5">新闻/传播可报</div>
            </div>
          </div>
        </div>
      </header>

      {/* 主体 */}
      <main className="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
        {/* 标签页导航 */}
        <nav className="flex flex-wrap gap-2 mb-5">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                tab === t.key
                  ? 'bg-sky-600 text-white shadow'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* 筛选栏 */}
        <FilterBar
          filters={filters}
          hasActive={hasActiveFilter}
          onReset={resetFilters}
          onToggleTier={toggleTier}
          onToggleCategory={toggleCategory}
          majorOptions={majorOptions}
          onToggleMajor={toggleMajor}
          onSetStatus={setStatus}
          onSetSearch={setSearch}
          onToggleOnlyJournalism={setOnlyJournalism}
        />

        {/* 各视图（fade 过渡：等价于 Vue <Transition name="fade" mode="out-in">） */}
        <div
          style={{
            opacity: fadeVisible ? 1 : 0,
            transition: 'opacity 0.18s ease',
          }}
        >
          {renderedTab === 'list' && (
            <PositionList key="list" positions={filtered} onOpen={openDetail} />
          )}
          {renderedTab === 'calendar' && (
            <CalendarView
              key="calendar"
              positions={filtered}
              onOpen={openDetail}
            />
          )}
          {renderedTab === 'universities' && (
            <UniversityGroups
              key="universities"
              positions={filtered}
              onOpen={openDetail}
            />
          )}
        </div>
      </main>

      {/* 页脚 */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-5 text-xs text-slate-500 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <p>
            信息整理自各高校公开发布的招聘公告，请以学校官方原文为准。
            数据持续更新中。
          </p>
          <p>页面构建时间：{buildTime}</p>
        </div>
      </footer>

      {/* 岗位详情弹窗 */}
      {selected && <PositionModal position={selected} onClose={closeDetail} />}
    </div>
  )
}