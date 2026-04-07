"use strict";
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
        // TODO: 调用后端 API 获取付款单列表
        // GET /api/finance/payment/list
        // 模拟数据
        this.setData({
            stats: {
                totalAmount: '320,000',
                paidAmount: '180,000',
                pendingAmount: '140,000'
            },
            list: [
                {
                    id: 1,
                    billNo: 'PMT20260403001',
                    payableBillNo: 'AP20260401001',
                    supplierName: '苹果供应商',
                    totalAmount: '180,000',
                    paidAmount: '100,000',
                    remainAmount: '80,000',
                    accountName: '基本户',
                    accountBalance: '500,000',
                    status: 'partial',
                    statusText: '部分付款',
                    paymentDate: '2026-04-15',
                    createDate: '2026-04-03'
                },
                {
                    id: 2,
                    billNo: 'PMT20260403002',
                    payableBillNo: 'AP20260401002',
                    supplierName: '三星配件商',
                    totalAmount: '95,000',
                    paidAmount: '0',
                    remainAmount: '95,000',
                    accountName: '基本户',
                    accountBalance: '500,000',
                    status: 'pending',
                    statusText: '待付款',
                    paymentDate: '',
                    createDate: '2026-04-03'
                },
                {
                    id: 3,
                    billNo: 'PMT20260402001',
                    payableBillNo: 'AP20260401003',
                    supplierName: '华为供应商',
                    totalAmount: '250,000',
                    paidAmount: '250,000',
                    remainAmount: '0',
                    accountName: '基本户',
                    accountBalance: '500,000',
                    status: 'paid',
                    statusText: '已付款',
                    paymentDate: '2026-04-02',
                    createDate: '2026-04-02'
                }
            ]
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
            url: '/pages/finance/payment/detail?id=' + e.currentTarget.dataset.id
        });
    },

    onAdd: function() {
        wx.navigateTo({
            url: '/pages/finance/payment/detail?action=create'
        });
    },

    // 下拉刷新
    onPullDownRefresh: function() {
        this.loadData();
        wx.stopPullDownRefresh();
    }
});
