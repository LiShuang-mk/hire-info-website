import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { PositionWithUni } from '../types'
import { TIER_META, CATEGORY_META, STATUS_META } from '../constants'
import { effectiveStatus, isJournalismFriendly } from '../data'

interface PositionModalProps {
  position: PositionWithUni
  onClose: () => void
}

export default function PositionModal({ position: p, onClose }: PositionModalProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const status = effectiveStatus(p)

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4"
      onClick={(e) => {
        // 等价于 Vue 的 @click.self：仅点击外层自身时关闭
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"></div>

      <div className="fade-up relative bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl [overflow-wrap:anywhere]">
        {/* 头部 */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-100 px-5 py-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-800 leading-snug">
              {p.title}
            </h2>
            <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
              <span className="text-sky-700 font-medium text-sm">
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
            </div>
          </div>
          <button
            className="shrink-0 w-10 h-10 sm:w-8 sm:h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition text-lg leading-none"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* 详情 */}
        <div className="px-5 py-4 space-y-3 text-sm">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2 py-1 rounded-md text-xs font-medium ${CATEGORY_META[p.category].bg} ${CATEGORY_META[p.category].text}`}
            >
              {p.category}
            </span>
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_META[status].bg} ${STATUS_META[status].text}`}
            >
              {STATUS_META[status].label}
            </span>
            {isJournalismFriendly(p) && (
              <span className="px-2 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-700">
                📰 新闻/传播专业可报
              </span>
            )}
          </div>

          <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2.5">
            {p.department && (
              <>
                <dt className="text-slate-400">招聘单位</dt>
                <dd className="text-slate-700">{p.department}</dd>
              </>
            )}
            {p.degree && (
              <>
                <dt className="text-slate-400">学历要求</dt>
                <dd className="text-slate-700">{p.degree}</dd>
              </>
            )}
            {p.headcount ? (
              <>
                <dt className="text-slate-400">招聘人数</dt>
                <dd className="text-slate-700">{p.headcount} 人</dd>
              </>
            ) : null}
            <dt className="text-slate-400">报名窗口</dt>
            <dd className="text-slate-700">
              {p.applyStart || p.applyEnd ? (
                <span>
                  {p.applyStart || '—'} 至 {p.applyEnd || '—'}
                </span>
              ) : (
                <span className="text-slate-400">详见原公告</span>
              )}
            </dd>
            {p.majors.length > 0 && (
              <>
                <dt className="text-slate-400 align-top pt-0.5">需求专业</dt>
                <dd>
                  <div className="flex flex-wrap gap-1.5">
                    {p.majors.map((m) => (
                      <span
                        key={m}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </dd>
              </>
            )}
            {p.notes && (
              <>
                <dt className="text-slate-400 align-top pt-0.5">备注</dt>
                <dd className="text-slate-600 leading-relaxed">{p.notes}</dd>
              </>
            )}
          </dl>

          {/* 链接 */}
          <div className="pt-2 flex flex-col gap-2">
            {p.sourceUrl && (
              <a
                href={p.sourceUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition"
              >
                查看官方招聘公告 ↗
              </a>
            )}
            {p.university.hrUrl && (
              <a
                href={p.university.hrUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm transition"
              >
                访问{p.university.name}人事处网站 ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}