"use strict";
/**
 * 公共状态映射表
 * 统一管理所有业务模块的状态定义
 */

/**
 * 通用订单状态
 */
var ORDER_STATUS = {
    DRAFT: { label: '草稿', color: '#999999', badge: 'default' },
    CONFIRMED: { label: '已提交', color: '#F59E0B', badge: 'warning' },
    APPROVED: { label: '已审批', color: '#10B981', badge: 'success' },
    REJECTED: { label: '已拒绝', color: '#EF4444', badge: 'error' },
    CANCELLED: { label: '已取消', color: '#666666', badge: 'default' },
};

/**
 * 库存状态
 */
var INVENTORY_STATUS = {
    NORMAL: { label: '正常', color: '#10B981', badge: 'success' },
    LOW_STOCK: { label: '预警', color: '#F59E0B', badge: 'warning' },
    OUT_OF_STOCK: { label: '缺货', color: '#EF4444', badge: 'error' },
};

/**
 * 库存告警状态
 */
var STOCK_ALERT_STATUS = {
    NORMAL: { label: '正常', color: '#10B981' },
    WARNING: { label: '预警', color: '#F59E0B' },
    CRITICAL: { label: '告警', color: '#EF4444' },
};

/**
 * 审批状态
 */
var APPROVAL_STATUS = {
    PENDING: { label: '待审批', color: '#F59E0B', badge: 'warning' },
    APPROVED: { label: '已通过', color: '#10B981', badge: 'success' },
    REJECTED: { label: '已驳回', color: '#EF4444', badge: 'error' },
};

/**
 * 账户状态
 */
var ACCOUNT_STATUS = {
    ACTIVE: { label: '启用', color: '#10B981', badge: 'success' },
    INACTIVE: { label: '停用', color: '#EF4444', badge: 'error' },
    FROZEN: { label: '冻结', color: '#F59E0B', badge: 'warning' },
};

/**
 * 用户状态
 */
var USER_STATUS = {
    ACTIVE: { label: '正常', color: '#10B981', badge: 'success' },
    DISABLED: { label: '禁用', color: '#EF4444', badge: 'error' },
};

/**
 * 获取订单状态标签
 */
function getOrderStatusLabel(status) {
    return ORDER_STATUS[status]?.label || status;
}

/**
 * 获取订单状态颜色
 */
function getOrderStatusColor(status) {
    return ORDER_STATUS[status]?.color || '#999999';
}

/**
 * 获取库存状态标签
 */
function getInventoryStatusLabel(status) {
    return INVENTORY_STATUS[status]?.label || status;
}

/**
 * 获取库存状态颜色
 */
function getInventoryStatusColor(status) {
    return INVENTORY_STATUS[status]?.color || '#999999';
}

/**
 * 获取审批状态标签
 */
function getApprovalStatusLabel(status) {
    return APPROVAL_STATUS[status]?.label || status;
}

/**
 * 获取审批状态颜色
 */
function getApprovalStatusColor(status) {
    return APPROVAL_STATUS[status]?.color || '#999999';
}

module.exports = {
    ORDER_STATUS,
    INVENTORY_STATUS,
    STOCK_ALERT_STATUS,
    APPROVAL_STATUS,
    ACCOUNT_STATUS,
    USER_STATUS,
    getOrderStatusLabel,
    getOrderStatusColor,
    getInventoryStatusLabel,
    getInventoryStatusColor,
    getApprovalStatusLabel,
    getApprovalStatusColor,
};