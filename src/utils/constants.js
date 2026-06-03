"use strict";
/**
 * 订单状态常量
 * 统一整个小程序的订单状态定义
 */
module.exports = {
    // ============ 订单状态 ============
    ORDER_STATUS: {
        DRAFT: 'DRAFT',           // 草稿（未提交）
        SUBMITTED: 'SUBMITTED',   // 已提交（待审批）- 旧命名
        CONFIRMED: 'CONFIRMED',   // 已提交（待审批）- 后端实际使用
        APPROVED: 'APPROVED',     // 已审批通过
        REJECTED: 'REJECTED',     // 已拒绝
        CANCELLED: 'CANCELLED',   // 已取消
    },

    // ============ 订单状态显示文本 ============
    ORDER_STATUS_TEXT: {
        DRAFT: '草稿',
        SUBMITTED: '已提交',
        CONFIRMED: '待审批',
        APPROVED: '已审核',
        REJECTED: '已驳回',
        CANCELLED: '已取消',
    },

    // ============ 审批操作类型 ============
    BIZ_TYPE: {
        PURCHASE: 'PURCHASE',     // 采购
        SALES: 'SALES',           // 销售
        SALES_RETURN: 'SALES_RETURN', // 销售退货
    },

    // ============ 审批动作 ============
    APPROVAL_ACTION: {
        APPROVE: 'APPROVE',      // 通过
        REJECT: 'REJECT',         // 拒绝
    },

    // ============ 财务单据状态 ============
    PAYABLE_STATUS: {
        PENDING: 'PENDING',       // 待付款
        PARTIAL: 'PARTIAL',       // 部分付款
        PAID: 'PAID',             // 已付款
    },

    RECEIVABLE_STATUS: {
        PENDING: 'PENDING',       // 待收款
        PARTIAL: 'PARTIAL',       // 部分收款
        RECEIVED: 'RECEIVED',     // 已收款
    },

    // ============ 状态流转规则 ============
    /**
     * 订单状态流转
     * DRAFT → SUBMITTED/CONFIRMED → APPROVED/REJECTED
     */
    ORDER_STATUS_FLOW: {
        DRAFT: ['SUBMITTED', 'CONFIRMED', 'CANCELLED'],
        SUBMITTED: ['APPROVED', 'REJECTED', 'CANCELLED'],
        CONFIRMED: ['APPROVED', 'REJECTED', 'CANCELLED'],
        APPROVED: [],   // 终态，不可变更
        REJECTED: [],   // 终态，可修改后重新提交
        CANCELLED: [],  // 终态
    },

    // ============ 可操作判断 ============
    /**
     * 根据订单状态判断是否可编辑
     * 只有 DRAFT（草稿）状态才能编辑
     */
    canEdit: function(status) {
        return status === 'DRAFT';
    },

    /**
     * 根据订单状态判断是否可提交
     * 只有 DRAFT（草稿）状态才能提交
     */
    canSubmit: function(status) {
        return status === 'DRAFT';
    },

    /**
     * 根据订单状态判断是否可审批
     * SUBMITTED/CONFIRMED（已提交）状态才能审批
     */
    canApprove: function(status) {
        return status === 'SUBMITTED' || status === 'CONFIRMED';
    },

    /**
     * 根据订单状态判断是否可取消
     * DRAFT 和 SUBMITTED/CONFIRMED 状态可取消
     */
    canCancel: function(status) {
        return ['DRAFT', 'SUBMITTED', 'CONFIRMED'].includes(status);
    },

    /**
     * 判断是否为终态
     * APPROVED、CANCELLED 不可变更
     */
    isFinalStatus: function(status) {
        return ['APPROVED', 'CANCELLED'].includes(status);
    },
};
