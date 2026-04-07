/**
 * HTTP 请求封装
 * 基于微信 wx.request Promise 化
 */

interface RequestOptions {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: any;
  header?: Record<string, string>;
}

interface RequestSuccess {
  code: number;
  data: any;
  message?: string;
}

const app = getApp<IAppOption>();

export function request<T = any>(options: RequestOptions): Promise<T> {
  const { url, method = 'GET', data, header = {} } = options;
  
  const token = app?.globalData?.token;
  if (token) {
    header['Authorization'] = `Bearer ${token}`;
  }
  
  if (!header['Content-Type']) {
    header['Content-Type'] = 'application/json';
  }
  
  const baseUrl = app?.globalData?.baseUrl || 'https://wms.console.com/api';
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
