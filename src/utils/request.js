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

// 获取 app 实例（延迟获取，避免模块加载时 app 未初始化）
function getAppInstance() {
  try {
    return typeof getApp === 'function' ? getApp({ allowDefault: true }) : null;
  } catch (e) {
    return null;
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
 */
function handleError(res) {
    var message = res.message || res.msg || '请求失败';
    var code = res.code;
    var statusCode = res.statusCode;

    // 根据错误码显示对应提示
    if (ERROR_MESSAGES[code]) {
        message = ERROR_MESSAGES[code];
    } else if (ERROR_MESSAGES[statusCode]) {
        message = ERROR_MESSAGES[statusCode];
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

    var baseUrl = globalData.baseUrl || 'http://10.126.68.69:8090';
    var fullUrl = url.startsWith('http') ? url : baseUrl + url;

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
    return request(Object.assign({ url: url, method: 'GET' }, options || {}));
}

/**
 * POST请求
 */
function post(url, data, options) {
    if (typeof data === 'object' && !options) {
        options = { data: data };
    }
    return request(Object.assign({ url: url, method: 'POST' }, options || {}));
}

/**
 * PUT请求
 */
function put(url, data, options) {
    if (typeof data === 'object' && !options) {
        options = { data: data };
    }
    return request(Object.assign({ url: url, method: 'PUT' }, options || {}));
}

/**
 * DELETE请求
 */
function del(url, data, options) {
    if (typeof data === 'object' && !options) {
        options = { data: data };
    }
    return request(Object.assign({ url: url, method: 'DELETE' }, options || {}));
}