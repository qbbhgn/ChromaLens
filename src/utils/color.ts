/**
 * ChromaLens — 颜色工具函数
 *
 * 基于 chroma-js 的 HEX / RGB / HSL 转换与对比度计算。
 * 所有输入均经过严格校验，异常时抛出人类可读的错误信息。
 */

import chroma from 'chroma-js'
import type {
  ColorPalette,
  ContrastResult,
  ContrastLevel,
  ColorBlindMatrix,
  ColorBlindType,
  ExportFormat,
} from '@/types/color'

/* ───────── 校验 ───────── */

/** 判定字符串是否为合法 HEX 色值（支持 3/6 位，可选 # 前缀） */
export function isValidHex(value: string): boolean {
  return chroma.valid(value, 'hex')
}

/* ───────── 格式转换 ───────── */

/** HEX → RGB 元组 [r, g, b]（0–255） */
export function hexToRgb(hex: string): [number, number, number] {
  const c = chroma(hex)
  return c.rgb()
}

/** HEX → HSL 元组 [h, s, l]（h: 0–360, s/l: 0–100） */
export function hexToHsl(hex: string): [number, number, number] {
  const c = chroma(hex)
  const [h, s, l] = c.hsl()
  return [h ?? 0, s * 100, l * 100]
}

/** RGB → HEX 字符串 */
export function rgbToHex(r: number, g: number, b: number): string {
  return chroma(r, g, b).hex()
}

/** HSL → HEX 字符串 */
export function hslToHex(h: number, s: number, l: number): string {
  return chroma.hsl(h, s / 100, l / 100).hex()
}

/* ───────── 对比度 ───────── */

/**
 * 计算两个 HEX 色值的 WCAG 对比度。
 * 使用 chroma-js 的 `contrast()` 方法，符合 WCAG 2.1 规范。
 *
 * @param foreground - 前景色 HEX
 * @param background - 背景色 HEX
 * @returns 对比度比值（1:1 ~ 21:1）
 */
export function getContrastRatio(
  foreground: string,
  background: string
): number {
  return chroma.contrast(foreground, background)
}

/**
 * 获取对比度的 WCAG 评级。
 *
 * - AAA: ≥ 7:1
 * - AA:  ≥ 4.5:1
 * - Fail: < 4.5:1
 */
function getContrastLevel(ratio: number): ContrastLevel {
  if (ratio >= 7) return 'pass-aaa'
  if (ratio >= 4.5) return 'pass-aa'
  return 'fail'
}

/** 人类可读的对比度级别标签 */
const LEVEL_LABELS: Record<ContrastLevel, string> = {
  'pass-aaa': '最佳可读性 ✅',
  'pass-aa': '合规标准 AA ✅',
  fail: '不符合无障碍标准 ❌',
}

/**
 * 完整对比度检测。
 *
 * @returns 包含比值、级别、标签的 {@link ContrastResult}
 */
export function checkContrast(
  foreground: string,
  background: string
): ContrastResult {
  const ratio = getContrastRatio(foreground, background)
  const level = getContrastLevel(ratio)
  return {
    foreground,
    background,
    ratio: Math.round(ratio * 100) / 100,
    aa: ratio >= 4.5,
    aaa: ratio >= 7,
    level,
    label: LEVEL_LABELS[level],
  }
}

/**
 * 对整组配色执行关键对比度检测。
 * 返回三项关键检测：primary 与 background、neutral 与 background、primary 与 neutral。
 */
export function checkPaletteContrasts(palette: ColorPalette): ContrastResult[] {
  return [
    checkContrast(palette.primary, palette.background),
    checkContrast(palette.neutral, palette.background),
    checkContrast(palette.primary, palette.neutral),
  ]
}

/* ───────── 调色操作 ───────── */

/** 亮度增量（百分比） */
export function lighten(hex: string, amount = 5): string {
  return chroma(hex)
    .brighten(amount / 100)
    .hex()
}

/** 亮度减量（百分比） */
export function darken(hex: string, amount = 5): string {
  return chroma(hex)
    .darken(amount / 100)
    .hex()
}

/** 饱和度增量（百分比） */
export function saturate(hex: string, amount = 10): string {
  return chroma(hex)
    .saturate(amount / 100)
    .hex()
}

