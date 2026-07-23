# ChromaLens 🎨

> AI 配色验证与调色工具 — 生成、验证和微调 UI 配色方案

ChromaLens 是一个纯前端单页应用，帮助设计师和开发者快速生成、验证和微调 UI 配色方案。输入一个主色 HEX，AI 自动生成完整的 5 色 UI 配色方案，并实时渲染在模拟 UI 卡片上，同时提供 WCAG 对比度检测和色盲模拟。

---

## ✨ 功能特性

| 功能                   | 说明                                                                        |
| ---------------------- | --------------------------------------------------------------------------- |
| 🤖 **AI 配色生成**     | 支持 DeepSeek / OpenAI / 自定义 API，输入主色 + 风格描述，自动生成 5 色方案 |
| 🎨 **实时 UI 预览**    | Hero 区域、卡片组件、标签徽章 — 配色在真实 UI 场景中即时渲染                |
| 🔍 **WCAG 对比度检测** | 自动检测 primary/neutral 与 background 的对比度，标注 AA / AAA / Fail 级别  |
| 👁️ **色盲模拟**        | 红色盲 / 绿色盲 / 蓝黄色盲 SVG 滤镜模拟，确保配色对所有人都可辨识           |
| 🔧 **精细微调**        | 对每个颜色角色独立调整亮度（±5%）和饱和度（±10%），实时生效                 |
| 📋 **一键导出**        | 复制为 CSS 变量 / Tailwind 配置 / Figma JSON 格式                           |
| 🌗 **响应式设计**      | 桌面三栏布局，移动端可折叠面板 + 底部 Sheet                                 |
| 🔑 **多 AI 供应商**    | 内置 DeepSeek、OpenAI（兼容）预设，支持任意 OpenAI 兼容的自定义端点         |

---

## 🛠️ 技术栈

| 技术                                           | 用途                             |
| ---------------------------------------------- | -------------------------------- |
| **Vue 3** (Composition API + `<script setup>`) | 前端框架                         |
| **TypeScript** (严格模式)                      | 类型安全                         |
| **Vite**                                       | 构建工具                         |
| **Tailwind CSS 3**                             | 样式框架                         |
| **chroma-js**                                  | 颜色转换 / 对比度计算 / 调色运算 |
| **@vueuse/core**                               | Vue 工具库                       |

---

## 🚀 快速开始

### 前置条件

- Node.js >= 18
- pnpm（推荐）或 npm

### 安装

```bash
# 克隆项目
cd ChromaLens

# 安装依赖
pnpm install
```

### 开发

```bash
pnpm dev
```

启动后访问 `http://localhost:3000`，浏览器会自动打开。

### 构建

```bash
pnpm build
```

构建产物输出到 `dist/` 目录。

---

## 📖 使用指南

### 1. 配置 AI 供应商

点击右上角 **🔑 API Key** 按钮，在弹窗中：

1. 选择供应商：**DeepSeek** / **OpenAI（兼容）** / **自定义**
2. 输入对应 API Key
3. 若选「自定义」，还需填写 API 端点 URL 和模型名称
4. 点击「保存」

> API Key 仅存储在浏览器本地 localStorage，不会上传到任何服务器。

### 2. 生成配色

1. 在左侧面板通过取色器或 HEX 输入框选择**主色**
2. 可选：输入**风格描述**（如"温暖"、"科技感"、"极简"）
3. 点击 **🎨 AI 生成配色**

> 若 AI 接口不可用，会自动降级为 chroma-js 本地算法生成补色方案。

### 3. 微调配色

在「精细微调」区域，对每个颜色角色：

| 按钮 | 作用       | 变化量 |
| ---- | ---------- | ------ |
| ☀️   | 增加亮度   | ~5%    |
| 🌙   | 降低亮度   | ~5%    |
| 🎨   | 增加饱和度 | ~10%   |
| ⬜   | 降低饱和度 | ~10%   |

### 4. 验证配色

**对比度检测** — 右侧面板显示三项关键检测结果：

- primary ↔ background
- neutral ↔ background
- primary ↔ neutral

标注为绿色 ✅（AA/AAA 合规）、黄色 ✅（AA 合规）或红色 ❌（不符合无障碍标准）。

