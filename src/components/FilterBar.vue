<script setup lang="ts">
import {
  TIER_ORDER,
  CATEGORY_ORDER,
  TIER_META,
  CATEGORY_META,
  STATUS_META,
} from '../constants'
import type { Tier, Category, Status } from '../types'

const props = defineProps<{
  filters: {
    tiers: Tier[]
    categories: Category[]
    status: Status | 'all'
    search: string
    onlyJournalism: boolean
  }
  hasActive: boolean
}>()

const emit = defineEmits<{ (e: 'reset'): void }>()

function toggleTier(t: Tier) {
  const i = props.filters.tiers.indexOf(t)
  if (i >= 0) props.filters.tiers.splice(i, 1)
  else props.filters.tiers.push(t)
}
function toggleCategory(c: Category) {
  const i = props.filters.categories.indexOf(c)
  if (i >= 0) props.filters.categories.splice(i, 1)
  else props.filters.categories.push(c)
}

const statusOptions: { value: Status | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'open', label: STATUS_META.open.label },
  { value: 'upcoming', label: STATUS_META.upcoming.label },
  { value: 'ongoing', label: STATUS_META.ongoing.label },
  { value: 'closed', label: STATUS_META.closed.label },
]
</script>

<template>
  <div class="bg-white rounded-2xl border border-slate-200 p-4 mb-5 shadow-sm">
    <!-- 搜索 + 开关 + 重置 -->
    <div class="flex flex-wrap items-center gap-3">
      <div class="relative flex-1 min-w-[220px]">
        <span
          class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm"
          >🔍</span
        >
        <input
          v-model="filters.search"
          type="text"
          placeholder="搜索高校 / 岗位 / 专业 / 部门…"
          class="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition"
        />
      </div>

      <label
        class="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none px-3 py-2 rounded-xl border transition"
        :class="
          filters.onlyJournalism
            ? 'border-amber-300 bg-amber-50 text-amber-700'
            : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
        "
      >
        <input
          v-model="filters.onlyJournalism"
          type="checkbox"
          class="accent-amber-500"
        />
        只看新闻/传播可报
      </label>

      <button
        v-if="hasActive"
        class="text-sm text-sky-600 hover:text-sky-700 hover:underline px-2"
        @click="emit('reset')"
      >
        清除筛选 ✕
      </button>
    </div>

    <!-- 院校层次 -->
    <div class="mt-3 flex flex-wrap items-center gap-2">
      <span class="text-xs text-slate-400 w-16 shrink-0">院校层次</span>
      <button
        v-for="t in TIER_ORDER"
        :key="t"
        class="px-3 py-1 rounded-full text-xs font-medium border transition"
        :class="
          filters.tiers.includes(t)
            ? `${TIER_META[t].bg} ${TIER_META[t].text} border-current`
            : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
        "
        @click="toggleTier(t)"
      >
        {{ TIER_META[t].label }}
      </button>
    </div>

    <!-- 岗位类别 -->
    <div class="mt-2 flex flex-wrap items-center gap-2">
      <span class="text-xs text-slate-400 w-16 shrink-0">岗位类别</span>
      <button
        v-for="c in CATEGORY_ORDER"
        :key="c"
        class="px-3 py-1 rounded-full text-xs font-medium border transition"
        :class="
          filters.categories.includes(c)
            ? `${CATEGORY_META[c].bg} ${CATEGORY_META[c].text} border-current`
            : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
        "
        @click="toggleCategory(c)"
      >
        {{ c }}
      </button>
    </div>

    <!-- 报名状态 -->
    <div class="mt-2 flex flex-wrap items-center gap-2">
      <span class="text-xs text-slate-400 w-16 shrink-0">报名状态</span>
      <button
        v-for="opt in statusOptions"
        :key="opt.value"
        class="px-3 py-1 rounded-full text-xs font-medium border transition"
        :class="
          filters.status === opt.value
            ? 'bg-sky-600 text-white border-sky-600'
            : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
        "
        @click="filters.status = opt.value"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>
</template>