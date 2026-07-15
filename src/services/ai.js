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
  const task = wx.request({
    url: url,
    method: 'POST',
    data: data,
    header: header,
    timeout: ai_1.AI_CONFIG.TIMEOUT,
    enableChunked: true,
    success: function (response) {
      if (reportedError) return;
      if (response.statusCode >= 200 && response.statusCode < 300) {
        if (options.onComplete) options.onComplete({ answer: answer }, response);
        return;
      }

      reportedError = true;
      const payload = response.data;
      if (options.onError) options.onError(new Error((payload && (payload.detail || payload.message)) || 'AI request failed (' + response.statusCode + ')'));
    },
    fail: function (error) {
      if (!reportedError && options.onError) options.onError(error);
    },
  });

  task.onChunkReceived(function (chunk) {
    try {
      parser.push(decodeChunk(chunk.data)).forEach(function (event) {
        if (options.onEvent) options.onEvent(event);
        const text = extractText(event.data);
        if (text) {
          answer += text;
          if (options.onDelta) options.onDelta(text, event);
        }
      });
    } catch (error) {
      if (!reportedError) {
        reportedError = true;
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
