"use strict";
/**
 * HTTP 请求封装
 * 基于微信 wx.request Promise 化
 * 统一错误处理，减少重复代码
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.request = request;
exports.get = get;
exports.post = post;
exports.put = put;
exports.del = del;
var params_1 = require("./params");
var env_1 = require("../config/env");

// 获取 app 实例（延迟获取，避免模块加载时 app 未初始化）
function getAppInstance() {
  try {
    return typeof getApp === 'function' ? getApp({ allowDefault: true }) : null;
  } catch (e) {
    return null;
  }
}

function debugLog(appInstance) {
    var args = Array.prototype.slice.call(arguments, 1);
    var globalData = appInstance && appInstance.globalData;
    var logger = globalData && globalData.log;
    if (typeof logger === 'function') {
        logger.apply(globalData, args);
        return;
    }
    if (globalData && globalData.DEBUG) {
        console.log.apply(console, args);
    }
}

function debugWarn(appInstance) {
    var args = Array.prototype.slice.call(arguments, 1);
    var globalData = appInstance && appInstance.globalData;
    if (globalData && globalData.DEBUG) {
        console.warn.apply(console, args);
    }
}

// 错误码对应的提示信息
var ERROR_MESSAGES = {
    400: '请求参数错误',
    401: '登录已过期，请重新登录',
    403: '没有权限访问该功能',
    404: '请求资源不存在',
    500: '服务器内部错误',
    502: '网关错误',
    503: '服务暂不可用',
    504: '网关超时',
};

/**
 * 显示错误提示
 */
function showError(message, duration) {
    wx.showToast({
        title: message || '请求失败',
        icon: 'none',
        duration: duration || 2000,
        mask: true,
    });
}

/**
 * 处理错误响应
 * 优先级：后端真实 message > HTTP 状态码通用提示
 */
function handleError(res) {
    // 1) 优先使用后端返回的真实业务消息（如 "订单不存在"、"库存不足"）
    var message = res.message || res.msg;
    var code = res.code;
    var statusCode = res.statusCode;

    // 2) 后端没给消息时，再用 HTTP 状态码的通用提示兜底
    if (!message) {
        if (ERROR_MESSAGES[code]) {
            message = ERROR_MESSAGES[code];
        } else if (ERROR_MESSAGES[statusCode]) {
            message = ERROR_MESSAGES[statusCode];
        } else {
            message = '请求失败';
        }
    }

    showError(message);
    return message;
}

/**
 * 核心请求方法
 */
function request(options) {
    var url = options.url;
    var method = options.method || 'GET';
    var data = options.data;
    var header = options.header || {};
    var showLoading = options.showLoading !== false; // 默认显示loading
    var loadingText = options.loadingText || '加载中';
    var timeout = options.timeout || 10000;

    var appInstance = getAppInstance();
    var globalData = appInstance && appInstance.globalData ? appInstance.globalData : {};
    var token = globalData.token || wx.getStorageSync('token');
    if (token) {
        header['Authorization'] = 'Bearer ' + token;
    }
    if (!header['Content-Type']) {
        header['Content-Type'] = 'application/json';
    }

    var baseUrl = globalData.baseUrl || env_1.BASE_URL;
    var fullUrl = url.startsWith('http') ? url : baseUrl + url;
    var startTime = Date.now();

    debugLog(appInstance, '[request] start', {
        method: method,
        url: fullUrl,
        timeout: timeout,
        hasToken: !!token,
    });

    // 显示loading
    if (showLoading) {
        wx.showLoading({
            title: loadingText,
            mask: true,
        });
    }

    return new Promise(function(resolve, reject) {
        // 关键：清理 undefined / 空字符串 / 空数组，避免 wx.request 序列化为字符串
        // 例：status=undefined 会导致后端 TypeMismatchException
        var safeData = (0, params_1.cleanParams)(data);

        wx.request({
            url: fullUrl,
            method: method,
            data: safeData,
            header: header,
            timeout: timeout,
            success: function(res) {
                // 隐藏loading
                if (showLoading) {
                    wx.hideLoading();
                }

                debugLog(appInstance, '[request] success', {
                    method: method,
                    url: fullUrl,
                    statusCode: res.statusCode,
                    elapsed: Date.now() - startTime,
                });

                var statusCode = res.statusCode;

                if (statusCode >= 200 && statusCode < 300) {
                    var result = res.data;
                    if (result.code === 0 || result.code === 200) {
                        resolve(result.data);
                    } else {
                        // 业务错误
                        handleError(result);
                        reject(result);
                    }
                } else if (statusCode === 401) {
                    // Token过期，清除登录状态
                    wx.removeStorageSync('token');
                    wx.removeStorageSync('userInfo');
                    wx.removeStorageSync('tenantId');
                    var currentApp = getAppInstance();
                    if (currentApp && currentApp.globalData) {
                        currentApp.globalData.token = '';
                        currentApp.globalData.userInfo = null;
                        currentApp.globalData.tenantId = null;
                    }

                    showError('登录已过期，请重新登录', 2000);
                    setTimeout(function() {
                        wx.reLaunch({ url: '/pages/login/index' });
                    }, 2000);
                    reject(new Error('Unauthorized'));
                } else if (statusCode === 403) {
                    showError('没有权限访问该功能', 2000);
                    reject(new Error('Forbidden'));
                } else {
                    // 其他HTTP错误
                    var errMsg = ERROR_MESSAGES[statusCode] || '网络请求失败';
                    showError(errMsg);
                    reject(new Error(errMsg));
                }
            },
            fail: function(err) {
                // 隐藏loading
                if (showLoading) {
                    wx.hideLoading();
                }

                debugWarn(appInstance, '[request] fail', {
                    method: method,
                    url: fullUrl,
                    timeout: timeout,
                    elapsed: Date.now() - startTime,
                    error: err,
                });
                console.error('Request failed:', err);
                showError('网络请求失败，请检查网络连接');
                reject(err);
            },
        });
    });
}

/**
 * GET请求
 */
function get(url, data, options) {
    if (typeof data === 'object' && !options) {
        options = { data: data };
    }
    return request(Object.assign({ url: url, method: 'GET', data: data }, options || {}));
}

/**
 * POST请求
 */
function post(url, data, options) {
    if (typeof data === 'object' && !options) {
        options = { data: data };
    }
    return request(Object.assign({ url: url, method: 'POST', data: data }, options || {}));
}

/**
 * PUT请求
 */
function put(url, data, options) {
    if (typeof data === 'object' && !options) {
        options = { data: data };
    }
    return request(Object.assign({ url: url, method: 'PUT', data: data }, options || {}));
}

/**
 * DELETE请求
 */
function del(url, data, options) {
    if (typeof data === 'object' && !options) {
        options = { data: data };
    }
    return request(Object.assign({ url: url, method: 'DELETE', data: data }, options || {}));
}
