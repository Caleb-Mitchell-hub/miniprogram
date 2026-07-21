/**
 * HTTP 请求封装
 * 基于微信 wx.request Promise 化
 * 关键：在 wx.request 前用 cleanParams 过滤 undefined / 空字符串 / 空数组，
 *      避免 wx.request 序列化为字符串 "undefined" 导致后端 TypeMismatchException
 *
 * 端口/地址配置统一来自 src/config/env，App 未挂载时也能兜底。
 */

import { cleanParams } from './params';
import { BASE_URL } from '../config/env';

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: Record<string, string>;
  timeout?: number;
  showLoading?: boolean;
}

interface RequestSuccess {
  code: number;
  data: any;
  message?: string;
}

function getAppInstance(): IAppOption | null {
  try {
    return typeof getApp === 'function'
      ? getApp<IAppOption>({ allowDefault: true } as any)
      : null;
  } catch (e) {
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

export function request<T = any>(options: RequestOptions): Promise<T> {
  const { url, method = 'GET', data, header = {}, timeout = 10000 } = options;

  const app = getAppInstance();
  const token = app?.globalData?.token || wx.getStorageSync('token');
  if (token) {
    header['Authorization'] = `Bearer ${token}`;
  }
  
  if (!header['Content-Type']) {
    header['Content-Type'] = 'application/json';
  }
  
  const baseUrl = app?.globalData?.baseUrl || BASE_URL;
  const fullUrl = url.startsWith('http') ? url : baseUrl + url;
  const startTime = Date.now();

  debugLog(app, '[request] start', {
    method,
    url: fullUrl,
    timeout,
    hasToken: !!token,
  });
  
  return new Promise((resolve, reject) => {
    // 关键：清理 undefined / 空字符串 / 空数组
    // 例：status=undefined 会让 Spring 报 TypeMismatchException
    const safeData = cleanParams(data);

    wx.request({
      url: fullUrl,
      method,
      data: safeData,
      header,
      timeout,
      success: (res) => {
        debugLog(app, '[request] success', {
          method,
          url: fullUrl,
          statusCode: res.statusCode,
          elapsed: Date.now() - startTime,
        });
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const result = res.data as RequestSuccess;
          if (result.code === 0 || result.code === 200) {
            resolve(result.data);
          } else {
            // 业务错误：优先使用后端真实消息（如 "订单不存在"、"库存不足"）
            wx.showToast({
              title: result.message || '请求失败',
              icon: 'none',
              duration: 2000,
            });
            reject(result);
          }
        } else if (res.statusCode === 401) {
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
        } else {
          // 优先展示后端返回的具体错误，否则用 HTTP 状态码通用提示
          const serverMsg = (res.data && (res.data.message || res.data.msg)) || '';
          const fallback = res.statusCode === 400 ? '请求参数错误'
            : res.statusCode === 403 ? '没有权限访问该功能'
            : res.statusCode === 404 ? '请求资源不存在'
            : res.statusCode >= 500 ? '服务器内部错误'
            : '网络请求失败';
          wx.showToast({
            title: serverMsg || fallback,
            icon: 'none',
            duration: 2000,
          });
          reject(new Error(serverMsg || fallback));
        }
      },
      fail: (err) => {
        // 不弹toast，避免频繁打扰用户
        debugWarn(app, '[request] fail', {
          method,
          url: fullUrl,
          timeout,
          elapsed: Date.now() - startTime,
          error: err,
        });
        console.error('Request failed:', err);
        reject(err);
      },
    });
  });
}

export function get<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>): Promise<T> {
  return request({ url, method: 'GET', data, ...(options || {}) });
}

export function post<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>): Promise<T> {
  return request({ url, method: 'POST', data, ...(options || {}) });
}

export function put<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>): Promise<T> {
  return request({ url, method: 'PUT', data, ...(options || {}) });
}

export function del<T = any>(url: string, data?: any, options?: Omit<RequestOptions, 'url' | 'method' | 'data'>): Promise<T> {
  return request({ url, method: 'DELETE', data, ...(options || {}) });
}
