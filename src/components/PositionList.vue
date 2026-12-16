<script setup lang="ts">
import { computed } from 'vue'
import type { PositionWithUni } from '../types'
import {
  TIER_META,
  CATEGORY_META,
  STATUS_META,
} from '../constants'
import { daysUntilDeadline, effectiveStatus, isJournalismFriendly } from '../data'

const props = defineProps<{ positions: PositionWithUni[] }>()
const emit = defineEmits<{ (e: 'open', p: PositionWithUni): void }>()

/** 按报名截止日期升序排列；无截止日期的排在后面 */
const sorted = computed(() => {
  return [...props.positions].sort((a, b) => {
    if (!a.applyEnd && !b.applyEnd) return 0
    if (!a.applyEnd) return 1
    if (!b.applyEnd) return -1
    return a.applyEnd.localeCompare(b.applyEnd)
  })
})

function deadlineLabel(p: PositionWithUni): {
  text: string
  cls: string
} {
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
</script>

<template>
  <div>
    <!-- 空状态 -->
    <div
      v-if="!positions.length"
      class="bg-white rounded-2xl border border-dashed border-slate-300 py-16 text-center"
    >
      <div class="text-4xl mb-3">🔍</div>
      <p class="text-slate-500">没有符合筛选条件的岗位</p>
      <p class="text-slate-400 text-sm mt-1">试试调整或清除筛选条件</p>
    </div>

    <!-- 岗位卡片网格 -->
    <div v-else class="grid md:grid-cols-2 gap-4">
      <article
        v-for="p in sorted"
        :key="p.id"
        class="fade-up bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-sky-200 transition flex flex-col"
      >
        <!-- 头部：高校 + 层次 + 状态 -->
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-semibold text-slate-800">{{
                p.university.name
              }}</span>
              <span
                v-for="t in p.university.tiers"
                :key="t"
                class="px-1.5 py-0.5 rounded text-[10px] font-bold"
                :class="[TIER_META[t].bg, TIER_META[t].text]"
                >{{ TIER_META[t].label }}</span
              >
              <span
                v-if="isJournalismFriendly(p)"
                class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700"
                >新闻可报</span
              >
            </div>
            <h3 class="text-base font-bold text-sky-700 mt-1 leading-snug">
              {{ p.title }}
            </h3>
          </div>
          <span
            class="shrink-0 px-2 py-1 rounded-full text-[11px] font-medium"
            :class="[
              STATUS_META[effectiveStatus(p)].bg,
              STATUS_META[effectiveStatus(p)].text,
            ]"
            >{{ STATUS_META[effectiveStatus(p)].label }}</span
          >
        </div>

        <!-- 基本信息 -->
        <div
          class="mt-2.5 text-[13px] text-slate-500 flex flex-wrap gap-x-4 gap-y-1"
        >
          <span v-if="p.department">📂 {{ p.department }}</span>
          <span v-if="p.degree">🎓 {{ p.degree }}</span>
          <span v-if="p.headcount">👥 招 {{ p.headcount }} 人</span>
        </div>

        <!-- 类别 + 专业 -->
        <div class="mt-3">
          <span
            class="inline-block px-2 py-0.5 rounded-md text-xs font-medium"
            :class="[CATEGORY_META[p.category].bg, CATEGORY_META[p.category].text]"
            >{{ p.category }}</span
          >
          <div class="mt-2 flex flex-wrap gap-1.5">
            <span
              v-for="m in p.majors"
              :key="m"
              class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs"
              >{{ m }}</span
            >
          </div>
        </div>

        <!-- 备注 -->
        <p v-if="p.notes" class="mt-3 text-xs text-slate-400 leading-relaxed">
          {{ p.notes }}
        </p>

        <!-- 底部：截止时间 + 操作 -->
        <div
          class="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100 mt-4"
        >
          <span class="text-xs" :class="deadlineLabel(p).cls">{{
            deadlineLabel(p).text
          }}</span>
          <div class="flex items-center gap-2 shrink-0">
            <a
              v-if="p.sourceUrl"
              :href="p.sourceUrl"
              target="_blank"
              rel="noopener"
              class="text-xs text-slate-500 hover:text-sky-600 hover:underline"
              >原文 ↗</a
            >
            <button
              class="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium transition"
              @click="emit('open', p)"
            >
              详情
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>