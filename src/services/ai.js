"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = sendMessage;
exports.sendMessageStream = sendMessageStream;
exports.streamMessage = streamMessage;
const ai_1 = require("../config/ai");
const env_1 = require("../config/env");
const sse_1 = require("../utils/sse");

function getAppInstance() {
  try {
    return typeof getApp === 'function' ? getApp({ allowDefault: true }) : null;
  } catch (error) {
    return null;
  }
}

function debugLog(app) {
  const args = Array.prototype.slice.call(arguments, 1);
  const logger = app && app.globalData && app.globalData.log;
  if (typeof logger === 'function') {
    logger.apply(app.globalData, args);
    return;
  }
  if (app && app.globalData && app.globalData.DEBUG) {
    console.log.apply(console, args);
  }
}

function debugWarn(app) {
  const args = Array.prototype.slice.call(arguments, 1);
  if (app && app.globalData && app.globalData.DEBUG) {
    console.warn.apply(console, args);
  }
}

function previewChunk(text, maxLength) {
  const value = String(text || '');
  const limit = typeof maxLength === 'number' ? maxLength : 300;
  return value.length > limit ? value.slice(0, limit) + '...(truncated)' : value;
}

function previewJson(value, maxLength) {
  try {
    return previewChunk(JSON.stringify(value), typeof maxLength === 'number' ? maxLength : 1200);
  } catch (error) {
    return previewChunk(String(value), typeof maxLength === 'number' ? maxLength : 1200);
  }
}

function createRequestId() {
  return 'ai-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
}

function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function createChunkDecoder() {
  const decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8') : null;

  return function (data) {
    if (decoder) return decoder.decode(data, { stream: true });

    try {
      return decodeURIComponent(Array.prototype.map.call(new Uint8Array(data), function (byte) {
        return '%' + byte.toString(16).padStart(2, '0');
      }).join(''));
    } catch (error) {
      return '';
    }
  };
}

function getOutputKeys(value) {
  return isRecord(value) ? Object.keys(value) : [];
}

