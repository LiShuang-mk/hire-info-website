<script setup lang="ts">
import { computed } from 'vue'
import type { PositionWithUni, Tier, University } from '../types'
import { TIER_ORDER, TIER_META, CATEGORY_META, STATUS_META } from '../constants'
import { effectiveStatus, daysUntilDeadline } from '../data'

const props = defineProps<{ positions: PositionWithUni[] }>()
const emit = defineEmits<{ (e: 'open', p: PositionWithUni): void }>()

interface UniGroup {
  uni: University
  positions: PositionWithUni[]
}

/** 先按高校分组，再按院校层次归类（取该高校在 TIER_ORDER 中最高的一档） */
const grouped = computed(() => {
  const result = {} as Record<Tier, UniGroup[]>
  for (const t of TIER_ORDER) result[t] = []

  const byUni = new Map<string, PositionWithUni[]>()
  for (const p of props.positions) {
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
})

const totalUnis = computed(
  () => TIER_ORDER.reduce((n, t) => n + grouped.value[t].length, 0)
)
</script>

<template>
  <div>
    <div
      v-if="!positions.length"
      class="bg-white rounded-2xl border border-dashed border-slate-300 py-16 text-center"
    >
      <div class="text-4xl mb-3">🏫</div>
      <p class="text-slate-500">没有符合筛选条件的高校/岗位</p>
    </div>

    <div v-else class="space-y-6">
      <p class="text-sm text-slate-500">
        共 {{ totalUnis }} 所高校 · 按院校层次分组展示
      </p>

      <section v-for="tier in TIER_ORDER" :key="tier">
        <div v-if="grouped[tier].length">
          <!-- 层次标题 -->
          <div class="flex items-center gap-2 mb-3">
            <span
              class="w-2.5 h-2.5 rounded-full"
              :class="TIER_META[tier].solid"
            ></span>
            <h2 class="text-lg font-bold text-slate-800">
              {{ TIER_META[tier].label }}
            </h2>
            <span class="text-sm text-slate-400">
              {{ grouped[tier].length }} 所
            </span>
          </div>

          <!-- 高校卡片网格 -->
          <div class="grid md:grid-cols-2 gap-4">
            <div
              v-for="g in grouped[tier]"
              :key="g.uni.id"
              class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <!-- 高校头部 -->
              <div
                class="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2"
                :class="TIER_META[tier].bg"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="font-bold text-slate-800">{{
                      g.uni.name
                    }}</span>
                    <span
                      v-for="t in g.uni.tiers"
                      :key="t"
                      class="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/70"
                      :class="TIER_META[t].text"
                      >{{ TIER_META[t].label }}</span
                    >
                  </div>
                  <div class="text-xs text-slate-500 mt-0.5">
                    {{ g.uni.province }} · {{ g.uni.city }}
                  </div>
                </div>
                <a
                  v-if="g.uni.hrUrl"
                  :href="g.uni.hrUrl"
                  target="_blank"
                  rel="noopener"
                  class="shrink-0 text-xs text-sky-600 hover:underline"
                  >人事处 ↗</a
                >
              </div>

              <!-- 调研备注（招聘节奏/盯防建议） -->
              <div
                v-if="g.uni.note"
                class="px-4 py-2.5 bg-amber-50/60 border-b border-slate-100 text-xs text-amber-800/90 leading-relaxed"
              >
                💡 {{ g.uni.note }}
              </div>

              <!-- 岗位列表 -->
              <ul class="divide-y divide-slate-50">
                <li
                  v-for="p in g.positions"
                  :key="p.id"
                  class="px-4 py-2.5 hover:bg-sky-50/50 cursor-pointer transition"
                  @click="emit('open', p)"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-medium text-slate-700 text-sm truncate">{{
                      p.title
                    }}</span>
                    <span
                      class="shrink-0 px-1.5 py-0.5 rounded text-[10px]"
                      :class="[
                        CATEGORY_META[p.category].bg,
                        CATEGORY_META[p.category].text,
                      ]"
                      >{{ p.category }}</span
                    >
                  </div>
                  <div
                    class="mt-1 flex items-center justify-between gap-2 text-[11px]"
                  >
                    <span class="text-slate-400 truncate">{{
                      p.majors.join('、')
                    }}</span>
                    <span
                      v-if="p.applyEnd"
                      class="shrink-0"
                      :class="
                        (daysUntilDeadline(p) ?? 99) < 0
                          ? 'text-slate-300'
                          : 'text-slate-500'
                      "
                    >
                      截止 {{ p.applyEnd }}
                    </span>
                    <span
                      v-else
                      class="shrink-0 px-1.5 py-0.5 rounded-full"
                      :class="[
                        STATUS_META[effectiveStatus(p)].bg,
                        STATUS_META[effectiveStatus(p)].text,
                      ]"
                      >{{ STATUS_META[effectiveStatus(p)].label }}</span
                    >
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>