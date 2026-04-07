"use strict";
/**
 * HTTP 请求封装
 * 基于微信 wx.request Promise 化
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.request = request;
exports.get = get;
exports.post = post;
exports.put = put;
exports.del = del;
const app = getApp();
function request(options) {
    const { url, method = 'GET', data, header = {} } = options;
    const token = app?.globalData?.token;
    if (token) {
        header['Authorization'] = `Bearer ${token}`;
    }
    if (!header['Content-Type']) {
        header['Content-Type'] = 'application/json';
    }
    const baseUrl = app?.globalData?.baseUrl || 'http://172.177.3.47:8080';
    const fullUrl = url.startsWith('http') ? url : baseUrl + url;
    return new Promise((resolve, reject) => {
        wx.request({
            url: fullUrl,
            method,
            data,
            header,
            timeout: 10000, // 10秒超时
            success: (res) => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    const result = res.data;
                    if (result.code === 0 || result.code === 200) {
                        resolve(result.data);
                    }
                    else {
                        wx.showToast({
                            title: result.message || '请求失败',
                            icon: 'none',
                            duration: 2000,
                        });
                        reject(result);
                    }
                }
                else if (res.statusCode === 401) {
                    wx.removeStorageSync('token');
                    wx.removeStorageSync('userInfo');
                    wx.showToast({
                        title: '登录已过期，请重新登录',
                        icon: 'none',
                    });
                    setTimeout(() => {
                        wx.reLaunch({ url: '/pages/login/index' });
                    }, 1500);
                    reject(new Error('Unauthorized'));
                }
                else {
                    wx.showToast({
                        title: '网络请求失败',
                        icon: 'none',
                    });
                    reject(new Error(`Request failed with status ${res.statusCode}`));
                }
            },
            fail: (err) => {
                // 不弹toast，避免频繁打扰用户
                console.error('Request failed:', err);
                reject(err);
            },
        });
    });
}
function get(url, data) {
    return request({ url, method: 'GET', data });
}
function post(url, data) {
    return request({ url, method: 'POST', data });
}
function put(url, data) {
    return request({ url, method: 'PUT', data });
}
function del(url, data) {
    return request({ url, method: 'DELETE', data });
}
