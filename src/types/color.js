/**
 * ChromaLens — 核心类型定义
 */
/** 内置供应商预设 */
export const BUILT_IN_PROVIDERS = [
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
];
