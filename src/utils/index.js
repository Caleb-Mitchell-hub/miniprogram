"use strict";
/**
 * 工具函数
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.StatusMap = void 0;
exports.formatDate = formatDate;
exports.formatMoney = formatMoney;
exports.formatNumber = formatNumber;
exports.debounce = debounce;
exports.throttle = throttle;
exports.deepClone = deepClone;
exports.generateId = generateId;
exports.isValidPhone = isValidPhone;
exports.isValidEmail = isValidEmail;
exports.getStatusLabel = getStatusLabel;
exports.getStatusBadge = getStatusBadge;
/**
 * 格式化日期
 */
function formatDate(date, format = 'YYYY-MM-DD') {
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
function formatMoney(amount, decimals = 2) {
    return `¥${Number(amount).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}
/**
 * 格式化数字（千分位）
 */
function formatNumber(num) {
    return String(num).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
/**
 * 防抖函数
 */
function debounce(func, wait = 300) {
    let timer = null;
    return function (...args) {
        if (timer)
            clearTimeout(timer);
        timer = setTimeout(() => {
            func.apply(this, args);
        }, wait);
    };
}
/**
 * 节流函数
 */
function throttle(func, wait = 300) {
    let lastTime = 0;
    return function (...args) {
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
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object')
        return obj;
    if (Array.isArray(obj)) {
        return obj.map(item => deepClone(item));
    }
    const clonedObj = {};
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
function generateId() {
    return `${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
}
/**
 * 验证手机号
 */
function isValidPhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone);
}
/**
 * 验证邮箱
 */
function isValidEmail(email) {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}
/**
 * 状态显示映射
 */
exports.StatusMap = {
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
function getStatusLabel(status) {
    return exports.StatusMap[status]?.label || status;
}
/**
 * 获取状态徽章类型
 */
function getStatusBadge(status) {
    return exports.StatusMap[status]?.badge || 'default';
}
