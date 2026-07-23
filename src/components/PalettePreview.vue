<script setup lang="ts">
/**
 * ChromaLens — 中央预览区
 *
 * 模拟真实 UI 场景展示配色方案，包含 Hero 区域、卡片组件、标签/徽章组件。
 * 内置加载骨架屏动画和色盲 SVG 滤镜。
 */
import type { ColorPalette, ColorBlindType } from '@/types/color'
import { COLOR_BLIND_MATRICES } from '@/utils/color'

const props = defineProps<{
  palette: ColorPalette
  colorBlindMode: ColorBlindType
  isLoading?: boolean
}>()

/** 构建 SVG 滤镜 ID */
const filterId = 'color-blind-filter'

/** 获取当前色盲模式的滤镜矩阵值 */
function getMatrixValues(): number[] | null {
  if (props.colorBlindMode === 'none') return null
  return COLOR_BLIND_MATRICES[props.colorBlindMode]?.values ?? null
}
</script>

<template>
  <div class="relative">
    <!-- SVG 色盲滤镜（隐藏） -->
    <svg class="absolute h-0 w-0" aria-hidden="true">
      <defs>
        <filter
          v-if="getMatrixValues()"
          :id="filterId"
          color-interpolation-filters="sRGB"
        >
          <feColorMatrix type="matrix" :values="getMatrixValues()!.join(' ')" />
        </filter>
      </defs>
    </svg>

    <!-- 加载骨架屏 -->
    <div
      v-if="isLoading"
      class="overflow-hidden rounded-xl border border-gray-200 shadow-sm"
    >
      <div class="skeleton-pulse h-48 w-full" />
      <div class="space-y-4 p-6">
        <div class="skeleton-pulse h-6 w-3/4 rounded" />
        <div class="skeleton-pulse h-4 w-full rounded" />
        <div class="skeleton-pulse h-4 w-5/6 rounded" />
        <div class="flex gap-2">
          <div class="skeleton-pulse h-6 w-16 rounded-full" />
          <div class="skeleton-pulse h-6 w-20 rounded-full" />
          <div class="skeleton-pulse h-6 w-16 rounded-full" />
        </div>
      </div>
    </div>

    <!-- 预览容器 -->
    <div
      v-else
      class="overflow-hidden rounded-xl border shadow-sm animate-fade-in-up"
      :style="{
        backgroundColor: palette.background,
        borderColor: palette.neutral + '40',
        filter: colorBlindMode !== 'none' ? `url(#${filterId})` : undefined,
      }"
    >
      <!-- Hero 区域 -->
      <div
        class="px-6 py-10 text-center sm:px-8 sm:py-12"
        :style="{ backgroundColor: palette.primary }"
      >
        <h1
          class="mb-2 text-2xl font-bold sm:mb-3 sm:text-3xl"
          :style="{ color: palette.background }"
        >
          ChromaLens
        </h1>
        <p
          class="mb-5 text-xs opacity-90 sm:mb-6 sm:text-sm"
          :style="{ color: palette.background }"
        >
          AI 驱动的智能配色验证工具
        </p>
        <div
          class="flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
        >
          <button
            class="w-full rounded-lg px-5 py-2.5 text-sm font-medium shadow-sm transition-all hover:scale-105 active:scale-95 sm:w-auto"
            :style="{
              backgroundColor: palette.secondary,
              color: palette.background,
            }"
          >
            开始使用
          </button>
          <button
            class="w-full rounded-lg border-2 px-5 py-2.5 text-sm font-medium transition-all hover:scale-105 active:scale-95 sm:w-auto"
            :style="{
              borderColor: palette.background,
              color: palette.background,
            }"
          >
            了解更多
          </button>
        </div>
      </div>

      <!-- 内容区域 -->
      <div class="space-y-5 px-5 py-6 sm:space-y-6 sm:px-8 sm:py-8">
        <!-- 卡片组件 -->
        <div
          class="rounded-xl p-5 shadow-sm sm:p-6"
          :style="{
            backgroundColor: palette.neutral + '15',
            borderLeft: `4px solid ${palette.accent}`,
          }"
        >
          <h3
            class="mb-2 text-base font-semibold sm:text-lg"
            :style="{ color: palette.neutral }"
          >
            功能特性
          </h3>
          <p
            class="mb-4 text-xs leading-relaxed sm:text-sm"
            :style="{ color: palette.neutral + 'cc' }"
          >
            ChromaLens 提供 AI 配色生成、WCAG 对比度检测、色盲模拟三大核心功能，
            帮助设计师和开发者快速验证和优化 UI 配色方案。
          </p>
          <div class="flex flex-wrap gap-2">
            <!-- 标签/徽章组件 -->
            <span
              v-for="tag in ['AI 生成', 'WCAG 验证', '色盲模拟', '一键导出']"
              :key="tag"
              class="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium sm:px-3 sm:text-xs"
              :style="{
                backgroundColor: palette.accent + '30',
                color: palette.neutral,
              }"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <!-- 第二张卡片：数据展示 -->
        <div
          class="rounded-xl border p-5 shadow-sm sm:p-6"
          :style="{
            backgroundColor: palette.background,
            borderColor: palette.neutral + '30',
          }"
        >
          <div class="mb-4 flex items-center gap-3">
            <div
              class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold sm:h-10 sm:w-10"
              :style="{
                backgroundColor: palette.primary,
                color: palette.background,
              }"
            >
              C
            </div>
            <div class="min-w-0">
              <p
                class="text-sm font-medium"
                :style="{ color: palette.neutral }"
              >
                对比度报告
              </p>
              <p
                class="truncate text-xs"
                :style="{ color: palette.neutral + '99' }"
              >
                实时 WCAG 合规检测
              </p>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-2 sm:gap-3">
            <div
              v-for="label in ['AA 标准', 'AAA 标准', '色盲友好']"
              :key="label"
              class="rounded-lg px-2 py-2 text-center text-[11px] font-medium sm:px-3 sm:text-xs"
              :style="{
                backgroundColor: palette.secondary + '20',
                color: palette.neutral,
              }"
            >
              {{ label }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