**色盲模拟** — 点击右侧面板的色盲模式按钮，预览区即切换为对应色盲视觉：

| 模式        | 占比     |
| ----------- | -------- |
| 👁️ 正常视觉 | —        |
| 🔴 红色盲   | ~8% 男性 |
| 🟢 绿色盲   | ~6% 男性 |
| 🔵 蓝黄色盲 | 罕见     |

### 5. 导出配色

桌面端：点击顶栏的 **📋 CSS** / **🎨 TW** / **🎯 Figma** 按钮
移动端：点击右下角 **?** 按钮 → 底部 Sheet 中的导出区域

---

## 📁 项目结构

```
ChromaLens/
├── index.html                    # 入口 HTML
├── package.json
├── tsconfig.json
├── vite.config.ts                # Vite 配置（@ 别名）
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.ts                   # Vue 应用入口
    ├── style.css                 # 全局样式 / Tailwind / 动画
    ├── App.vue                   # 根组件（三栏布局 + 弹窗 + Toast）
    ├── env.d.ts                  # 类型声明
    ├── types/
    │   └── color.ts              # 所有类型定义 + 内置 AI 供应商预设
    ├── utils/
    │   └── color.ts              # 颜色工具函数
    ├── services/
    │   └── aiPalette.ts          # AI 多供应商调用 + 响应解析 + fallback
    ├── composables/
    │   └── useColorPalette.ts    # 核心状态管理组合式函数
    └── components/
        ├── ControlPanel.vue      # 左侧控制面板
        ├── PalettePreview.vue    # 中央预览区（UI 卡片 + 骨架屏 + 色盲滤镜）
        └── InfoPanel.vue         # 右侧信息面板
```

---

## 🧩 核心架构

### 数据流

```
用户输入主色 HEX
     │
     ▼
useColorPalette (组合式函数)
     │
     ├─▶ AI 模式: aiPalette.fetchPaletteFromAI(request, config)
     │      │
     │      ├─▶ 成功 → 返回 AI 配色
     │      └─▶ 失败 → generateFallbackPalette() 降级
     │
     └─▶ 本地模式: updateMainHex() → generateFallbackPalette()
     │
     ▼
palette (响应式) ──▶ 三栏组件实时渲染
     │
     ├─▶ PalettePreview: UI 卡片
     ├─▶ InfoPanel: 色值 + 对比度 + 色盲 + 导出
     └─▶ ControlPanel: 微调操作
```

### 颜色工具链 (`utils/color.ts`)

所有颜色运算基于 chroma-js：

- **转换**: `hexToRgb()` / `hexToHsl()` / `rgbToHex()`
- **对比度**: `getContrastRatio()` → WCAG 2.1 标准
- **调色**: `lighten()` / `darken()` / `saturate()` / `desaturate()`
- **导出**: `exportPalette()` → CSS 变量 / Tailwind / Figma
- **色盲矩阵**: `COLOR_BLIND_MATRICES`（protanopia / deuteranopia / tritanopia）

### AI 服务 (`services/aiPalette.ts`)

- 支持多供应商配置，通过 `AiProviderConfig` 接口统一管理
- 兼容 OpenAI 格式的 API 响应（`choices[0].message.content`）
- 响应解析兼容纯 JSON / Markdown 代码块 / 带说明文字混合格式

---

## 🔌 API 接口说明

ChromaLens 调用 OpenAI 兼容的 Chat Completions 接口：

```
POST {apiEndpoint}
Content-Type: application/json
Authorization: Bearer {apiKey}

{
  "model": "{model}",
  "messages": [
    { "role": "system", "content": "你是一位专业的 UI 配色设计师..." },
    { "role": "user", "content": "根据主色 #6366F1，生成一套 5 色的 UI 配色方案。" }
  ],
  "temperature": 0.7,
  "max_tokens": 512
}
```

预期响应格式：

```json
{
  "choices": [
    {
      "message": {
        "content": "{\"palette\":{\"primary\":\"#xxx\",\"secondary\":\"#xxx\",\"accent\":\"#xxx\",\"neutral\":\"#xxx\",\"background\":\"#xxx\"},\"explanation\":\"配色说明\"}"
      }
    }
  ]
}
```

---

## 📄 License

MIT
