<script setup lang="ts">
import { ref, computed } from 'vue'
import type { PositionWithUni } from '../types'
import { CATEGORY_META, CATEGORY_ORDER } from '../constants'
import TimelineView from './TimelineView.vue'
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

const props = defineProps<{ positions: PositionWithUni[] }>()
const emit = defineEmits<{ (e: 'open', p: PositionWithUni): void }>()

const subView = ref<'month' | 'timeline'>('month')
const current = ref(new Date())
const selectedDay = ref<Date | null>(null)
const MAX_CHIPS = 3
/** 图例中展示的岗位类别（排除「其他」） */
const CATEGORY_ORDER_USED = CATEGORY_ORDER.filter((c) => c !== '其他')

const monthLabel = computed(() => format(current.value, 'yyyy年M月'))

const days = computed(() => {
  const start = startOfWeek(startOfMonth(current.value), { weekStartsOn: 1 })
  const end = endOfWeek(endOfMonth(current.value), { weekStartsOn: 1 })
  const arr: Date[] = []
  let d = start
  while (!isAfter(d, end)) {
    arr.push(d)
    d = addDays(d, 1)
  }
  return arr
})

function key(d: Date) {
  return format(d, 'yyyy-MM-dd')
}
function opensOn(d: Date) {
  const k = key(d)
  return props.positions.filter((p) => p.applyStart === k)
}
function deadlinesOn(d: Date) {
  const k = key(d)
  return props.positions.filter((p) => p.applyEnd === k)
}
function activeOn(d: Date) {
  return props.positions.filter((p) => {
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

const selectedInfo = computed(() => {
  if (!selectedDay.value) return null
  const d = selectedDay.value
  return {
    date: d,
    label: format(d, 'yyyy年M月d日 Eeee', { locale: zhCN }),
    opens: opensOn(d),
    deadlines: deadlinesOn(d),
    active: activeOn(d),
  }
})

function prevMonth() {
  current.value = subMonths(current.value, 1)
  selectedDay.value = null
}
function nextMonth() {
  current.value = addMonths(current.value, 1)
  selectedDay.value = null
}
function goToday() {
  current.value = new Date()
  selectedDay.value = new Date()
}
</script>

<template>
  <div>
    <!-- 子视图切换 -->
    <div class="flex items-center gap-2 mb-4">
      <button
        class="px-3 py-1.5 rounded-lg text-sm font-medium transition"
        :class="
          subView === 'month'
            ? 'bg-sky-600 text-white'
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
        "
        @click="subView = 'month'"
      >
        🗓️ 月视图
      </button>
      <button
        class="px-3 py-1.5 rounded-lg text-sm font-medium transition"
        :class="
          subView === 'timeline'
            ? 'bg-sky-600 text-white'
            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
        "
        @click="subView = 'timeline'"
      >
        📊 时间轴
      </button>
      <span class="text-xs text-slate-400 ml-1">
        共 {{ positions.length }} 个岗位
      </span>
    </div>

    <!-- ===== 月视图 ===== -->
    <div v-if="subView === 'month'">
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <!-- 月份导航 -->
        <div class="flex items-center justify-between mb-3">
          <button
            class="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-500 transition"
            @click="prevMonth"
          >
            ‹
          </button>
          <div class="text-center">
            <div class="text-lg font-bold text-slate-800">{{ monthLabel }}</div>
            <button
              class="text-xs text-sky-600 hover:underline"
              @click="goToday"
            >
              回到今天
            </button>
          </div>
          <button
            class="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-500 transition"
            @click="nextMonth"
          >
            ›
          </button>
        </div>

        <!-- 星期表头 -->
        <div class="grid grid-cols-7 gap-1 mb-1">
          <div
            v-for="w in ['一', '二', '三', '四', '五', '六', '日']"
            :key="w"
            class="text-center text-xs font-medium text-slate-400 py-1"
          >
            {{ w }}
          </div>
        </div>

        <!-- 日历格子 -->
        <div class="grid grid-cols-7 gap-1">
          <button
            v-for="day in days"
            :key="day.toISOString()"
            class="relative rounded-lg border p-1 min-h-[74px] text-left flex flex-col transition"
            :class="[
              isSameMonth(day, current)
                ? 'bg-white border-slate-200 hover:border-sky-300'
                : 'bg-slate-50/60 border-transparent opacity-45',
              isSameDay(day, new Date()) ? 'ring-2 ring-sky-400' : '',
              selectedDay && isSameDay(day, selectedDay)
                ? 'ring-2 ring-sky-500 bg-sky-50'
                : '',
            ]"
            @click="selectedDay = day"
          >
            <span
              class="text-[11px] font-semibold mb-0.5"
              :class="
                isSameDay(day, new Date()) ? 'text-sky-600' : 'text-slate-500'
              "
            >
              {{ format(day, 'd') }}
              <span
                v-if="isSameDay(day, new Date())"
                class="ml-0.5 text-[9px] text-sky-500"
                >今</span
              >
            </span>

            <div class="flex flex-col gap-0.5 overflow-hidden">
              <template v-for="chip in chipsFor(day).slice(0, MAX_CHIPS)">
                <span
                  class="flex items-center gap-1 text-[9px] leading-tight px-1 py-0.5 rounded truncate cursor-pointer"
                  :class="
                    chip.type === 'deadline'
                      ? 'bg-red-100 text-red-700 font-semibold'
                      : `${CATEGORY_META[chip.p.category].bg} ${CATEGORY_META[chip.p.category].text}`
                  "
                  :title="`${chip.p.university.name} · ${chip.p.title}`"
                  @click.stop="emit('open', chip.p)"
                >
                  <span
                    v-if="chip.type === 'deadline'"
                    class="shrink-0 font-bold"
                    >截</span
                  >
                  <span
                    v-else
                    class="shrink-0 w-1 h-1 rounded-full"
                    :class="CATEGORY_META[chip.p.category].dot"
                  ></span>
                  <span class="truncate">{{ chip.p.university.name }}</span>
                </span>
              </template>
              <span
                v-if="chipsFor(day).length > MAX_CHIPS"
                class="text-[9px] text-slate-400 pl-1"
              >
                +{{ chipsFor(day).length - MAX_CHIPS }}
              </span>
            </div>
          </button>
        </div>

        <!-- 图例 -->
        <div
          class="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-500"
        >
          <span class="flex items-center gap-1">
            <span class="inline-block w-2.5 h-2.5 rounded bg-red-200"></span>
            当日截止
          </span>
          <span class="text-slate-300">|</span>
          <span
            v-for="c in CATEGORY_ORDER_USED"
            :key="c"
            class="flex items-center gap-1"
          >
            <span
              class="inline-block w-2 h-2 rounded-full"
              :class="CATEGORY_META[c].dot"
            ></span>
            {{ c }}开放
          </span>
        </div>
      </div>

      <!-- 选中日期的详情面板 -->
      <div
        v-if="selectedInfo"
        class="mt-4 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm fade-up"
      >
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-bold text-slate-800">
            📌 {{ selectedInfo.label }} 招聘动态
          </h3>
          <button
            class="text-slate-400 hover:text-slate-600 text-sm"
            @click="selectedDay = null"
          >
            收起 ✕
          </button>
        </div>

        <div
          v-if="
            !selectedInfo.opens.length &&
            !selectedInfo.deadlines.length &&
            !selectedInfo.active.length
          "
          class="text-sm text-slate-400 py-2"
        >
          这一天没有相关的招聘节点。
        </div>

        <div class="space-y-4">
          <div v-if="selectedInfo.deadlines.length">
            <h4 class="text-xs font-semibold text-red-600 mb-1.5">
              ⏰ 当日报名截止
            </h4>
            <div class="space-y-1.5">
              <button
                v-for="p in selectedInfo.deadlines"
                :key="'d' + p.id"
                class="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 hover:bg-red-100 transition"
                @click="emit('open', p)"
              >
                <span class="font-medium text-slate-800 text-sm">{{
                  p.university.name
                }}</span>
                <span class="text-slate-600 text-sm truncate">{{ p.title }}</span>
                <span
                  class="ml-auto shrink-0 px-1.5 py-0.5 rounded text-[10px]"
                  :class="[
                    CATEGORY_META[p.category].bg,
                    CATEGORY_META[p.category].text,
                  ]"
                  >{{ p.category }}</span
                >
              </button>
            </div>
          </div>

          <div v-if="selectedInfo.opens.length">
            <h4 class="text-xs font-semibold text-sky-600 mb-1.5">
              🚀 当日开放报名
            </h4>
            <div class="space-y-1.5">
              <button
                v-for="p in selectedInfo.opens"
                :key="'o' + p.id"
                class="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 transition"
                @click="emit('open', p)"
              >
                <span class="font-medium text-slate-800 text-sm">{{
                  p.university.name
                }}</span>
                <span class="text-slate-600 text-sm truncate">{{ p.title }}</span>
                <span
                  class="ml-auto shrink-0 px-1.5 py-0.5 rounded text-[10px]"
                  :class="[
                    CATEGORY_META[p.category].bg,
                    CATEGORY_META[p.category].text,
                  ]"
                  >{{ p.category }}</span
                >
              </button>
            </div>
          </div>

          <div v-if="selectedInfo.active.length">
            <h4 class="text-xs font-semibold text-slate-500 mb-1.5">
              📈 报名窗口进行中（{{ selectedInfo.active.length }}）
            </h4>
            <div class="space-y-1.5">
              <button
                v-for="p in selectedInfo.active"
                :key="'a' + p.id"
                class="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 border border-slate-100 transition"
                @click="emit('open', p)"
              >
                <span class="font-medium text-slate-700 text-sm">{{
                  p.university.name
                }}</span>
                <span class="text-slate-500 text-sm truncate">{{ p.title }}</span>
                <span
                  class="ml-auto shrink-0 text-[10px] text-slate-400"
                  >截止 {{ p.applyEnd }}</span
                >
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 时间轴视图 ===== -->
    <TimelineView v-else :positions="positions" @open="emit('open', $event)" />
  </div>
</template>