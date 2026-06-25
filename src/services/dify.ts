/**
 * Dify AI 工作流 API 服务
 * 直接调用 Dify API（不走项目 request 层，因响应格式不同）
 */

import { AI_CONFIG } from '../config/ai';

/** Dify Chat 请求参数 */
interface DifyChatParams {
  query: string;
  user: string;
  conversation_id?: string;
}

/** Dify Chat 响应 */
interface DifyChatResponse {
  answer: string;
  conversation_id: string;
  [key: string]: any;
}

/**
 * 发送消息到 Dify 工作流
 * @param query 用户输入的问题
 * @param conversationId 会话ID（可选，用于保持上下文连续）
 * @returns { answer, conversationId }
 */
export function sendMessage(query: string, conversationId?: string): Promise<{ answer: string; conversationId: string }> {
  return new Promise((resolve, reject) => {
    const user = AI_CONFIG.DIFY_USER_PREFIX + (getApp().globalData?.tenantId || 'anonymous');

    const data: DifyChatParams = {
      query,
      user,
      response_mode: 'blocking' as any,
    };

    if (conversationId) {
      data.conversation_id = conversationId;
    }

    wx.request({
      url: AI_CONFIG.DIFY_BASE_URL + '/chat-messages',
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + AI_CONFIG.DIFY_API_KEY,
      },
      data,
      timeout: AI_CONFIG.TIMEOUT,
      success(res: any) {
        if (res.statusCode === 200 && res.data) {
          const body = res.data as DifyChatResponse;
          resolve({
            answer: body.answer || '（AI 未返回内容）',
            conversationId: body.conversation_id || conversationId || '',
          });
        } else {
          reject({
            message: (res.data as any)?.message || 'AI 服务返回异常，请稍后重试',
            code: res.statusCode,
          });
        }
      },
      fail(err: any) {
        console.error('[Dify API] 请求失败:', err);
        if (err.errMsg?.includes('timeout')) {
          reject({ message: 'AI 响应超时，请简化问题后重试' });
        } else {
          reject({ message: '网络连接失败，请检查网络后重试' });
        }
      },
    });
  });
}

/**
 * 获取会话历史消息（Dify 服务端）
 * @param conversationId 会话ID
 */
export function getConversationMessages(conversationId: string, user: string): Promise<any> {
  return new Promise((resolve, reject) => {
    wx.request({
      url: AI_CONFIG.DIFY_BASE_URL + '/messages',
      method: 'GET',
      header: {
        'Authorization': 'Bearer ' + AI_CONFIG.DIFY_API_KEY,
      },
      data: {
        conversation_id: conversationId,
        user,
        limit: 20,
      },
      timeout: 10000,
      success(res: any) {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(res.data);
        }
      },
      fail(err: any) {
        reject(err);
      },
    });
  });
}
