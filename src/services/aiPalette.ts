/**
 * ChromaLens — AI 配色生成服务
 *
 * 封装 DeepSeek API 调用，根据主色 + 风格描述自动生成 5 色 UI 配色方案。
 * 当 AI 接口不可用时，自动降级为 chroma-js 补色方案。
 */

import type {
  AiPaletteRequest,
  AiPaletteResponse,
  AiProviderConfig,
} from '@/types/color'
import { BUILT_IN_PROVIDERS } from '@/types/color'
import { generateFallbackPalette, isValidHex } from '@/utils/color'

const KEY_PROVIDER = 'chromalens_ai_provider'
const KEY_CONFIGS = 'chromalens_ai_configs'

export function loadProviderConfigs(): AiProviderConfig[] {
  try {
    const raw = localStorage.getItem(KEY_CONFIGS)
    if (raw) {
      const saved: AiProviderConfig[] = JSON.parse(raw)
      return BUILT_IN_PROVIDERS.map((builtin) => {
        const found = saved.find((s) => s.id === builtin.id)
        return found ? { ...builtin, ...found } : { ...builtin }
      })
    }
  } catch {
    /* ignore */
  }
  return BUILT_IN_PROVIDERS.map((p) => ({ ...p }))
}

export function saveProviderConfigs(configs: AiProviderConfig[]): void {
  localStorage.setItem(KEY_CONFIGS, JSON.stringify(configs))
}

export function loadSelectedProvider(): string {
  return localStorage.getItem(KEY_PROVIDER) || 'deepseek'
}

export function saveSelectedProvider(id: string): void {
  localStorage.setItem(KEY_PROVIDER, id)
}

export function getProviderConfig(
  configs: AiProviderConfig[],
  id: string
): AiProviderConfig {
  return (
    configs.find((c) => c.id === id) ??
    BUILT_IN_PROVIDERS.find((c) => c.id === id)!
  )
}

/* ───────── 构建 Prompt ───────── */

/**
 * 构造 DeepSeek 的系统级 Prompt。
 * 要求模型返回严格 JSON 格式的 5 色配色方案。
 */
function buildSystemPrompt(): string {
  return `你是一位专业的 UI 配色设计师。你的任务是根据用户提供的主色，生成一套 5 色的 UI 配色方案。

配色方案包含以下五个角色：
- primary（主色/品牌色）
- secondary（次要色，与主色和谐搭配）
- accent（强调色/点缀色）
- neutral（中性色，用于文字或边框）
- background（背景色）

要求：
1. 所有颜色必须与主色协调
2. 确保 primary 与 background 的 WCAG 对比度 ≥ 4.5:1（AA 标准）
3. 确保 neutral 与 background 的 WCAG 对比度 ≥ 4.5:1
4. 背景色应足够浅（若主色较深）或适中
5. 返回严格 JSON 格式，不要包含 markdown 代码块

输出格式：
{
  "palette": {
    "primary": "#xxx",
    "secondary": "#xxx",
    "accent": "#xxx",
    "neutral": "#xxx",
    "background": "#xxx"
  },
  "explanation": "简要说明配色思路（中文，30 字以内）"
}`
}

/**
 * 构造用户消息。
 *
 * @param hex  - 主色 HEX
 * @param style - 可选风格描述（如"温暖"、"科技感"）
 */
function buildUserMessage(hex: string, style?: string): string {
  let msg = `根据主色 ${hex}，生成一套 5 色的 UI 配色方案。`
  if (style?.trim()) {
    msg += ` 风格要求：${style.trim()}。`
  }
  return msg
}

/* ───────── AI 调用 ───────── */

/**
 * 调用 DeepSeek V4 Flash API 生成配色方案。
 *
 * @param request - 请求参数（主色 + 可选风格）
 * @param apiKey  - DeepSeek API Key（若不传则从 localStorage 读取）
 * @returns 包含配色方案和可选说明的响应
 *
 * @throws 当 API Key 为空或网络异常时抛出人类可读错误
 *
 * @example
 * ```ts
 * const result = await fetchPaletteFromAI({ hex: '#6366F1', style: '科技感' })
 * console.log(result.palette)
 * ```
 */
