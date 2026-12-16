<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import type { PositionWithUni } from '../types'
import { TIER_META, CATEGORY_META, STATUS_META } from '../constants'
import { effectiveStatus, isJournalismFriendly } from '../data'

const props = defineProps<{ position: PositionWithUni }>()
const emit = defineEmits<{ (e: 'close'): void }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const p = props.position
const status = effectiveStatus(p)
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      @click.self="emit('close')"
    >
      <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"></div>

      <div
        class="fade-up relative bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl"
      >
        <!-- 头部 -->
        <div
          class="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-100 px-5 py-4 flex items-start justify-between gap-3"
        >
          <div class="min-w-0">
            <h2 class="text-lg font-bold text-slate-800 leading-snug">
              {{ p.title }}
            </h2>
            <div class="flex items-center gap-1.5 flex-wrap mt-1.5">
              <span class="text-sky-700 font-medium text-sm">{{
                p.university.name
              }}</span>
              <span
                v-for="t in p.university.tiers"
                :key="t"
                class="px-1.5 py-0.5 rounded text-[10px] font-bold"
                :class="[TIER_META[t].bg, TIER_META[t].text]"
                >{{ TIER_META[t].label }}</span
              >
            </div>
          </div>
          <button
            class="shrink-0 w-8 h-8 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition text-lg leading-none"
            @click="emit('close')"
          >
            ✕
          </button>
        </div>

        <!-- 详情 -->
        <div class="px-5 py-4 space-y-3 text-sm">
          <div class="flex items-center gap-2 flex-wrap">
            <span
              class="px-2 py-1 rounded-md text-xs font-medium"
              :class="[CATEGORY_META[p.category].bg, CATEGORY_META[p.category].text]"
              >{{ p.category }}</span
            >
            <span
              class="px-2 py-1 rounded-full text-xs font-medium"
              :class="[STATUS_META[status].bg, STATUS_META[status].text]"
              >{{ STATUS_META[status].label }}</span
            >
            <span
              v-if="isJournalismFriendly(p)"
              class="px-2 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-700"
              >📰 新闻/传播专业可报</span
            >
          </div>

          <dl class="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2.5">
            <template v-if="p.department">
              <dt class="text-slate-400">招聘单位</dt>
              <dd class="text-slate-700">{{ p.department }}</dd>
            </template>
            <template v-if="p.degree">
              <dt class="text-slate-400">学历要求</dt>
              <dd class="text-slate-700">{{ p.degree }}</dd>
            </template>
            <template v-if="p.headcount">
              <dt class="text-slate-400">招聘人数</dt>
              <dd class="text-slate-700">{{ p.headcount }} 人</dd>
            </template>
            <dt class="text-slate-400">报名窗口</dt>
            <dd class="text-slate-700">
              <span v-if="p.applyStart || p.applyEnd">
                {{ p.applyStart || '—' }} 至 {{ p.applyEnd || '—' }}
              </span>
              <span v-else class="text-slate-400">详见原公告</span>
            </dd>
            <template v-if="p.majors.length">
              <dt class="text-slate-400 align-top pt-0.5">需求专业</dt>
              <dd>
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="m in p.majors"
                    :key="m"
                    class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs"
                    >{{ m }}</span
                  >
                </div>
              </dd>
            </template>
            <template v-if="p.notes">
              <dt class="text-slate-400 align-top pt-0.5">备注</dt>
              <dd class="text-slate-600 leading-relaxed">{{ p.notes }}</dd>
            </template>
          </dl>

          <!-- 链接 -->
          <div class="pt-2 flex flex-col gap-2">
            <a
              v-if="p.sourceUrl"
              :href="p.sourceUrl"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition"
            >
              查看官方招聘公告 ↗
            </a>
            <a
              v-if="p.university.hrUrl"
              :href="p.university.hrUrl"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center justify-center gap-1 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm transition"
            >
              访问{{ p.university.name }}人事处网站 ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>