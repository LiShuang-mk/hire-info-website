<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import {
  positionsWithUni,
  isJournalismFriendly,
  effectiveStatus,
} from './data'
import type { Tier, Category, Status, PositionWithUni } from './types'
import FilterBar from './components/FilterBar.vue'
import PositionList from './components/PositionList.vue'
import CalendarView from './components/CalendarView.vue'
import UniversityGroups from './components/UniversityGroups.vue'
import PositionModal from './components/PositionModal.vue'

type Tab = 'list' | 'calendar' | 'universities'
const tab = ref<Tab>('list')

/** 全局筛选状态（传给 FilterBar 并驱动各视图） */
const filters = reactive({
  tiers: [] as Tier[],
  categories: [] as Category[],
  status: 'all' as Status | 'all',
  search: '',
  onlyJournalism: false,
})

function resetFilters() {
  filters.tiers = []
  filters.categories = []
  filters.status = 'all'
  filters.search = ''
  filters.onlyJournalism = false
}

const hasActiveFilter = computed(
  () =>
    filters.tiers.length > 0 ||
    filters.categories.length > 0 ||
    filters.status !== 'all' ||
    filters.onlyJournalism ||
    filters.search.trim() !== ''
)

/** 应用全部筛选后的岗位 */
const filtered = computed<PositionWithUni[]>(() =>
  positionsWithUni.filter((p) => {
    if (
      filters.tiers.length &&
      !p.university.tiers.some((t) => filters.tiers.includes(t))
    )
      return false
    if (filters.categories.length && !filters.categories.includes(p.category))
      return false
    if (filters.status !== 'all' && effectiveStatus(p) !== filters.status)
      return false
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
  })
)

/** 顶部统计（基于全量数据） */
const stats = computed(() => {
  const all = positionsWithUni
  const uniCount = new Set(all.map((p) => p.universityId)).size
  const openCount = all.filter((p) => effectiveStatus(p) === 'open').length
  const journalismCount = all.filter(isJournalismFriendly).length
  return { uniCount, total: all.length, openCount, journalismCount }
})

const selected = ref<PositionWithUni | null>(null)
function openDetail(p: PositionWithUni) {
  selected.value = p
}

const buildTime = new Date(__BUILD_TIME__).toLocaleString('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <!-- 顶部 Header -->
    <header
      class="bg-gradient-to-br from-sky-600 via-sky-600 to-indigo-700 text-white"
    >
      <div class="max-w-6xl mx-auto px-4 pt-8 pb-7">
        <div class="flex items-center gap-3">
          <span class="text-3xl">🎓</span>
          <div>
            <h1 class="text-2xl md:text-3xl font-bold tracking-tight">
              高校招聘信息聚合
            </h1>
            <p class="text-sky-100 text-sm mt-1">
              为新闻学硕士求职定制 · 辅导员 / 行政 / 宣传 / 教师等岗位
            </p>
          </div>
        </div>

        <!-- 统计卡片 -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div class="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
            <div class="text-2xl font-bold">{{ stats.uniCount }}</div>
            <div class="text-xs text-sky-100 mt-0.5">收录高校</div>
          </div>
          <div class="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
            <div class="text-2xl font-bold">{{ stats.total }}</div>
            <div class="text-xs text-sky-100 mt-0.5">岗位总数</div>
          </div>
          <div class="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
            <div class="text-2xl font-bold text-green-200">
              {{ stats.openCount }}
            </div>
            <div class="text-xs text-sky-100 mt-0.5">报名中</div>
          </div>
          <div class="rounded-xl bg-white/10 backdrop-blur px-4 py-3">
            <div class="text-2xl font-bold text-amber-200">
              {{ stats.journalismCount }}
            </div>
            <div class="text-xs text-sky-100 mt-0.5">新闻/传播可报</div>
          </div>
        </div>
      </div>
    </header>

    <!-- 主体 -->
    <main class="max-w-6xl w-full mx-auto px-4 py-6 flex-1">
      <!-- 标签页导航 -->
      <nav class="flex flex-wrap gap-2 mb-5">
        <button
          v-for="t in ([
            { key: 'list', label: '📋 岗位列表' },
            { key: 'calendar', label: '🗓️ 招聘日历' },
            { key: 'universities', label: '🏫 高校分类' },
          ] as { key: Tab; label: string }[])"
          :key="t.key"
          class="px-4 py-2 rounded-full text-sm font-medium transition-colors"
          :class="
            tab === t.key
              ? 'bg-sky-600 text-white shadow'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          "
          @click="tab = t.key"
        >
          {{ t.label }}
        </button>
      </nav>

      <!-- 筛选栏 -->
      <FilterBar
        :filters="filters"
        :has-active="hasActiveFilter"
        @reset="resetFilters"
      />

      <!-- 各视图 -->
      <Transition name="fade" mode="out-in">
        <PositionList
          v-if="tab === 'list'"
          key="list"
          :positions="filtered"
          @open="openDetail"
        />
        <CalendarView
          v-else-if="tab === 'calendar'"
          key="calendar"
          :positions="filtered"
          @open="openDetail"
        />
        <UniversityGroups
          v-else
          key="universities"
          :positions="filtered"
          @open="openDetail"
        />
      </Transition>
    </main>

    <!-- 页脚 -->
    <footer class="border-t border-slate-200 bg-white">
      <div
        class="max-w-6xl mx-auto px-4 py-5 text-xs text-slate-500 flex flex-col md:flex-row md:items-center md:justify-between gap-2"
      >
        <p>
          信息整理自各高校公开发布的招聘公告，请以学校官方原文为准。
          数据持续更新中。
        </p>
        <p>页面构建时间：{{ buildTime }}</p>
      </div>
    </footer>

    <!-- 岗位详情弹窗 -->
    <PositionModal
      v-if="selected"
      :position="selected"
      @close="selected = null"
    />
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>