export async function fetchPaletteFromAI(
  request: AiPaletteRequest,
  config: AiProviderConfig
): Promise<AiPaletteResponse> {
  const { hex, style } = request
  if (!isValidHex(hex)) throw new Error(`无效的 HEX 色值: ${hex}`)
  if (!config.apiKey) throw new Error(`请先配置「${config.name}」的 API Key`)
  if (!config.apiEndpoint) throw new Error('API 端点地址不能为空')

  let response: Response
  try {
    response = await fetch(config.apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          { role: 'user', content: buildUserMessage(hex, style) },
        ],
        temperature: 0.7,
        max_tokens: 512,
      }),
    })
  } catch (err) {
    throw new Error(`网络请求失败，请检查网络连接: ${(err as Error).message}`)
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '')
    if (response.status === 401) throw new Error('API Key 无效，请检查后重试')
    if (response.status === 429) throw new Error('请求过于频繁，请稍后再试')
    throw new Error(`API 请求失败 (${response.status}): ${body.slice(0, 200)}`)
  }

  let data: unknown
  try {
    data = await response.json()
  } catch {
    throw new Error('无法解析 API 返回的 JSON 数据')
  }

  const content = extractContent(data)
  if (!content) throw new Error('API 返回内容为空')

  const parsed = parsePaletteJson(content)
  if (!parsed) throw new Error('AI 返回格式不符合预期')
  return parsed
}

/* ───────── 响应解析 ───────── */

/**
 * 从 DeepSeek API 的原始响应结构中提取文本内容。
 */
function extractContent(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null

  const root = data as Record<string, unknown>
  const choices = root.choices

  if (!Array.isArray(choices) || choices.length === 0) return null

  const first = choices[0]
  if (!first || typeof first !== 'object') return null

  const message = (first as Record<string, unknown>).message
  if (!message || typeof message !== 'object') return null

  const content = (message as Record<string, unknown>).content
  return typeof content === 'string' ? content.trim() : null
}

/**
 * 从 AI 返回的文本中尝试提取 JSON 对象。
 *
 * 兼容以下格式：
 * - 纯 JSON: `{"palette": {...}}`
 * - markdown 代码块: `\`\`\`json\n{"palette": {...}}\n\`\`\``
 * - 包含解释文字后跟 JSON
 */
function parsePaletteJson(text: string): AiPaletteResponse | null {
  // 尝试提取 markdown 代码块中的 JSON
  const blockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  const jsonStr = blockMatch ? blockMatch[1].trim() : text.trim()

  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(jsonStr)
  } catch {
    // 尝试查找 JSON 对象的起始/结束位置
    const start = jsonStr.indexOf('{')
    const end = jsonStr.lastIndexOf('}')
    if (start !== -1 && end > start) {
      try {
        parsed = JSON.parse(jsonStr.slice(start, end + 1))
      } catch {
        return null
      }
    } else {
      return null
    }
  }

  const paletteRaw = parsed.palette
  if (!paletteRaw || typeof paletteRaw !== 'object') return null

  const palette = paletteRaw as Record<string, unknown>
  for (const k of [
    'primary',
    'secondary',
    'accent',
    'neutral',
    'background',
  ] as const) {
    const val = palette[k]
    if (typeof val !== 'string' || !isValidHex(val)) {
      return null
    }
  }

  return {
    palette: {
      primary: palette.primary as string,
      secondary: palette.secondary as string,
      accent: palette.accent as string,
      neutral: palette.neutral as string,
      background: palette.background as string,
    },
    explanation:
      typeof parsed.explanation === 'string' ? parsed.explanation : undefined,
  }
}

/* ───────── 带降级的安全调用 ───────── */

/**
 * 安全的配色生成入口 —— 先尝试 AI，失败后自动降级为本地算法。
 *
 * @returns AI 生成或本地 fallback 的配色方案
 */
export async function generatePaletteSafe(
  request: AiPaletteRequest,
  config: AiProviderConfig
): Promise<AiPaletteResponse & { source: 'ai' | 'fallback' }> {
  try {
    const result = await fetchPaletteFromAI(request, config)
    return { ...result, source: 'ai' }
  } catch {
    return {
      palette: generateFallbackPalette(request.hex),
      explanation: config.apiKey
        ? 'AI 服务返回异常，已使用本地配色方案'
        : '请先配置 API Key',
      source: 'fallback',
    }
  }
}
