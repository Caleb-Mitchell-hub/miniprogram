"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMessage = sendMessage;

const request_1 = require("../utils/request");
const ai_1 = require("../config/ai");

/**
 * 通过业务后端调用 AI 助手。
 * 小程序不接触 Dify 地址和 API Key。
 */
function sendMessage(query) {
  return (0, request_1.request)({
    url: ai_1.AI_CONFIG.API_PATH,
    method: 'POST',
    data: { query: query },
    timeout: ai_1.AI_CONFIG.TIMEOUT,
    showLoading: false,
  }).then(function (data) {
    if (typeof data === 'string') {
      return { answer: data };
    }
    return {
      answer: data && data.answer ? String(data.answer) : '',
    };
  });
}
