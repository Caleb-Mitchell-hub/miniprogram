"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../../services/api');

const STATUS_MAP = {
    PENDING:   { text: '待处理', tag: 'PENDING' },
    COMPLETED: { text: '已完结', tag: 'COMPLETED' },
    CANCELLED: { text: '已取消', tag: 'CANCELLED' },
    FAILED:    { text: '已失败', tag: 'FAILED' },
};

Page({
    data: {
        orderId: null,
        order: {},
        timeline: [],
        loading: true,
    },

    onLoad: function(options) {
        var id = options.id;
        if (id) {
            this.setData({ orderId: Number(id) });
            this.loadOrderDetail();
        } else {
            wx.navigateBack();
        }
    },

    loadOrderDetail: function() {
        var self = this;
        var orderId = this.data.orderId;
        if (!orderId) return;
        this.setData({ loading: true });
        api_1.getTransferDetail(orderId).then(function(order) {
            var statusInfo = STATUS_MAP[order.status] || { text: order.status || '未知', tag: order.status || '' };
            var app = getApp();
            var currentUserName = (app && app.globalData && app.globalData.userInfo && app.globalData.userInfo.realName) || '';
            // 操作人姓名：createdBy 命中当前用户时直接取，否则显示 ID 占位
            var resolveName = function(id) {
                if (id == null) return '';
                if (currentUserName && app.globalData.userInfo && Number(app.globalData.userInfo.id) === Number(id)) {
                    return currentUserName;
                }
                return '操作人ID:' + id;
            };

            var amount = Number(order.amount || 0);
            var fee = Number(order.fee || 0);
            self.setData({
                order: {
                    id: order.id,
                    transferNo: order.transferNo || '',
                    fromAccountId: order.fromAccountId,
                    fromAccountName: order.fromAccountName || '-',
                    fromAccountNo: order.fromAccountNo || '',
                    fromBankName: order.fromBankName || '',
                    toAccountId: order.toAccountId,
                    toAccountName: order.toAccountName || '-',
                    toAccountNo: order.toAccountNo || '',
                    toBankName: order.toBankName || '',
                    amount: amount,
                    amountStr: amount > 0 ? amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00',
                    fee: fee,
                    feeStr: fee > 0 ? fee.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00',
                    remark: order.remark || '',
                    status: order.status,
                    statusName: statusInfo.text,
                    creatorName: resolveName(order.createdBy),
                    createdBy: order.createdBy,
                    createdAt: order.createdAt || '',
                    transferTime: order.transferTime || '',
                    completedAt: order.completedAt || '',
                    cancelledAt: order.cancelledAt || '',
                },
                timeline: self.buildTimeline(order, resolveName),
                loading: false,
            });
        }).catch(function(err) {
            console.error('加载转账详情失败', err);
            self.setData({ loading: false, order: {}, timeline: [] });
            wx.showToast({ title: (err && err.message) || '加载失败', icon: 'none' });
        });
    },

    // 构建操作时间线（按状态机顺序：创建 → 完结/取消）
    buildTimeline: function(order, resolveName) {
        var list = [];
        if (order.createdAt) {
            list.push({
                key: 'created',
                status: 'PENDING',
                title: '发起转账',
                time: order.createdAt,
                operator: resolveName(order.createdBy),
            });
        }
        if (order.completedAt) {
            list.push({
                key: 'completed',
                status: 'COMPLETED',
                title: '转账完成',
                time: order.completedAt,
                operator: resolveName(order.completedBy),
            });
        }
        if (order.cancelledAt) {
            list.push({
                key: 'cancelled',
                status: 'CANCELLED',
                title: '转账取消',
                time: order.cancelledAt,
                operator: resolveName(order.cancelledBy),
            });
        }
        // 当前状态节点（如果单据还停留在 PENDING）
        if (!order.completedAt && !order.cancelledAt && order.status === 'PENDING') {
            list.push({
                key: 'waiting',
                status: 'PENDING',
                title: '等待完结',
                time: '',
                operator: '',
            });
        }
        return list;
    },

    // 完结
    onComplete: function() {
        var self = this;
        if (this.data.submitting) return;
        wx.showModal({
            title: '确认完结',
            content: '完结后将真实扣减转出账户余额，确认继续？',
            success: function(res) {
                if (!res.confirm) return;
                self.setData({ submitting: true });
                wx.showLoading({ title: '处理中...' });
                api_1.completeTransfer(self.data.orderId).then(function() {
                    wx.hideLoading();
                    wx.showToast({ title: '已完结', icon: 'success' });
                    self.setData({ submitting: false });
                    self.loadOrderDetail();
                }).catch(function(err) {
                    wx.hideLoading();
                    self.setData({ submitting: false });
                    wx.showToast({ title: (err && err.message) || '完结失败', icon: 'none' });
                });
            },
        });
    },

    // 取消
    onCancel: function() {
        var self = this;
        if (this.data.submitting) return;
        var status = this.data.order.status;
        var isRollback = status === 'COMPLETED';
        wx.showModal({
            title: isRollback ? '确认冲销' : '确认取消',
            content: isRollback
                ? '已完结的转账将回滚余额，确认继续？'
                : '取消后该转账单将作废，确认继续？',
            success: function(res) {
                if (!res.confirm) return;
                self.setData({ submitting: true });
                wx.showLoading({ title: '处理中...' });
                api_1.cancelTransfer(self.data.orderId).then(function() {
                    wx.hideLoading();
                    wx.showToast({ title: '已取消', icon: 'success' });
                    self.setData({ submitting: false });
                    self.loadOrderDetail();
                }).catch(function(err) {
                    wx.hideLoading();
                    self.setData({ submitting: false });
                    wx.showToast({ title: (err && err.message) || '取消失败', icon: 'none' });
                });
            },
        });
    },
});
