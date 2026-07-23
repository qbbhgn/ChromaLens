/**
 * ChromaLens — 核心类型定义
 */

/** 配色方案中的颜色角色 */
export type ColorRole =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'neutral'
  | 'background'

/** 单色值对象 */
export interface ColorSwatch {
  /** 角色名称 */
  role: ColorRole
  /** HEX 色值（含 #） */
  hex: string
  /** 中文角色描述 */
  label: string
}

/** 完整配色方案 */
export interface ColorPalette {
  primary: string
  secondary: string
  accent: string
  neutral: string
  background: string
}

/** 色盲模拟模式 */
export type ColorBlindType =
  | 'none' // 正常视觉
  | 'protanopia' // 红色盲
  | 'deuteranopia' // 绿色盲
  | 'tritanopia' // 蓝黄色盲

/** 对比度级别 */
export type ContrastLevel = 'pass-aaa' | 'pass-aa' | 'fail'

/** WCAG 对比度检测结果 */
export interface ContrastResult {
  /** 前景色 HEX */
  foreground: string
  /** 背景色 HEX */
  background: string
  /** 对比度比值 */
  ratio: number
  /** WCAG AA 级别（普通文本 ≥ 4.5:1） */
  aa: boolean
  /** WCAG AAA 级别（增强文本 ≥ 7:1） */
  aaa: boolean
  /** 综合评级 */
  level: ContrastLevel
  /** 人类可读的描述 */
  label: string
}

/** 色盲模拟滤镜的 SVG/CSS 矩阵定义 */
export interface ColorBlindMatrix {
  id: ColorBlindType
  name: string
  description: string
  /** 4×5 颜色矩阵值（20 个，用于 SVG feColorMatrix） */
  values: number[]
}

/** 微调操作类型 */
export type AdjustAction = 'lighten' | 'darken' | 'saturate' | 'desaturate'

/** AI 配色生成 API 的请求参数 */
export interface AiPaletteRequest {
  /** 主色 HEX */
  hex: string
  /** 可选风格描述 */
  style?: string
}

/** AI 配色生成 API 的响应 */
export interface AiPaletteResponse {
  palette: ColorPalette
  explanation?: string
}

/** 导出格式 */
export type ExportFormat = 'css-vars' | 'tailwind' | 'figma'

/** 全局应用状态 */
export interface AppState {
  palette: ColorPalette
  colorBlindMode: ColorBlindType
  isLoading: boolean
  error: string | null
}

/* ───────── AI 供应商 ───────── */

/** AI 供应商 ID */
export type AiProviderId = 'deepseek' | 'openai' | 'custom'

/** AI 供应商完整配置 */
export interface AiProviderConfig {
  id: AiProviderId
  name: string
  apiEndpoint: string
  model: string
  apiKey: string
}

/** 内置供应商预设 */
export const BUILT_IN_PROVIDERS: AiProviderConfig[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek',
    apiEndpoint: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    apiKey: '',
  },
  {
    id: 'openai',
    name: 'OpenAI（兼容）',
    apiEndpoint: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini',
    apiKey: '',
  },
  {
    id: 'custom',
    name: '自定义',
    apiEndpoint: '',
    model: '',
    apiKey: '',
  },
]
