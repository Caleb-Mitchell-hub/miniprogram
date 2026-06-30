/**
 * 请求参数清理工具
 * 解决微信 wx.request 将 undefined 序列化为字符串 "undefined" 的问题
 *
 * 背景：
 *  - wx.request 的 data 在 GET 请求时会拼到 query string
 *  - 当字段值为 undefined 时，微信会序列化为 "status=undefined"
 *  - 后端 Spring 收到字符串 "undefined" 无法转为 Integer，抛出 TypeMismatchException
 *
 * 规则：
 *  - undefined / null：移除
 *  - 空字符串 / 空白字符串：移除
 *  - 空数组：移除
 *  - 数字 0 / 字符串 "0"：保留（业务上有意义）
 *  - false：保留（业务上有意义）
 */

export function cleanParams<T = any>(params?: T): T {
  if (!params || typeof params !== 'object' || Array.isArray(params)) {
    return params as T;
  }

  const result: any = {};
  for (const key in params as any) {
    if (!Object.prototype.hasOwnProperty.call(params, key)) continue;
    const value = (params as any)[key];

    if (value === undefined || value === null) continue;
    if (typeof value === 'string' && value.trim() === '') continue;
    if (Array.isArray(value) && value.length === 0) continue;

    result[key] = value;
  }
  return result;
}
