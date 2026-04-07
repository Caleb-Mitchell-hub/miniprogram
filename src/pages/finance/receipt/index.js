"use strict";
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
        // TODO: 调用后端 API 获取收款单列表
        // GET /api/finance/receipt/list
        // 模拟数据
        this.setData({
            stats: {
                totalAmount: '650,000',
                receivedAmount: '280,000',
                pendingAmount: '370,000'
            },
            list: [
                {
                    id: 1,
                    billNo: 'RCT20260403001',
                    receivableBillNo: 'AR20260401001',
                    customerName: '华润商贸',
                    totalAmount: '200,000',
                    receivedAmount: '80,000',
                    remainAmount: '120,000',
                    accountName: '基本户',
                    accountBalance: '680,000',
                    status: 'partial',
                    statusText: '部分收款',
                    receiptDate: '2026-04-20',
                    createDate: '2026-04-03'
                },
                {
                    id: 2,
                    billNo: 'RCT20260403002',
                    receivableBillNo: 'AR20260401002',
                    customerName: '深圳科技公司',
                    totalAmount: '150,000',
                    receivedAmount: '0',
                    remainAmount: '150,000',
                    accountName: '基本户',
                    accountBalance: '680,000',
                    status: 'pending',
                    statusText: '待收款',
                    receiptDate: '',
                    createDate: '2026-04-03'
                },
                {
                    id: 3,
                    billNo: 'RCT20260402001',
                    receivableBillNo: 'AR20260401003',
                    customerName: '北京商贸',
                    totalAmount: '300,000',
                    receivedAmount: '300,000',
                    remainAmount: '0',
                    accountName: '基本户',
                    accountBalance: '680,000',
                    status: 'received',
                    statusText: '已收款',
                    receiptDate: '2026-04-02',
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
            url: '/pages/finance/receipt/detail?id=' + e.currentTarget.dataset.id
        });
    },

    onAdd: function() {
        wx.navigateTo({
            url: '/pages/finance/receipt/detail?action=create'
        });
    },

    // 下拉刷新
    onPullDownRefresh: function() {
        this.loadData();
        wx.stopPullDownRefresh();
    }
});
