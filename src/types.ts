// 院校层次
export type Tier = '985' | '211' | '双一流' | '双非' | '大专'

// 岗位类别
export type Category =
  | '辅导员'
  | '行政'
  | '专任教师'
  | '博士后'
  | '宣传/编辑'
  | '实验技术'
  | '其他'

// 招聘状态
export type Status = 'open' | 'upcoming' | 'closed' | 'ongoing'

export interface University {
  id: string
  name: string
  tiers: Tier[]
  province: string
  city: string
  /** 人事处/招聘网站 */
  hrUrl?: string | null
  /** 学校官网 */
  website?: string | null
  /** 调研备注：招聘节奏、盯防建议等 */
  note?: string | null
}

export interface Position {
  id: string
  universityId: string
  /** 岗位名称 */
  title: string
  category: Category
  /** 招聘部门/学院 */
  department?: string | null
  /** 需求专业 */
  majors: string[]
  /** 学历要求 */
  degree?: string | null
  /** 招聘人数 */
  headcount?: number | null
  /** 报名开始日期 YYYY-MM-DD */
  applyStart?: string | null
  /** 报名截止日期 YYYY-MM-DD */
  applyEnd?: string | null
  status: Status
  /** 公告来源 URL */
  sourceUrl?: string | null
  notes?: string | null
}

/** 岗位 + 所属高校（联表后的视图对象） */
export interface PositionWithUni extends Position {
  university: University
}