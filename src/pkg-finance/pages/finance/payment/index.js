"use strict";
var api = require('../../../../services/api');

// 付款单状态映射（DRAFT/PENDING/APPROVED/PAID/CANCELLED）
var STATUS_MAP = {
    DRAFT: '草稿',
    PENDING: '待审批',
    APPROVED: '已审批',
    PAID: '已付款',
    CANCELLED: '已取消'
};

Page({
    data: {
        keyword: '',
        filterStatus: 'all',
        stats: {
            totalAmount: '0',
            paidAmount: '0',
            pendingAmount: '0'
        },
        list: []
    },

    onLoad: function() {
        this.loadData();
    },

    onShow: function() {
        this.loadData();
    },

    loadData: function() {
        var self = this;
        api.getPaymentOrderList().then(function(list) {
            // 后端返回 List<PaymentOrder>（非分页）
            var records = Array.isArray(list) ? list : [];
            // 字段映射：PaymentOrder → 前端展示
            var items = records.map(function(it) {
                return {
                    id: it.id,
                    billNo: it.paymentNo,
                    supplierName: it.supplierName,
                    relatedBillNo: it.relatedAccountPayableNo,
                    totalAmount: it.amount,
                    paidAmount: it.writeOffAmount || 0,
                    accountName: it.accountName,
                    paymentMethod: it.paymentMethod,
                    paymentDate: it.paymentDate,
                    createDate: it.createdAt,
                    status: it.status,
                    statusText: STATUS_MAP[it.status] || it.status
                };
            });
            var totalAmount = 0;
            var paidAmount = 0;
            items.forEach(function(item) {
                totalAmount += Number(item.totalAmount) || 0;
                paidAmount += Number(item.paidAmount) || 0;
            });
            self.setData({
                list: items,
                stats: {
                    totalAmount: totalAmount > 0 ? totalAmount.toLocaleString() : '0',
                    paidAmount: paidAmount > 0 ? paidAmount.toLocaleString() : '0',
                    pendingAmount: (totalAmount - paidAmount).toLocaleString()
                }
            });
        }).catch(function(err) {
            console.error('加载付款单列表失败', err);
        });
    },

    onSearch: function(e) {
        this.setData({ keyword: e.detail.value });
    },

    onStatusFilter: function(e) {
        this.setData({ filterStatus: e.currentTarget.dataset.status });
    },

    onItemTap: function(e) {
        wx.navigateTo({
            url: '/pkg-finance/pages/finance/payment/detail?id=' + e.currentTarget.dataset.id
        });
    },

    onAdd: function() {
        wx.navigateTo({
            url: '/pkg-finance/pages/finance/payment/detail?action=create'
        });
    },

    // 下拉刷新
    onPullDownRefresh: function() {
        this.loadData();
        wx.stopPullDownRefresh();
    }
});
