/**
 * ChromaLens — 配色方案状态管理组合式函数
 *
 * 集中管理配色方案的生成、微调、对比度检测、色盲模拟、导出等所有状态与操作。
 */
import { ref, computed } from 'vue';
import { generateFallbackPalette, checkPaletteContrasts, lighten, darken, saturate, desaturate, exportPalette, isValidHex, } from '@/utils/color';
import { generatePaletteSafe, loadProviderConfigs, saveProviderConfigs, loadSelectedProvider, saveSelectedProvider, getProviderConfig, } from '@/services/aiPalette';
/** 默认主色 */
const DEFAULT_HEX = '#6366F1';
export function useColorPalette() {
    /* ───────── 响应式状态 ───────── */
    /** 用户输入的主色 HEX */
    const mainHex = ref(DEFAULT_HEX);
    /** 当前完整配色方案 */
    const palette = ref(generateFallbackPalette(DEFAULT_HEX));
    /** 配色方案来源（AI 或本地 fallback） */
    const paletteSource = ref('fallback');
    /** AI 解释说明 */
    const aiExplanation = ref(undefined);
    /** 风格描述 */
    const styleDescription = ref('');
    /** 加载状态 */
    const isLoading = ref(false);
    /** 错误信息 */
    const error = ref(null);
    /** 色盲模拟模式 */
    const colorBlindMode = ref('none');
    /** 所有供应商配置 */
    const providerConfigs = ref(loadProviderConfigs());
    /** 当前选中的供应商 ID */
    const selectedProviderId = ref(loadSelectedProvider());
    /** 当前供应商配置（计算属性） */
    const currentProvider = computed(() => getProviderConfig(providerConfigs.value, selectedProviderId.value));
    /** 已保存的 API Key（当前供应商） */
    const apiKey = computed(() => currentProvider.value.apiKey);
    /** Toast 提示 */
    const toast = ref(null);
    /** 展开/折叠移动端控制面板 */
    const isPanelOpen = ref(true);
    /* ───────── 计算属性 ───────── */
    /** 三项关键对比度检测结果 */
    const contrastResults = computed(() => checkPaletteContrasts(palette.value));
    /** AI 是否可用（有 Key） */
    const hasApiKey = computed(() => apiKey.value.length > 0);
    /** 导出为 CSS 变量字符串 */
    const cssVarsExport = computed(() => exportPalette(palette.value, 'css-vars'));
    /* ───────── 主色变更 ───────── */
    /** 当用户修改主色输入时，仅更新本地预览（使用 fallback） */
    function updateMainHex(hex) {
        if (isValidHex(hex)) {
            mainHex.value = hex;
            palette.value = generateFallbackPalette(hex);
            paletteSource.value = 'fallback';
            aiExplanation.value = undefined;
        }
    }
    /* ───────── AI 生成 ───────── */
    /** 调用 AI 生成配色方案 */
    async function generateWithAI() {
        const hex = mainHex.value;
        if (!isValidHex(hex)) {
            error.value = '请输入有效的 HEX 色值';
            return;
        }
        isLoading.value = true;
        error.value = null;
        try {
            const request = {
                hex,
                style: styleDescription.value || undefined,
            };
            const config = getProviderConfig(providerConfigs.value, selectedProviderId.value);
            const result = await generatePaletteSafe(request, config);
            palette.value = result.palette;
            paletteSource.value = result.source;
            aiExplanation.value = result.explanation;
            if (result.source === 'fallback') {
                showToast('AI 服务不可用，已使用本地配色方案', 'error');
            }
            else {
                showToast('AI 配色生成成功', 'success');
            }
        }
        catch (err) {
            error.value = err.message;
            showToast('生成失败', 'error');
        }
        finally {
            isLoading.value = false;
        }
    }
    /* ───────── 微调操作 ───────── */
    /** 对指定角色执行微调 */
    function adjustColor(role, action) {
        const current = palette.value[role];
        let result;
        switch (action) {
            case 'lighten':
                result = lighten(current);
                break;
            case 'darken':
                result = darken(current);
                break;
            case 'saturate':
                result = saturate(current);
                break;
            case 'desaturate':
                result = desaturate(current);
                break;
        }
        palette.value = { ...palette.value, [role]: result };
        paletteSource.value = 'fallback';
    }
    /* ───────── 导出 ───────── */
    /** 复制导出文本到剪贴板 */
    async function copyExport(format) {
        const text = exportPalette(palette.value, format);
        try {
            await navigator.clipboard.writeText(text);
            showToast(`已复制 ${formatLabels[format]} 格式`, 'success');
        }
        catch {
            showToast('复制失败，请手动复制', 'error');
        }
    }
    /** 直接复制 CSS 变量（快捷操作） */
    async function copyCssVars() {
        await copyExport('css-vars');
    }
    /* ───────── Toast ───────── */
    function showToast(message, type) {
        toast.value = { message, type };
        setTimeout(() => {
            toast.value = null;
        }, 3000);
    }
    /* ───────── 供应商管理 ───────── */
    /** 切换供应商 */
    function selectProvider(id) {
        selectedProviderId.value = id;
        saveSelectedProvider(id);
    }
    /** 更新当前供应商的 API Key */
    function saveApiKey(key) {
        const configs = providerConfigs.value.map((c) => c.id === selectedProviderId.value ? { ...c, apiKey: key } : c);
        providerConfigs.value = configs;
        saveProviderConfigs(configs);
    }
    /** 更新自定义供应商的配置（端点 / 模型 / Key） */
    function updateCustomProvider(config) {
        const configs = providerConfigs.value.map((c) => c.id === 'custom' ? { ...c, ...config } : c);
        // 若没有 custom，追加一个
        if (!configs.find((c) => c.id === 'custom')) {
            configs.push({
                id: 'custom',
                name: '自定义',
                apiEndpoint: config.apiEndpoint || '',
                model: config.model || '',
                apiKey: config.apiKey || '',
            });
        }
        providerConfigs.value = configs;
        saveProviderConfigs(configs);
    }
    return {
        // 状态
        mainHex,
        palette,
        paletteSource,
        aiExplanation,
        styleDescription,
        isLoading,
        error,
        colorBlindMode,
        apiKey,
        toast,
        isPanelOpen,
        contrastResults,
        hasApiKey,
        cssVarsExport,
        // 操作
        updateMainHex,
        generateWithAI,
        adjustColor,
        copyExport,
        copyCssVars,
        showToast,
        saveApiKey,
        // 供应商
        providerConfigs,
        selectedProviderId,
        currentProvider,
        selectProvider,
        updateCustomProvider,
    };
}
/** 导出格式的中文标签 */
const formatLabels = {
    'css-vars': 'CSS 变量',
    tailwind: 'Tailwind 配置',
    figma: 'Figma JSON',
};
