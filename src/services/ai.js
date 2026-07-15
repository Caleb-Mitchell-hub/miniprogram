"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = sendMessage;
exports.sendMessageStream = sendMessageStream;
exports.streamMessage = streamMessage;
const ai_1 = require("../config/ai");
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

function extractText(data) {
  if (Array.isArray(data)) {
    return data.map(function (item) { return extractText(item); }).join('');
  }
  if (!data || typeof data !== 'object') return '';
  const candidates = [
    data.answer,
    data.text,
    data.delta,
    data.data && data.data.answer,
    data.data && data.data.text,
    data.data && data.data.outputs && data.data.outputs.answer,
    data.outputs && data.outputs.answer,
  ];
  const value = candidates.find(function (candidate) { return typeof candidate === 'string'; });
  return typeof value === 'string' ? value : '';
}

function streamMessage(query, options) {
  options = options || {};
  const app = getAppInstance();
  const token = (app && app.globalData && app.globalData.token) || wx.getStorageSync('token');
  const parser = new sse_1.SseParser();
  const decodeChunk = createChunkDecoder();
  let answer = '';
  let reportedError = false;
  const header = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
    'X-Client-Type': ai_1.AI_CONFIG.CLIENT_TYPE,
  };
  if (token) header.Authorization = 'Bearer ' + token;

  const data = { query: query };
  if (options.userId) data.user_id = options.userId;
  if (options.conversationId) data.conversation_id = options.conversationId;

  const baseUrl = (app && app.globalData && app.globalData.baseUrl) || 'http://10.126.68.69:8093';
  const url = ai_1.AI_CONFIG.API_PATH.startsWith('http') ? ai_1.AI_CONFIG.API_PATH : baseUrl + ai_1.AI_CONFIG.API_PATH;
  debugLog(app, '[AI助手][stream] request start', {
    url: url,
    data: data,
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
      debugLog(app, '[AI助手][stream] request success', {
        statusCode: response.statusCode,
        answerLength: answer.length,
        hasAnswer: !!answer,
      });
      if (response.statusCode >= 200 && response.statusCode < 300) {
        if (options.onComplete) options.onComplete({ answer: answer }, response);
        return;
      }

      reportedError = true;
      const payload = response.data;
      debugWarn(app, '[AI助手][stream] non-2xx response', {
        statusCode: response.statusCode,
        payload: payload,
      });
      if (options.onError) options.onError(new Error((payload && (payload.detail || payload.message)) || 'AI request failed (' + response.statusCode + ')'));
    },
    fail: function (error) {
      debugWarn(app, '[AI助手][stream] request failed', error);
      if (!reportedError && options.onError) options.onError(error);
    },
  });

  task.onChunkReceived(function (chunk) {
    try {
      const rawChunk = decodeChunk(chunk.data);
      debugLog(app, '[AI助手][stream] raw chunk', previewChunk(rawChunk));
      parser.push(rawChunk).forEach(function (event) {
        if (options.onEvent) options.onEvent(event);
        debugLog(app, '[AI助手][stream] parsed event', {
          event: event.event,
          data: event.data,
        });
        const text = extractText(event.data);
        debugLog(app, '[AI助手][stream] extracted text', {
          event: event.event,
          text: text,
          hasText: !!text,
        });
        if (text) {
          answer += text;
          if (options.onDelta) options.onDelta(text, event);
        }
      });
    } catch (error) {
      if (!reportedError) {
        reportedError = true;
        debugWarn(app, '[AI助手][stream] chunk parse failed', error);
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
