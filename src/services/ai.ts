import { AI_CONFIG } from '../config/ai';
import { SseEvent, SseParser } from '../utils/sse';

export interface AiChatResponse {
  answer: string;
}

export interface StreamMessageOptions {
  userId?: string;
  conversationId?: string;
  onDelta?: (text: string, event: SseEvent) => void;
  onEvent?: (event: SseEvent) => void;
  onComplete?: (result: AiChatResponse, response: WechatMiniprogram.RequestSuccessCallbackResult) => void;
  onError?: (error: Error | WechatMiniprogram.GeneralCallbackResult) => void;
}

export interface SendMessageStreamHandlers {
  userId?: string;
  conversationId?: string;
  onChunk?: (text: string, event?: SseEvent) => void;
  onEvent?: (event: SseEvent) => void;
  onComplete?: (
    answer: string,
    result?: AiChatResponse,
    response?: WechatMiniprogram.RequestSuccessCallbackResult,
  ) => void;
  onError?: (error: Error | WechatMiniprogram.GeneralCallbackResult) => void;
}

function getAppInstance(): IAppOption | null {
  try {
    return typeof getApp === 'function'
      ? getApp<IAppOption>({ allowDefault: true } as any)
      : null;
  } catch (error) {
    return null;
  }
}

function createChunkDecoder(): (data: ArrayBuffer) => string {
  const decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;

  return (data) => {
    if (decoder) return decoder.decode(data, { stream: true });

    try {
      return decodeURIComponent(Array.prototype.map.call(
        new Uint8Array(data),
        (byte: number) => `%${byte.toString(16).padStart(2, '0')}`,
      ).join(''));
    } catch (error) {
      return '';
    }
  };
}

function extractText(data: unknown): string {
  if (Array.isArray(data)) {
    return data.map((item) => extractText(item)).join('');
  }
  if (!data || typeof data !== 'object') return '';
  const payload = data as any;
  const candidates = [
    payload.answer,
    payload.text,
    payload.delta,
    payload.data?.answer,
    payload.data?.text,
    payload.data?.outputs?.answer,
    payload.outputs?.answer,
  ];
  const value = candidates.find((candidate) => typeof candidate === 'string');
  return typeof value === 'string' ? value : '';
}

export function streamMessage(query: string, options: StreamMessageOptions = {}): WechatMiniprogram.RequestTask {
  const app = getAppInstance();
  const token = app?.globalData?.token || wx.getStorageSync('token');
  const parser = new SseParser();
  const decodeChunk = createChunkDecoder();
  let answer = '';
  let reportedError = false;
  const header: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
    'X-Client-Type': AI_CONFIG.CLIENT_TYPE,
  };
  if (token) header.Authorization = `Bearer ${token}`;

  const data: Record<string, string> = { query };
  if (options.userId) data.user_id = options.userId;
  if (options.conversationId) data.conversation_id = options.conversationId;

  const baseUrl = app?.globalData?.baseUrl || 'http://10.126.68.69:8093';
  const url = AI_CONFIG.API_PATH.startsWith('http') ? AI_CONFIG.API_PATH : baseUrl + AI_CONFIG.API_PATH;

  const task = wx.request({
    url,
    method: 'POST',
    data,
    header,
    timeout: AI_CONFIG.TIMEOUT,
    enableChunked: true,
    success: (response) => {
      if (reportedError) return;
      if (response.statusCode >= 200 && response.statusCode < 300) {
        options.onComplete?.({ answer }, response);
        return;
      }

      reportedError = true;
      const payload = response.data as any;
      options.onError?.(new Error(payload?.detail || payload?.message || `AI request failed (${response.statusCode})`));
    },
    fail: (error) => {
      if (!reportedError) options.onError?.(error);
    },
  });

  task.onChunkReceived((chunk) => {
    try {
      parser.push(decodeChunk(chunk.data)).forEach((event) => {
        options.onEvent?.(event);
        const text = extractText(event.data);
        if (text) {
          answer += text;
          options.onDelta?.(text, event);
        }
      });
    } catch (error) {
      if (!reportedError) {
        reportedError = true;
        options.onError?.(error instanceof Error ? error : new Error(String(error)));
      }
    }
  });

  return task;
}

/**
 * 通过业务后端调用 AI 助手。
 * Dify 地址和 API Key 仅由后端保存。
 */
export function sendMessageStream(
  query: string,
  handlers: SendMessageStreamHandlers = {},
): WechatMiniprogram.RequestTask {
  return streamMessage(query, {
    userId: handlers.userId,
    conversationId: handlers.conversationId,
    onDelta: (text, event) => handlers.onChunk?.(text, event),
    onEvent: handlers.onEvent,
    onComplete: (result, response) => handlers.onComplete?.(result.answer, result, response),
    onError: handlers.onError,
  });
}

export function sendMessage(
  query: string,
  options: Pick<StreamMessageOptions, 'userId' | 'conversationId'> = {},
): Promise<AiChatResponse> {
  return new Promise<AiChatResponse>((resolve, reject) => {
    sendMessageStream(query, {
      userId: options.userId,
      conversationId: options.conversationId,
      onComplete: (answer) => resolve({ answer }),
      onError: (error) => reject(error),
    });
  });
}
