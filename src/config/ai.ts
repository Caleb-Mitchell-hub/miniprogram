/**
 * AI 助手客户端配置
 * Dify 地址、API Key、工作流参数等敏感配置必须保存在后端
 */

export const AI_CONFIG = {
  /** 小程序调用的业务后端 AI 代理接口 */
  API_PATH: '/api/ai/chat/workflow/stream',

  CLIENT_TYPE: 'MINI',

  /** 请求超时时间(ms)，AI 响应较慢需要更长超时 */
  TIMEOUT: 120000,

  /** 本地存储键名 */
  STORAGE_KEY_MESSAGES: 'ai_assistant_messages',
  STORAGE_KEY_SESSIONS: 'ai_assistant_sessions',
  STORAGE_KEY_CURRENT_SESSION: 'ai_assistant_current_session_id',

  /** 最大历史消息数 */
  MAX_HISTORY_MESSAGES: 50,
};
