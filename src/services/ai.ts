import { AI_CONFIG } from '../config/ai';
import { BASE_URL } from '../config/env';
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

function debugLog(app: IAppOption | null, ...args: any[]) {
  const logger = app?.globalData?.log;
  if (typeof logger === 'function') {
    logger.apply(app?.globalData, args);
    return;
  }
  if (app?.globalData?.DEBUG) {
    console.log(...args);
  }
}

function debugWarn(app: IAppOption | null, ...args: any[]) {
  if (app?.globalData?.DEBUG) {
    console.warn(...args);
  }
}

function previewChunk(text: string, maxLength = 300): string {
  const value = String(text || '');
  return value.length > maxLength ? `${value.slice(0, maxLength)}...(truncated)` : value;
}

function previewJson(value: unknown, maxLength = 1200): string {
  try {
    return previewChunk(JSON.stringify(value), maxLength);
  } catch (error) {
    return previewChunk(String(value), maxLength);
  }
}

function createRequestId(): string {
  return `ai-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isRecord(value: unknown): value is Record<string, any> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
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

function getOutputKeys(value: unknown): string[] {
  return isRecord(value) ? Object.keys(value) : [];
}

function summarizeDifyEvent(event: SseEvent) {
  const payload = isRecord(event.data) ? event.data : {};
  const data = isRecord(payload.data) ? payload.data : {};
  const outputs = isRecord(data.outputs) ? data.outputs : (isRecord(payload.outputs) ? payload.outputs : {});
  return {
    sseEvent: event.event,
    difyEvent: payload.event || event.event,
    workflowRunId: payload.workflow_run_id || data.workflow_run_id || '',
    taskId: payload.task_id || data.task_id || '',
    nodeId: data.node_id || '',
    nodeType: data.node_type || '',
    nodeTitle: data.title || '',
    workflowStatus: data.status || payload.status || '',
    outputKeys: getOutputKeys(outputs),
    error: data.error || payload.error || '',
    rawDataPreview: previewJson(event.data, 1600),
  };
}

function extractTextWithDiagnostics(data: unknown): { text: string; matchedPath: string; triedPaths: string[] } {
  if (Array.isArray(data)) {
    const nested = data.map((item) => extractTextWithDiagnostics(item));
    const text = nested.map((item) => item.text).join('');
    const matched = nested.find((item) => item.matchedPath);
    return {
      text,
      matchedPath: matched?.matchedPath || '',
      triedPaths: nested.flatMap((item) => item.triedPaths),
    };
  }
  if (!isRecord(data)) return { text: '', matchedPath: '', triedPaths: [] };
  const payload = data as any;
  const candidates = [
    { path: 'answer', value: payload.answer },
    { path: 'text', value: payload.text },
    { path: 'delta', value: payload.delta },
    { path: 'data.answer', value: payload.data?.answer },
    { path: 'data.text', value: payload.data?.text },
    { path: 'data.outputs.answer', value: payload.data?.outputs?.answer },
    { path: 'outputs.answer', value: payload.outputs?.answer },
  ];
  const match = candidates.find((candidate) => typeof candidate.value === 'string');
  return {
    text: typeof match?.value === 'string' ? match.value : '',
    matchedPath: match?.path || '',
    triedPaths: candidates.map((candidate) => candidate.path),
  };
}

function extractText(data: unknown): string {
  return extractTextWithDiagnostics(data).text;
}

function isWorkflowFinishedEvent(eventName: unknown): boolean {
  return String(eventName || '') === 'workflow_finished';
}

function mergeExtractedText(
  answer: string,
  text: string,
  difyEvent: unknown,
): { answer: string; delta: string } {
  if (!text) {
    return { answer, delta: '' };
  }

  if (isWorkflowFinishedEvent(difyEvent) && answer) {
    if (text.indexOf(answer) === 0) {
      return { answer: text, delta: '' };
    }
    if (answer.indexOf(text) === 0) {
      return { answer, delta: '' };
    }
  }

  return { answer: answer + text, delta: text };
}

export function streamMessage(query: string, options: StreamMessageOptions = {}): WechatMiniprogram.RequestTask {
  const app = getAppInstance();
  const token = app?.globalData?.token || wx.getStorageSync('token');
  const parser = new SseParser();
  const decodeChunk = createChunkDecoder();
  let answer = '';
  let reportedError = false;
  let chunkCount = 0;
  let eventCount = 0;
  let lastDifyEvent = '';
  let lastWorkflowStatus = '';
  let lastWorkflowError = '';
  const startedAt = Date.now();
  const requestId = createRequestId();
  const header: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
    'X-Client-Type': AI_CONFIG.CLIENT_TYPE,
  };
  if (token) header.Authorization = `Bearer ${token}`;

  const data: Record<string, string> = { query };
  if (options.userId) data.user_id = options.userId;
  if (options.conversationId) data.conversation_id = options.conversationId;

  const baseUrl = app?.globalData?.baseUrl || BASE_URL;
  const url = AI_CONFIG.API_PATH.startsWith('http') ? AI_CONFIG.API_PATH : baseUrl + AI_CONFIG.API_PATH;

  debugLog(app, '[AI assistant][stream] request start', {
    requestId,
    url,
    payload: data,
    hasToken: !!token,
    clientType: AI_CONFIG.CLIENT_TYPE,
    timeout: AI_CONFIG.TIMEOUT,
  });

  const task = wx.request({
    url,
    method: 'POST',
    data,
    header,
    timeout: AI_CONFIG.TIMEOUT,
    enableChunked: true,
    success: (response) => {
      if (reportedError) return;
      debugLog(app, '[AI assistant][stream] request finish', {
        requestId,
        statusCode: response.statusCode,
        elapsed: Date.now() - startedAt,
        chunkCount,
        eventCount,
        lastDifyEvent,
        lastWorkflowStatus,
        lastWorkflowError,
        answerLength: answer.length,
        hasAnswer: !!answer,
      });
      if (response.statusCode >= 200 && response.statusCode < 300) {
        options.onComplete?.({ answer }, response);
        return;
      }

      reportedError = true;
      const payload = response.data as any;
      debugWarn(app, '[AI assistant][stream] non-2xx response', {
        requestId,
        statusCode: response.statusCode,
        payload,
      });
      options.onError?.(new Error(payload?.detail || payload?.message || `AI request failed (${response.statusCode})`));
    },
    fail: (error) => {
      debugWarn(app, '[AI assistant][stream] request failed', {
        requestId,
        elapsed: Date.now() - startedAt,
        chunkCount,
        eventCount,
        error,
      });
      if (!reportedError) options.onError?.(error);
    },
  });
  (task as WechatMiniprogram.RequestTask & { __aiRequestId?: string }).__aiRequestId = requestId;

  task.onChunkReceived((chunk) => {
    try {
      chunkCount += 1;
      const rawChunk = decodeChunk(chunk.data);
      const events = parser.push(rawChunk);
      debugLog(app, '[AI assistant][stream] raw chunk', {
        requestId,
        chunkIndex: chunkCount,
        rawLength: rawChunk.length,
        rawPreview: previewChunk(rawChunk, 1000),
        parsedEventCount: events.length,
      });
      events.forEach((event) => {
        eventCount += 1;
        options.onEvent?.(event);
        const eventSummary = summarizeDifyEvent(event);
        lastDifyEvent = String(eventSummary.difyEvent || '');
        lastWorkflowStatus = String(eventSummary.workflowStatus || lastWorkflowStatus || '');
        lastWorkflowError = String(eventSummary.error || lastWorkflowError || '');
        debugLog(app, '[AI assistant][stream] event summary', {
          requestId,
          eventIndex: eventCount,
          ...eventSummary,
        });
        const extraction = extractTextWithDiagnostics(event.data);
        debugLog(app, '[AI assistant][stream] text extraction', {
          requestId,
          eventIndex: eventCount,
          sseEvent: event.event,
          difyEvent: eventSummary.difyEvent,
          triedPaths: extraction.triedPaths,
          matchedPath: extraction.matchedPath,
          textLength: extraction.text.length,
          textPreview: previewChunk(extraction.text, 500),
          accumulatedAnswerLength: answer.length + extraction.text.length,
        });
        const merge = mergeExtractedText(answer, extraction.text, eventSummary.difyEvent);
        answer = merge.answer;
        if (merge.delta) {
          options.onDelta?.(merge.delta, event);
        }
      });
    } catch (error) {
      if (!reportedError) {
        reportedError = true;
        debugWarn(app, '[AI assistant][stream] chunk parse failed', {
          requestId,
          chunkCount,
          eventCount,
          error,
        });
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
