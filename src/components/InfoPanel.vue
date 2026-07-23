<script setup lang="ts">
/**
 * ChromaLens — 右侧信息面板
 *
 * 显示：当前配色色值、对比度检测结果、色盲模拟切换开关、导出按钮。
 */
import type {
  ColorPalette,
  ContrastResult,
  ColorBlindType,
  ExportFormat,
} from '@/types/color'

defineProps<{
  palette: ColorPalette
  contrastResults: ContrastResult[]
  colorBlindMode: ColorBlindType
  aiExplanation?: string
  paletteSource: 'ai' | 'fallback'
}>()

const emit = defineEmits<{
  'update:colorBlindMode': [value: ColorBlindType]
  copyExport: [format: ExportFormat]
  copyCssVars: []
}>()

/** 色盲模式选项 */
const colorBlindOptions: {
  value: ColorBlindType
  label: string
  icon: string
}[] = [
  { value: 'none', label: '正常视觉', icon: '👁️' },
  { value: 'protanopia', label: '红色盲', icon: '🔴' },
  { value: 'deuteranopia', label: '绿色盲', icon: '🟢' },
  { value: 'tritanopia', label: '蓝黄色盲', icon: '🔵' },
]

/** 角色中文名映射 */
const roleLabels: Record<keyof ColorPalette, string> = {
  primary: '主色',
  secondary: '次要色',
  accent: '强调色',
  neutral: '中性色',
  background: '背景色',
}

/** 导出格式选项 */
const exportOptions: { format: ExportFormat; label: string }[] = [
  { format: 'css-vars', label: 'CSS 变量' },
  { format: 'tailwind', label: 'Tailwind' },
  { format: 'figma', label: 'Figma' },
]

/** 对比度级别对应的样式 */
function contrastBadgeClass(level: string): string {
  if (level === 'pass-aaa') return 'bg-green-100 text-green-700'
  if (level === 'pass-aa') return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}
</script>

<template>
  <div class="space-y-6">
    <!-- 配色色值 -->
    <section>
      <h3 class="mb-3 text-sm font-semibold text-gray-900">配色色值</h3>
      <div class="space-y-2">
        <div
          v-for="(color, role) in palette"
          :key="role"
          class="flex items-center gap-2 rounded-md bg-gray-50 px-3 py-2"
        >
          <span
            class="h-6 w-6 flex-shrink-0 rounded-md border border-gray-200"
            :style="{ backgroundColor: color }"
          />
          <span class="min-w-14 text-xs text-gray-500">
            {{ roleLabels[role as keyof ColorPalette] }}
          </span>
          <code class="ml-auto font-mono text-xs text-gray-800">
            {{ color }}
          </code>
        </div>
      </div>

      <!-- AI 来源标识 -->
      <div
        v-if="aiExplanation && paletteSource === 'ai'"
        class="mt-2 rounded-md bg-indigo-50 px-3 py-2 text-xs text-indigo-600"
      >
        🤖 {{ aiExplanation }}
      </div>
      <div
        v-else-if="paletteSource === 'fallback'"
        class="mt-2 rounded-md bg-gray-100 px-3 py-2 text-xs text-gray-500"
      >
        ⚙️ 本地算法生成
      </div>
    </section>

    <!-- 对比度检测 -->
    <section>
      <h3 class="mb-3 text-sm font-semibold text-gray-900">对比度检测</h3>
      <div class="space-y-2">
        <div
          v-for="(result, idx) in contrastResults"
          :key="idx"
          class="rounded-md px-3 py-2 text-xs"
          :class="contrastBadgeClass(result.level)"
        >
          <div class="flex items-center justify-between">
            <span class="font-medium">{{ result.label }}</span>
            <span class="font-mono">{{ result.ratio }}:1</span>
          </div>
          <p class="mt-0.5 opacity-75">
            {{ result.foreground }} 与 {{ result.background }}
          </p>
        </div>
      </div>
    </section>

    <!-- 色盲模拟 -->
    <section>
      <h3 class="mb-3 text-sm font-semibold text-gray-900">色盲模拟</h3>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="opt in colorBlindOptions"
          :key="opt.value"
          class="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
          :class="
            colorBlindMode === opt.value
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          "
          @click="emit('update:colorBlindMode', opt.value)"
        >
          {{ opt.icon }} {{ opt.label }}
        </button>
      </div>
    </section>
  </div>
</template>
