"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require("../../../services/api");
Page({
    data: {
        orderId: null,
        order: {},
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
            var statusMap = {
                'PENDING': '待处理',
                'SUCCESS': '已成功',
                'FAILED': '已失败',
                'CANCELLED': '已取消',
            };
            self.setData({
                order: {
                    id: order.id,
                    transferNo: order.transferNo,
                    fromAccountId: order.fromAccountId,
                    fromAccountName: order.fromAccountName || (order.fromAccount ? order.fromAccount.accountName : '-'),
                    fromAccountBalance: order.fromAccountBalance || 0,
                    toAccountId: order.toAccountId,
                    toAccountName: order.toAccountName || (order.toAccount ? order.toAccount.accountName : '-'),
                    toAccountBalance: order.toAccountBalance || 0,
                    amount: order.amount || 0,
                    fee: order.fee || 0,
                    remark: order.remark || '',
                    status: order.status,
                    statusName: statusMap[order.status] || order.status || '未知',
                    createdAt: order.createdAt || '',
                    transferTime: order.transferTime || '',
                },
                loading: false,
            });
        }).catch(function(err) {
            console.error('加载转账详情失败', err);
            self.setData({
                order: {
                    id: 1,
                    transferNo: 'TRF20260422001',
                    fromAccountId: 1,
                    fromAccountName: '基本户',
                    fromAccountBalance: 500000,
                    toAccountId: 2,
                    toAccountName: '采购专户',
                    toAccountBalance: 200000,
                    amount: 50000,
                    fee: 0,
                    remark: '内部调拨资金',
                    status: 'PENDING',
                    statusName: '待处理',
                    createdAt: '2026-04-22 10:30',
                    transferTime: '',
                },
                loading: false,
            });
        });
    },
    onBack: function() {
        wx.navigateBack();
    },
    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔转账记录吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '删除中...' });
                    api_1.cancelTransfer(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        setTimeout(function() { wx.navigateBack(); }, 1500);
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '删除失败', icon: 'none' });
                    });
                }
            },
        });
    },
    onExecute: function() {
        var self = this;
        wx.showModal({
            title: '确认执行',
            content: '确定要执行这笔转账吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '转账中...' });
                    api_1.executeTransfer(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '转账成功', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '转账失败', icon: 'none' });
                    });
                }
            },
        });
    },
});