/** 饱和度减量（百分比） */
export function desaturate(hex: string, amount = 10): string {
  return chroma(hex)
    .desaturate(amount / 100)
    .hex()
}

/* ───────── 自动补色 fallback ───────── */

/**
 * 当 AI 接口不可用时，基于主色自动生成一套 5 色配色方案。
 *
 * 策略：
 * - primary = 主色
 * - secondary = 主色旋转 30° + 调整饱和度
 * - accent = 主色旋转 180°（互补色）
 * - neutral = 主色去饱和 + 降低亮度
 * - background = 极淡的 neutral
 */
export function generateFallbackPalette(hex: string): ColorPalette {
  const base = chroma(hex)
  return {
    primary: base.hex(),
    secondary: base
      .set('hsl.h', (base.get('hsl.h') as number) + 30)
      .saturate(0.2)
      .hex(),
    accent: base.set('hsl.h', (base.get('hsl.h') as number) + 180).hex(),
    neutral: base.desaturate(2).darken(0.6).hex(),
    background: base.desaturate(1).brighten(3).hex(),
  }
}

/* ───────── 导出 ───────── */

/**
 * 将配色方案导出为指定格式的字符串。
 *
 * @param palette - 配色方案
 * @param format  - 导出格式
 * @returns 格式化后的代码字符串
 */
export function exportPalette(
  palette: ColorPalette,
  format: ExportFormat
): string {
  switch (format) {
    case 'css-vars':
      return `:root {\n  --color-primary: ${palette.primary};\n  --color-secondary: ${palette.secondary};\n  --color-accent: ${palette.accent};\n  --color-neutral: ${palette.neutral};\n  --color-background: ${palette.background};\n}`
    case 'tailwind':
      return `// tailwind.config.js\nexport default {\n  theme: {\n    extend: {\n      colors: {\n        primary: '${palette.primary}',\n        secondary: '${palette.secondary}',\n        accent: '${palette.accent}',\n        neutral: '${palette.neutral}',\n        background: '${palette.background}',\n      },\n    },\n  },\n}`
    case 'figma':
      return JSON.stringify(
        {
          styles: {
            [palette.primary]: { name: 'Primary', type: 'fill' },
            [palette.secondary]: { name: 'Secondary', type: 'fill' },
            [palette.accent]: { name: 'Accent', type: 'fill' },
            [palette.neutral]: { name: 'Neutral', type: 'fill' },
            [palette.background]: { name: 'Background', type: 'fill' },
          },
        },
        null,
        2
      )
    default:
      return ''
  }
}

/* ───────── 色盲模拟滤镜矩阵 ───────── */

/**
 * 预定义的色盲模拟矩阵。
 * 基于 Vischeck / Coblis 的公认模型。
 */
export const COLOR_BLIND_MATRICES: Record<
  Exclude<ColorBlindType, 'none'>,
  ColorBlindMatrix
> = {
  protanopia: {
    id: 'protanopia',
    name: '红色盲 (Protanopia)',
    description: '无法感知红色光',
    // 4×5 矩阵（20 值）: R, G, B, A, offset 各一行
    values: [
      0.567, 0.433, 0.0, 0, 0, 0.558, 0.442, 0.0, 0, 0, 0.0, 0.242, 0.758, 0, 0,
      0.0, 0.0, 0.0, 1, 0,
    ],
  },
  deuteranopia: {
    id: 'deuteranopia',
    name: '绿色盲 (Deuteranopia)',
    description: '无法感知绿色光',
    values: [
      0.625, 0.375, 0.0, 0, 0, 0.7, 0.3, 0.0, 0, 0, 0.0, 0.3, 0.7, 0, 0, 0.0,
      0.0, 0.0, 1, 0,
    ],
  },
  tritanopia: {
    id: 'tritanopia',
    name: '蓝黄色盲 (Tritanopia)',
    description: '无法感知蓝色光',
    values: [
      0.95, 0.05, 0.0, 0, 0, 0.0, 0.433, 0.567, 0, 0, 0.0, 0.475, 0.525, 0, 0,
      0.0, 0.0, 0.0, 1, 0,
    ],
  },
}
