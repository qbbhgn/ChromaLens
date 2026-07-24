<script setup lang="ts">
/**
 * ChromaLens — 根组件
 *
 * 三栏布局：左侧控制面板 | 中央预览区 | 右侧信息面板
 * 支持移动端控制面板折叠 + API Key 配置弹窗。
 */
import { ref } from 'vue'
import { useColorPalette } from '@/composables/useColorPalette'
import ControlPanel from '@/components/ControlPanel.vue'
import PalettePreview from '@/components/PalettePreview.vue'
import InfoPanel from '@/components/InfoPanel.vue'

const {
  mainHex,
  palette,
  paletteSource,
  aiExplanation,
  styleDescription,
  isLoading,
  colorBlindMode,
  toast,
  isPanelOpen,
  contrastResults,
  hasApiKey,
  updateMainHex,
  generateWithAI,
  adjustColor,
  copyExport,
  copyCssVars,
  showToast,
  saveApiKey,
  providerConfigs,
  selectedProviderId,
  currentProvider,
  selectProvider,
  updateCustomProvider,
} = useColorPalette()

/* ───── API Key 弹窗状态 ───── */
const showApiKeyModal = ref(false)
const showMobileInfo = ref(false)
const tempApiKey = ref('')
const tempSelectedProvider = ref('deepseek')
const tempCustomEndpoint = ref('')
const tempCustomModel = ref('')

function openApiKeyModal() {
  tempApiKey.value = currentProvider.value.apiKey
  tempSelectedProvider.value = selectedProviderId.value
  // 读取自定义配置
  const custom = providerConfigs.value.find((c) => c.id === 'custom')
  tempCustomEndpoint.value = custom?.apiEndpoint || ''
  tempCustomModel.value = custom?.model || ''
  showApiKeyModal.value = true
}

function confirmApiKey() {
  // 切换供应商
  selectProvider(tempSelectedProvider.value)
  // 保存当前供应商的 Key
  saveApiKey(tempApiKey.value)
  // 若选了自定义，保存自定义配置
  if (tempSelectedProvider.value === 'custom') {
    updateCustomProvider({
      apiEndpoint: tempCustomEndpoint.value,
      model: tempCustomModel.value,
      apiKey: tempApiKey.value,
    })
  }
  showApiKeyModal.value = false
  showToast('AI 配置已保存', 'success')
}

