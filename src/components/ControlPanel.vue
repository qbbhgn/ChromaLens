<script setup lang="ts">
/**
 * ChromaLens — 左侧控制面板
 *
 * 包含：主色取色器、HEX 输入、风格描述、AI 生成按钮、API Key 配置、微调按钮组。
 */
import { computed } from 'vue'
import type { ColorPalette, AdjustAction } from '@/types/color'

const props = defineProps<{
  mainHex: string
  styleDescription: string
  isLoading: boolean
  hasApiKey: boolean
  palette: ColorPalette
}>()

const emit = defineEmits<{
  'update:mainHex': [value: string]
  'update:styleDescription': [value: string]
  generate: []
  adjustColor: [role: keyof ColorPalette, action: AdjustAction]
  reset: []
}>()

/** 微调按钮配置 */
const adjustButtons: { label: string; action: AdjustAction; icon: string }[] = [
  { label: '亮一点', action: 'lighten', icon: '☀️' },
  { label: '暗一点', action: 'darken', icon: '🌙' },
  { label: '饱和', action: 'saturate', icon: '🎨' },
  { label: '去饱和', action: 'desaturate', icon: '⬜' },
]

/** 需要微调的角色列表 */
const colorRoles: { key: keyof ColorPalette; label: string }[] = [
  { key: 'primary', label: '主色' },
  { key: 'secondary', label: '次要色' },
  { key: 'accent', label: '强调色' },
  { key: 'neutral', label: '中性色' },
  { key: 'background', label: '背景色' },
]

const canGenerate = computed(() => props.hasApiKey && props.mainHex.length >= 4)
</script>

<template>
  <div class="space-y-6">
    <!-- 标题 -->
    <div>
      <h2 class="text-lg font-semibold text-gray-900">控制面板</h2>
      <p class="text-xs text-gray-500">配置主色与风格，一键生成配色</p>
    </div>

    <!-- 主色输入 -->
    <section>
      <label class="mb-1.5 block text-sm font-medium text-gray-700">主色</label>
      <div class="flex items-center gap-2">
        <input
          type="color"
          :value="mainHex"
          @input="
            emit('update:mainHex', ($event.target as HTMLInputElement).value)
          "
          class="h-10 w-10 flex-shrink-0 cursor-pointer rounded border border-gray-300"
        />
        <input
          type="text"
          :value="mainHex"
          @input="
            emit('update:mainHex', ($event.target as HTMLInputElement).value)
          "
          class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-mono focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          maxlength="7"
          placeholder="#6366F1"
        />
      </div>
    </section>

    <!-- 风格描述 -->
    <section>
      <label class="mb-1.5 block text-sm font-medium text-gray-700">
        风格描述
        <span class="text-xs text-gray-400">（可选）</span>
      </label>
      <input
        type="text"
        :value="styleDescription"
        @input="
          emit(
            'update:styleDescription',
            ($event.target as HTMLInputElement).value
          )
        "
        class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        placeholder="例如：温暖、科技感、极简"
      />
    </section>

    <!-- 生成按钮 -->
    <button
      :disabled="!canGenerate || isLoading"
      class="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      @click="emit('generate')"
    >
      <svg
        v-if="isLoading"
        class="h-4 w-4 animate-spin"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          class="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          stroke-width="4"
        />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      <span>{{ isLoading ? 'AI 生成中…' : '🎨 AI 生成配色' }}</span>
    </button>

    <!-- 无 Key 提示 -->
    <div
      v-if="!hasApiKey"
      class="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700"
    >
      请在右上角设置 API Key 以启用 AI 生成
    </div>

    <!-- 微调区域 -->
    <section v-if="palette">
      <h3 class="mb-2 text-sm font-medium text-gray-700">精细微调</h3>
      <div class="space-y-2">
        <div
          v-for="role in colorRoles"
          :key="role.key"
          class="flex items-center gap-2 rounded-md bg-gray-50 px-2 py-1.5"
        >
          <span
            class="h-4 w-4 flex-shrink-0 rounded-full border border-gray-200"
            :style="{ backgroundColor: palette[role.key] }"
          />
          <span class="min-w-14 text-xs text-gray-600">{{ role.label }}</span>
          <div class="flex flex-1 gap-1">
            <button
              v-for="btn in adjustButtons"
              :key="btn.action"
              class="group relative flex-1 rounded px-1.5 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
              @click="emit('adjustColor', role.key, btn.action)"
            >
              {{ btn.icon }}
              <!-- 悬停提示 -->
              <span
                class="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                {{ btn.label }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 重置 -->
    <button
      class="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-100"
      @click="emit('reset')"
    >
      重置为默认配色
    </button>
  </div>
</template>
