"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        keyword: '',
        filterStatus: 'all',
        stats: {
            totalAmount: '1,280,000',
            receivedAmount: '856,000',
            pendingAmount: '424,000'
        },
        list: [
            { id: 1, billNo: 'AR20260401001', customerName: '深圳科技有限公司', totalAmount: '128,000', receivedAmount: '80,000', receivedPercent: 62, statusClass: 'partial', statusText: '部分回款', creditTerm: 30, overdueDays: 0, dueDate: '2026-05-01', createDate: '2026-04-01' },
            { id: 2, billNo: 'AR20260401002', customerName: '广州贸易公司', totalAmount: '85,000', receivedAmount: '0', receivedPercent: 0, statusClass: 'pending', statusText: '待收款', creditTerm: 30, overdueDays: 5, dueDate: '2026-04-26', createDate: '2026-03-27' },
            { id: 3, billNo: 'AR20260401003', customerName: '东莞电子厂', totalAmount: '220,000', receivedAmount: '220,000', receivedPercent: 100, statusClass: 'received', statusText: '已回款', creditTerm: 45, overdueDays: 0, dueDate: '2026-05-15', createDate: '2026-04-01' },
            { id: 4, billNo: 'AR20260401004', customerName: '佛山建材批发', totalAmount: '56,000', receivedAmount: '30,000', receivedPercent: 53, statusClass: 'partial', statusText: '部分回款', creditTerm: 30, overdueDays: 0, dueDate: '2026-05-02', createDate: '2026-04-02' },
        ]
    },

    onLoad: function() {
        this.loadData();
    },

    loadData: function() {
        // 实际项目中加载数据
    },

    onSearch: function(e) {
        this.setData({ keyword: e.detail.value });
        // 搜索逻辑
    },

    onStatusFilter: function(e) {
        const status = e.currentTarget.dataset.status;
        this.setData({ filterStatus: status });
    },

    onItemTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pages/finance/receivable/detail?id=' + id });
    },

    onAdd: function() {
        wx.navigateTo({ url: '/pages/finance/receivable/create' });
    },
});