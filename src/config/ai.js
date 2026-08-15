"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_CONFIG = void 0;

/**
 * AI 助手客户端配置。
 * Dify 地址、API Key、工作流参数等敏感配置必须保存在后端。
 */
exports.AI_CONFIG = {
  API_PATH: '/api/ai/chat/workflow/stream',
  CLIENT_TYPE: 'MINI',
  TIMEOUT: 120000,
  STORAGE_KEY_MESSAGES: 'ai_assistant_messages',
  STORAGE_KEY_SESSIONS: 'ai_assistant_sessions',
  STORAGE_KEY_CURRENT_SESSION: 'ai_assistant_current_session_id',
  MAX_HISTORY_MESSAGES: 50,
};