function summarizeDifyEvent(event) {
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

function extractTextWithDiagnostics(data) {
  if (Array.isArray(data)) {
    const nested = data.map(function (item) { return extractTextWithDiagnostics(item); });
    const text = nested.map(function (item) { return item.text; }).join('');
    const matched = nested.find(function (item) { return item.matchedPath; });
    return {
      text: text,
      matchedPath: (matched && matched.matchedPath) || '',
      triedPaths: nested.reduce(function (all, item) { return all.concat(item.triedPaths); }, []),
    };
  }
  if (!isRecord(data)) return { text: '', matchedPath: '', triedPaths: [] };
  const candidates = [
    { path: 'answer', value: data.answer },
    { path: 'text', value: data.text },
    { path: 'delta', value: data.delta },
    { path: 'data.answer', value: data.data && data.data.answer },
    { path: 'data.text', value: data.data && data.data.text },
    { path: 'data.outputs.answer', value: data.data && data.data.outputs && data.data.outputs.answer },
    { path: 'outputs.answer', value: data.outputs && data.outputs.answer },
  ];
  const match = candidates.find(function (candidate) { return typeof candidate.value === 'string'; });
  return {
    text: match && typeof match.value === 'string' ? match.value : '',
    matchedPath: (match && match.path) || '',
    triedPaths: candidates.map(function (candidate) { return candidate.path; }),
  };
}

function extractText(data) {
  return extractTextWithDiagnostics(data).text;
}

function isWorkflowFinishedEvent(eventName) {
  return String(eventName || '') === 'workflow_finished';
}

function mergeExtractedText(answer, text, difyEvent) {
  if (!text) {
    return { answer: answer, delta: '' };
  }

  if (isWorkflowFinishedEvent(difyEvent) && answer) {
    if (text.indexOf(answer) === 0) {
      return { answer: text, delta: '' };
    }
    if (answer.indexOf(text) === 0) {
      return { answer: answer, delta: '' };
    }
  }

  return { answer: answer + text, delta: text };
}

function streamMessage(query, options) {
  options = options || {};
  const app = getAppInstance();
  const token = (app && app.globalData && app.globalData.token) || wx.getStorageSync('token');
  const parser = new sse_1.SseParser();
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
  const header = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
    'X-Client-Type': ai_1.AI_CONFIG.CLIENT_TYPE,
  };
  if (token) header.Authorization = 'Bearer ' + token;

  const data = { query: query };
  if (options.userId) data.user_id = options.userId;
  if (options.conversationId) data.conversation_id = options.conversationId;

  const baseUrl = (app && app.globalData && app.globalData.baseUrl) || env_1.BASE_URL;
  const url = ai_1.AI_CONFIG.API_PATH.startsWith('http') ? ai_1.AI_CONFIG.API_PATH : baseUrl + ai_1.AI_CONFIG.API_PATH;
  debugLog(app, '[AI assistant][stream] request start', {
    requestId: requestId,
    url: url,
    payload: data,
    hasToken: !!token,
    clientType: ai_1.AI_CONFIG.CLIENT_TYPE,
    timeout: ai_1.AI_CONFIG.TIMEOUT,
  });
  const task = wx.request({
    url: url,
    method: 'POST',
    data: data,
    header: header,
    timeout: ai_1.AI_CONFIG.TIMEOUT,
    enableChunked: true,
    success: function (response) {
      if (reportedError) return;
      debugLog(app, '[AI assistant][stream] request finish', {
        requestId: requestId,
        statusCode: response.statusCode,
        elapsed: Date.now() - startedAt,
        chunkCount: chunkCount,
        eventCount: eventCount,
        lastDifyEvent: lastDifyEvent,
        lastWorkflowStatus: lastWorkflowStatus,
        lastWorkflowError: lastWorkflowError,
        answerLength: answer.length,
        hasAnswer: !!answer,
      });
      if (response.statusCode >= 200 && response.statusCode < 300) {
        if (options.onComplete) options.onComplete({ answer: answer }, response);
        return;
      }

      reportedError = true;
      const payload = response.data;
      debugWarn(app, '[AI assistant][stream] non-2xx response', {
        requestId: requestId,
        statusCode: response.statusCode,
        payload: payload,
      });
      if (options.onError) options.onError(new Error((payload && (payload.detail || payload.message)) || 'AI request failed (' + response.statusCode + ')'));
    },
    fail: function (error) {
      debugWarn(app, '[AI assistant][stream] request failed', {
        requestId: requestId,
        elapsed: Date.now() - startedAt,
        chunkCount: chunkCount,
        eventCount: eventCount,
        error: error,
      });
      if (!reportedError && options.onError) options.onError(error);
    },
  });
  task.__aiRequestId = requestId;

  task.onChunkReceived(function (chunk) {
    try {
      chunkCount += 1;
      const rawChunk = decodeChunk(chunk.data);
      const events = parser.push(rawChunk);
      debugLog(app, '[AI assistant][stream] raw chunk', {
        requestId: requestId,
        chunkIndex: chunkCount,
        rawLength: rawChunk.length,
        rawPreview: previewChunk(rawChunk, 1000),
        parsedEventCount: events.length,
      });
      events.forEach(function (event) {
        eventCount += 1;
        if (options.onEvent) options.onEvent(event);
        const eventSummary = summarizeDifyEvent(event);
        lastDifyEvent = String(eventSummary.difyEvent || '');
        lastWorkflowStatus = String(eventSummary.workflowStatus || lastWorkflowStatus || '');
        lastWorkflowError = String(eventSummary.error || lastWorkflowError || '');
        debugLog(app, '[AI assistant][stream] event summary', Object.assign({
          requestId: requestId,
          eventIndex: eventCount,
        }, eventSummary));
        const extraction = extractTextWithDiagnostics(event.data);
        debugLog(app, '[AI assistant][stream] text extraction', {
          requestId: requestId,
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
          if (options.onDelta) options.onDelta(merge.delta, event);
        }
      });
    } catch (error) {
      if (!reportedError) {
        reportedError = true;
        debugWarn(app, '[AI assistant][stream] chunk parse failed', {
          requestId: requestId,
          chunkCount: chunkCount,
          eventCount: eventCount,
          error: error,
        });
        if (options.onError) options.onError(error instanceof Error ? error : new Error(String(error)));
      }
    }
  });

  return task;
}

/**
 * 通过业务后端调用 AI 助手。
 * 小程序不接触 Dify 地址和 API Key。
 */
function sendMessageStream(query, handlers) {
  handlers = handlers || {};
  return streamMessage(query, {
    userId: handlers.userId,
    conversationId: handlers.conversationId,
    onDelta: function (text, event) {
      if (handlers.onChunk) handlers.onChunk(text, event);
    },
    onEvent: handlers.onEvent,
    onComplete: function (result, response) {
      if (handlers.onComplete) handlers.onComplete(result.answer, result, response);
    },
    onError: handlers.onError,
  });
}

function sendMessage(query, options) {
  options = options || {};
  return new Promise(function (resolve, reject) {
    sendMessageStream(query, {
      userId: options.userId,
      conversationId: options.conversationId,
      onComplete: function (answer) {
        resolve({ answer: answer });
      },
      onError: function (error) {
        reject(error);
      },
    });
  });
}
