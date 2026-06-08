"use strict";
var api = require('../../../../services/api');

// 收款单状态映射（DRAFT/PENDING/APPROVED/RECEIVED/CANCELLED）
var STATUS_MAP = {
    DRAFT: '草稿',
    PENDING: '待审批',
    APPROVED: '已审批',
    RECEIVED: '已收款',
    CANCELLED: '已取消'
};

Page({
    data: {
        keyword: '',
        filterStatus: 'all',
        stats: {
            totalAmount: '0',
            receivedAmount: '0',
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
        api.getReceiptOrderList().then(function(list) {
            // 后端返回 List<ReceiptOrder>（非分页）
            var records = Array.isArray(list) ? list : [];
            // 字段映射：ReceiptOrder → 前端展示
            var items = records.map(function(it) {
                return {
                    id: it.id,
                    billNo: it.receiptNo,
                    customerName: it.customerName,
                    relatedBillNo: it.relatedAccountReceivableNo,
                    totalAmount: it.amount,
                    receivedAmount: it.writeOffAmount || 0,
                    accountName: it.accountName,
                    receiptMethod: it.receiptMethod,
                    receiptDate: it.receiptDate,
                    createDate: it.createdAt,
                    status: it.status,
                    statusText: STATUS_MAP[it.status] || it.status
                };
            });
            var totalAmount = 0;
            var receivedAmount = 0;
            items.forEach(function(item) {
                totalAmount += Number(item.totalAmount) || 0;
                receivedAmount += Number(item.receivedAmount) || 0;
            });
            self.setData({
                list: items,
                stats: {
                    totalAmount: totalAmount > 0 ? totalAmount.toLocaleString() : '0',
                    receivedAmount: receivedAmount > 0 ? receivedAmount.toLocaleString() : '0',
                    pendingAmount: (totalAmount - receivedAmount).toLocaleString()
                }
            });
        }).catch(function(err) {
            console.error('加载收款单列表失败', err);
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
            url: '/pkg-finance/pages/finance/receipt/detail?id=' + e.currentTarget.dataset.id
        });
    },

    onAdd: function() {
        wx.navigateTo({
            url: '/pkg-finance/pages/finance/receipt/detail?action=create'
        });
    },

    // 下拉刷新
    onPullDownRefresh: function() {
        this.loadData();
        wx.stopPullDownRefresh();
    }
});
