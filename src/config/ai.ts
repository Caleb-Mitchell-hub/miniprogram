/**
 * AI 助手配置
 * Dify 工作流 API 对接参数
 */

export const AI_CONFIG = {
  /** Dify 应用 API Key (App Secret) — 需替换为实际值 */
  DIFY_API_KEY: 'app-xxxxxxxxxxxxx',

  /** Dify API 基础地址 */
  DIFY_BASE_URL: 'https://api.dify.ai/v1',

  /** 用户标识前缀，用于区分不同租户 */
  DIFY_USER_PREFIX: 'wms_user_',

  /** 请求超时时间(ms)，AI 响应较慢需要更长超时 */
  TIMEOUT: 30000,

  /** 本地存储键名 */
  STORAGE_KEY_CONVERSATION_ID: 'ai_assistant_conversation_id',
  STORAGE_KEY_MESSAGES: 'ai_assistant_messages',

  /** 最大历史消息数 */
  MAX_HISTORY_MESSAGES: 50,
};