function handleReset() {
  updateMainHex('#6366F1')
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航 -->
    <header
      class="sticky top-0 z-30 border-b border-gray-200 bg-white/80 backdrop-blur-md"
    >
      <div
        class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6"
      >
        <div class="flex items-center gap-3">
          <!-- 移动端菜单按钮 -->
          <button
            class="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 lg:hidden"
            @click="isPanelOpen = !isPanelOpen"
            :title="isPanelOpen ? '收起面板' : '展开面板'"
          >
            <svg
              class="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                v-if="isPanelOpen"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
              <path
                v-else
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <div>
            <h1 class="text-lg font-bold text-gray-900">ChromaLens</h1>
            <p class="text-xs text-gray-400">AI 配色验证与调色工具</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <!-- 导出按钮（桌面端） -->
          <div class="hidden items-center gap-1 md:flex">
            <button
              class="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100"
              @click="copyExport('css-vars')"
              title="复制 CSS 变量"
            >
              📋 CSS
            </button>
            <button
              class="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100"
              @click="copyExport('tailwind')"
              title="复制 Tailwind 配置"
            >
              🎨 TW
            </button>
            <button
              class="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100"
              @click="copyExport('figma')"
              title="复制 Figma JSON"
            >
              🎯 Figma
            </button>
          </div>
          <a
            href="https://github.com/qbbhgn/ChromaLens"
            target="_blank"
            rel="noopener noreferrer"
            class="hidden items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100 sm:inline-flex"
            title="在 GitHub 上查看源码"
          >
            <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path
                d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
              />
            </svg>
            GitHub
          </a>
          <span
            class="hidden rounded-full px-2 py-0.5 text-xs font-medium sm:inline-block"
            :class="
              hasApiKey
                ? 'bg-green-100 text-green-700'
                : 'bg-amber-100 text-amber-700'
            "
          >
            {{ hasApiKey ? currentProvider.name + ' 已就绪' : '未配置 Key' }}
          </span>
          <!-- 移动端 GitHub 图标 -->
          <a
            href="https://github.com/qbbhgn/ChromaLens"
            target="_blank"
            rel="noopener noreferrer"
            class="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-100 sm:hidden"
            title="在 GitHub 上查看源码"
          >
            <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
              <path
                d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
              />
            </svg>
          </a>
          <button
            class="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100"
            @click="openApiKeyModal"
          >
            🔑 API Key
          </button>
        </div>
      </div>
    </header>

    <!-- 主内容：三栏布局 -->
    <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div class="flex gap-6">
        <!-- 左侧控制面板 -->
        <aside
          class="w-72 flex-shrink-0 transition-all duration-300"
          :class="
            isPanelOpen
              ? 'max-lg:fixed max-lg:inset-0 max-lg:z-20'
              : 'max-lg:hidden'
          "
        >
          <!-- 移动端遮罩层 -->
          <div
            class="hidden max-lg:absolute max-lg:inset-0 max-lg:block max-lg:bg-black/30"
            @click="isPanelOpen = false"
          />
          <!-- 统一容器：桌面端卡片 / 移动端左侧抽屉 -->
          <div
            class="rounded-xl border bg-white shadow-sm max-lg:absolute max-lg:left-0 max-lg:top-0 max-lg:bottom-0 max-lg:flex max-lg:w-[80vw] max-lg:max-w-sm max-lg:flex-col max-lg:rounded-none max-lg:border-0 max-lg:shadow-xl max-lg:animate-slide-in-left"
          >
            <!-- 移动端固定头部：标题 + 关闭按钮 -->
            <div
              class="sticky top-0 z-10 hidden items-center justify-between bg-white px-5 pt-4 pb-2 max-lg:flex"
            >
              <h2 class="text-sm font-semibold text-gray-900">控制面板</h2>
              <button
                class="rounded-full p-1 text-gray-400 hover:bg-gray-100"
                @click="isPanelOpen = false"
              >
                <svg
                  class="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <!-- 内容区：桌面端内边距 / 移动端滚动 -->
            <div
              class="p-5 max-lg:flex-1 max-lg:overflow-y-auto max-lg:px-5 max-lg:pb-8"
            >
              <ControlPanel
                :main-hex="mainHex"
                :style-description="styleDescription"
                :is-loading="isLoading"
                :has-api-key="hasApiKey"
                :palette="palette"
                @update:main-hex="updateMainHex"
                @update:style-description="styleDescription = $event"
                @generate="generateWithAI"
                @adjust-color="adjustColor"
                @reset="handleReset"
              />
            </div>
          </div>
        </aside>

        <!-- 中央预览区 -->
        <main class="min-w-0 flex-1">
          <PalettePreview
            :palette="palette"
            :color-blind-mode="colorBlindMode"
            :is-loading="isLoading"
          />
        </main>

        <!-- 右侧信息面板（桌面端） -->
        <aside class="w-72 flex-shrink-0 max-lg:hidden">
          <div class="rounded-xl border bg-white p-5 shadow-sm">
            <InfoPanel
              :palette="palette"
              :contrast-results="contrastResults"
              :color-blind-mode="colorBlindMode"
              :ai-explanation="aiExplanation"
              :palette-source="paletteSource"
              @update:color-blind-mode="colorBlindMode = $event"
              @copy-export="copyExport"
              @copy-css-vars="copyCssVars"
            />
          </div>
        </aside>

        <!-- 移动端信息面板浮动按钮 -->
        <button
          class="fixed bottom-6 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg transition-transform hover:scale-110 active:scale-95 lg:hidden"
          @click="showMobileInfo = !showMobileInfo"
          title="信息面板"
        >
          <svg
            class="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>

        <!-- 移动端信息面板底部弹出 -->
        <Teleport to="body">
          <div v-if="showMobileInfo" class="fixed inset-0 z-40 lg:hidden">
            <div
              class="absolute inset-0 bg-black/30"
              @click="showMobileInfo = false"
            />
            <div
              class="absolute bottom-0 left-0 right-0 flex max-h-[70vh] flex-col rounded-t-2xl bg-white shadow-xl animate-fade-in-up"
            >
              <!-- 固定头部：拖拽指示条 + 关闭按钮 -->
              <div
                class="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl bg-white px-5 pb-3 pt-5"
              >
                <div class="mx-auto h-1 w-10 rounded-full bg-gray-300" />
                <button
                  class="-mr-1 -mt-1 rounded-full p-1 text-gray-400 hover:bg-gray-100"
                  @click="showMobileInfo = false"
                >
                  <svg
                    class="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <div class="overflow-y-auto px-5 pb-8">
                <InfoPanel
                  :palette="palette"
                  :contrast-results="contrastResults"
                  :color-blind-mode="colorBlindMode"
                  :ai-explanation="aiExplanation"
                  :palette-source="paletteSource"
                  @update:color-blind-mode="colorBlindMode = $event"
                  @copy-export="copyExport"
                  @copy-css-vars="copyCssVars"
                />
                <!-- 移动端导出按钮 -->
                <div class="mt-4 space-y-2 border-t border-gray-100 pt-4">
                  <p class="text-xs font-semibold text-gray-500">导出</p>
                  <button
                    class="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
                    @click="copyExport('css-vars')"
                  >
                    📋 复制 CSS 变量
                  </button>
                  <button
                    class="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
                    @click="copyExport('tailwind')"
                  >
                    🎨 复制 Tailwind 配置
                  </button>
                  <button
                    class="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
                    @click="copyExport('figma')"
                  >
                    🎯 复制 Figma JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Teleport>
      </div>
    </div>

    <!-- AI 配置弹窗 -->
    <Teleport to="body">
      <div
        v-if="showApiKeyModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      >
        <div class="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
          <h3 class="mb-1 text-lg font-semibold text-gray-900">
            AI 供应商配置
          </h3>
          <p class="mb-4 text-xs text-gray-500">
            Key 仅存储在本地浏览器，不会上传到服务器。
          </p>

          <!-- 供应商选择 -->
          <label class="mb-1.5 block text-xs font-medium text-gray-600">
            选择供应商
          </label>
          <div class="mb-3 flex gap-2">
            <button
              v-for="p in providerConfigs"
              :key="p.id"
              class="flex-1 rounded-lg px-3 py-2 text-xs font-medium transition-colors"
              :class="
                tempSelectedProvider === p.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              "
              @click="tempSelectedProvider = p.id"
            >
              {{ p.name }}
            </button>
          </div>

          <!-- API Key -->
          <label class="mb-1.5 block text-xs font-medium text-gray-600">
            API Key
          </label>
          <input
            v-model="tempApiKey"
            type="password"
            class="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            :placeholder="
              tempSelectedProvider === 'custom'
                ? '输入 API Key'
                : 'sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
            "
          />

          <!-- 自定义：端点 + 模型 -->
          <template v-if="tempSelectedProvider === 'custom'">
            <label class="mb-1.5 block text-xs font-medium text-gray-600">
              API 端点 URL
            </label>
            <input
              v-model="tempCustomEndpoint"
              type="text"
              class="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="https://api.example.com/v1/chat/completions"
            />
            <label class="mb-1.5 block text-xs font-medium text-gray-600">
              模型名称
            </label>
            <input
              v-model="tempCustomModel"
              type="text"
              class="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="gpt-4o-mini"
            />
          </template>

          <div class="flex justify-end gap-2">
            <button
              class="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
              @click="showApiKeyModal = false"
            >
              取消
            </button>
            <button
              class="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
              @click="confirmApiKey"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 页脚 -->
    <footer class="border-t border-gray-200 bg-white/60 py-6 text-center">
      <a
        href="https://github.com/qbbhgn/ChromaLens"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900 hover:shadow-sm"
      >
        <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
          <path
            d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
          />
        </svg>
        <span>Star on GitHub</span>
        <svg
          class="h-3.5 w-3.5 opacity-50"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
          />
        </svg>
      </a>
      <p class="mt-3 text-xs text-gray-400">开源项目 · MIT 许可证</p>
    </footer>

    <!-- Toast 提示 -->
    <Teleport to="body">
      <div
        v-if="toast"
        class="toast-enter fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg sm:bottom-6"
        :class="
          toast.type === 'success'
            ? 'bg-green-600 text-white'
            : 'bg-red-600 text-white'
        "
      >
        {{ toast.message }}
      </div>
    </Teleport>
  </div>
</template>
