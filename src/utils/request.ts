/**
 * HTTP 请求封装
 * 基于微信 wx.request Promise 化
 * 关键：在 wx.request 前用 cleanParams 过滤 undefined / 空字符串 / 空数组，
 *      避免 wx.request 序列化为字符串 "undefined" 导致后端 TypeMismatchException
 */

import { cleanParams } from './params';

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
  
  const baseUrl = app?.globalData?.baseUrl || 'http://10.126.68.69:8090';
  const fullUrl = url.startsWith('http') ? url : baseUrl + url;
  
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
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const result = res.data as RequestSuccess;
          if (result.code === 0 || result.code === 200) {
            resolve(result.data);
          } else {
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

export function get<T = any>(url: string, data?: any): Promise<T> {
  return request({ url, method: 'GET', data });
}

export function post<T = any>(url: string, data?: any): Promise<T> {
  return request({ url, method: 'POST', data });
}

export function put<T = any>(url: string, data?: any): Promise<T> {
  return request({ url, method: 'PUT', data });
}

export function del<T = any>(url: string, data?: any): Promise<T> {
  return request({ url, method: 'DELETE', data });
}
