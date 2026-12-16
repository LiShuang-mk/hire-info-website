import type { Tier, Category, Status } from './types'

/** 院校层次展示顺序 */
export const TIER_ORDER: Tier[] = ['985', '211', '双一流', '双非', '大专']

export const TIER_META: Record<
  Tier,
  { label: string; text: string; bg: string; solid: string }
> = {
  '985': { label: '985', text: 'text-rose-700', bg: 'bg-rose-50', solid: 'bg-rose-500' },
  '211': { label: '211', text: 'text-amber-700', bg: 'bg-amber-50', solid: 'bg-amber-500' },
  双一流: { label: '双一流', text: 'text-sky-700', bg: 'bg-sky-50', solid: 'bg-sky-500' },
  双非: { label: '双非', text: 'text-emerald-700', bg: 'bg-emerald-50', solid: 'bg-emerald-500' },
  大专: { label: '大专', text: 'text-violet-700', bg: 'bg-violet-50', solid: 'bg-violet-500' },
}

/** 岗位类别展示顺序 */
export const CATEGORY_ORDER: Category[] = [
  '辅导员',
  '行政',
  '宣传/编辑',
  '专任教师',
  '博士后',
  '实验技术',
  '其他',
]

export const CATEGORY_META: Record<
  Category,
  { text: string; bg: string; dot: string; bar: string }
> = {
  辅导员: { text: 'text-blue-700', bg: 'bg-blue-50', dot: 'bg-blue-500', bar: 'bg-blue-500' },
  行政: { text: 'text-emerald-700', bg: 'bg-emerald-50', dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  '宣传/编辑': { text: 'text-rose-700', bg: 'bg-rose-50', dot: 'bg-rose-500', bar: 'bg-rose-500' },
  专任教师: { text: 'text-violet-700', bg: 'bg-violet-50', dot: 'bg-violet-500', bar: 'bg-violet-500' },
  博士后: { text: 'text-amber-700', bg: 'bg-amber-50', dot: 'bg-amber-500', bar: 'bg-amber-500' },
  实验技术: { text: 'text-cyan-700', bg: 'bg-cyan-50', dot: 'bg-cyan-500', bar: 'bg-cyan-500' },
  其他: { text: 'text-slate-600', bg: 'bg-slate-100', dot: 'bg-slate-500', bar: 'bg-slate-500' },
}

export const STATUS_META: Record<
  Status,
  { label: string; text: string; bg: string }
> = {
  open: { label: '报名中', text: 'text-green-700', bg: 'bg-green-100' },
  upcoming: { label: '即将开放', text: 'text-blue-700', bg: 'bg-blue-100' },
  closed: { label: '已结束', text: 'text-slate-500', bg: 'bg-slate-100' },
  ongoing: { label: '常年招聘', text: 'text-purple-700', bg: 'bg-purple-100' },
}

/** 判断岗位专业是否与新闻/传播相关的关键词 */
export const JOURNALISM_KEYWORDS = [
  '新闻',
  '传播',
  '中文',
  '汉语',
  '思政',
  '政治',
  '宣传',
  '马列',
  '马克思',
  '文学',
  '媒体',
  '出版',
]