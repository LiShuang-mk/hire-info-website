import { useMemo } from 'react'
import type { PositionWithUni, Tier, University } from '../types'
import { TIER_ORDER, TIER_META, CATEGORY_META, STATUS_META } from '../constants'
import { effectiveStatus, daysUntilDeadline } from '../data'

interface UniversityGroupsProps {
  positions: PositionWithUni[]
  onOpen: (p: PositionWithUni) => void
}

interface UniGroup {
  uni: University
  positions: PositionWithUni[]
}

export default function UniversityGroups({
  positions,
  onOpen,
}: UniversityGroupsProps) {
  /** 先按高校分组，再按院校层次归类（取该高校在 TIER_ORDER 中最高的一档） */
  const grouped = useMemo(() => {
    const result = {} as Record<Tier, UniGroup[]>
    for (const t of TIER_ORDER) result[t] = []

    const byUni = new Map<string, PositionWithUni[]>()
    for (const p of positions) {
      if (!byUni.has(p.universityId)) byUni.set(p.universityId, [])
      byUni.get(p.universityId)!.push(p)
    }

    for (const [, ps] of byUni) {
      const uni = ps[0].university
      const primaryTier = TIER_ORDER.find((t) => uni.tiers.includes(t))
      if (primaryTier) result[primaryTier].push({ uni, positions: ps })
    }
    for (const t of TIER_ORDER) {
      result[t].sort((a, b) => a.uni.name.localeCompare(b.uni.name, 'zh-CN'))
    }
    return result
  }, [positions])

  const totalUnis = useMemo(
    () => TIER_ORDER.reduce((n, t) => n + grouped[t].length, 0),
    [grouped],
  )

  return (
    <div>
      {positions.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 py-16 text-center">
          <div className="text-4xl mb-3">🏫</div>
          <p className="text-slate-500">没有符合筛选条件的高校/岗位</p>
        </div>
      )}

      {positions.length > 0 && (
        <div className="space-y-6">
          <p className="text-sm text-slate-500">
            共 {totalUnis} 所高校 · 按院校层次分组展示
          </p>

          {TIER_ORDER.map((tier) =>
            grouped[tier].length > 0 ? (
              <section key={tier}>
                {/* 层次标题 */}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${TIER_META[tier].solid}`}></span>
                  <h2 className="text-lg font-bold text-slate-800">
                    {TIER_META[tier].label}
                  </h2>
                  <span className="text-sm text-slate-400">
                    {grouped[tier].length} 所
                  </span>
                </div>

                {/* 高校卡片网格 */}
                <div className="grid md:grid-cols-2 gap-4">
                  {grouped[tier].map((g) => (
                    <div
                      key={g.uni.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                    >
                      {/* 高校头部 */}
                      <div
                        className={`px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 ${TIER_META[tier].bg}`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-slate-800">
                              {g.uni.name}
                            </span>
                            {g.uni.tiers.map((t) => (
                              <span
                                key={t}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/70 ${TIER_META[t].text}`}
                              >
                                {TIER_META[t].label}
                              </span>
                            ))}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {g.uni.province} · {g.uni.city}
                          </div>
                        </div>
                        {g.uni.hrUrl && (
                          <a
                            href={g.uni.hrUrl}
                            target="_blank"
                            rel="noopener"
                            className="shrink-0 text-xs text-sky-600 hover:underline"
                          >
                            人事处 ↗
                          </a>
                        )}
                      </div>

                      {/* 调研备注（招聘节奏/盯防建议） */}
                      {g.uni.note && (
                        <div className="px-4 py-2.5 bg-amber-50/60 border-b border-slate-100 text-xs text-amber-800/90 leading-relaxed [overflow-wrap:anywhere]">
                          💡 {g.uni.note}
                        </div>
                      )}

                      {/* 岗位列表 */}
                      <ul className="divide-y divide-slate-50">
                        {g.positions.map((p) => (
                          <li
                            key={p.id}
                            className="px-4 py-2.5 hover:bg-sky-50/50 cursor-pointer transition"
                            onClick={() => onOpen(p)}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-slate-700 text-sm truncate">
                                {p.title}
                              </span>
                              <span
                                className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] ${CATEGORY_META[p.category].bg} ${CATEGORY_META[p.category].text}`}
                              >
                                {p.category}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
                              <span className="text-slate-400 truncate">
                                {p.majors.join('、')}
                              </span>
                              {p.applyEnd ? (
                                <span
                                  className={`shrink-0 ${(daysUntilDeadline(p) ?? 99) < 0 ? 'text-slate-300' : 'text-slate-500'}`}
                                >
                                  截止 {p.applyEnd}
                                </span>
                              ) : (
                                <span
                                  className={`shrink-0 px-1.5 py-0.5 rounded-full ${STATUS_META[effectiveStatus(p)].bg} ${STATUS_META[effectiveStatus(p)].text}`}
                                >
                                  {STATUS_META[effectiveStatus(p)].label}
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ) : null,
          )}
        </div>
      )}
    </div>
  )
}