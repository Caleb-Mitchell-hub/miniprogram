/**
 * 工具函数
 */

/**
 * 格式化日期
 */
export function formatDate(date: Date | string | number, format: string = 'YYYY-MM-DD'): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
}

/**
 * 格式化金额
 */
export function formatMoney(amount: number, decimals: number = 2): string {
  return `¥${Number(amount).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * 格式化数字（千分位）
 */
export function formatNumber(num: number): string {
  return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 防抖函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 300
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: any, ...args: Parameters<T>) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
}

/**
 * 节流函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 300
): (...args: Parameters<T>) => void {
  let lastTime: number = 0;
  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now();
    if (now - lastTime > wait) {
      lastTime = now;
      func.apply(this, args);
    }
  };
}

/**
 * 深拷贝
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item)) as unknown as T;
  }
  const clonedObj = {} as T;
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      clonedObj[key] = deepClone(obj[key]);
    }
  }
  return clonedObj;
}

/**
 * 生成唯一ID
 */
export function generateId(): string {
  return `${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 验证手机号
 */
export function isValidPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone);
}

/**
 * 验证邮箱
 */
export function isValidEmail(email: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}

/**
 * 状态显示映射
 */
export const StatusMap: Record<string, { label: string; badge: string }> = {
  DRAFT: { label: '草稿', badge: 'default' },
  CONFIRMED: { label: '已提交', badge: 'warning' },
  APPROVED: { label: '已审批', badge: 'success' },
  REJECTED: { label: '已拒绝', badge: 'error' },
  CANCELLED: { label: '已取消', badge: 'default' },
  ACTIVE: { label: '启用', badge: 'success' },
  INACTIVE: { label: '停用', badge: 'default' },
};

/**
 * 获取状态标签
 */
export function getStatusLabel(status: string): string {
  return StatusMap[status]?.label || status;
}

/**
 * 获取状态徽章类型
 */
export function getStatusBadge(status: string): string {
  return StatusMap[status]?.badge || 'default';
}
