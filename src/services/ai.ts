import { AI_CONFIG } from '../config/ai';
import { request } from '../utils/request';

export interface AiChatResponse {
  answer: string;
}

/**
 * 通过业务后端调用 AI 助手。
 * Dify 地址和 API Key 仅由后端保存。
 */
export function sendMessage(query: string): Promise<AiChatResponse> {
  return request<AiChatResponse | string>({
    url: AI_CONFIG.API_PATH,
    method: 'POST',
    data: { query },
    timeout: AI_CONFIG.TIMEOUT,
    showLoading: false,
  }).then((data) => {
    if (typeof data === 'string') {
      return { answer: data };
    }
    return {
      answer: data?.answer ? String(data.answer) : '',
    };
  });
}
