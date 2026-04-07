"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        keyword: '',
        filterStatus: 'all',
        stats: {
            totalAmount: '980,000',
            paidAmount: '620,000',
            pendingAmount: '360,000'
        },
        list: [
            { id: 1, billNo: 'AP20260401001', supplierName: '苹果供应商', totalAmount: '180,000', paidAmount: '100,000', paidPercent: 55, statusClass: 'partial', statusText: '部分付款', creditTerm: 30, overdueDays: 0, dueDate: '2026-05-01', createDate: '2026-04-01' },
            { id: 2, billNo: 'AP20260401002', supplierName: '三星配件商', totalAmount: '95,000', paidAmount: '0', paidPercent: 0, statusClass: 'pending', statusText: '待付款', creditTerm: 30, overdueDays: 8, dueDate: '2026-04-23', createDate: '2026-03-24' },
            { id: 3, billNo: 'AP20260401003', supplierName: '华为供应商', totalAmount: '250,000', paidAmount: '250,000', paidPercent: 100, statusClass: 'paid', statusText: '已付款', creditTerm: 45, overdueDays: 0, dueDate: '2026-05-15', createDate: '2026-04-01' },
            { id: 4, billNo: 'AP20260401004', supplierName: '小米配件厂', totalAmount: '68,000', paidAmount: '30,000', paidPercent: 44, statusClass: 'partial', statusText: '部分付款', creditTerm: 30, overdueDays: 0, dueDate: '2026-05-02', createDate: '2026-04-02' },
        ]
    },
    onLoad: function() { this.loadData(); },
    loadData: function() {},
    onSearch: function(e) { this.setData({ keyword: e.detail.value }); },
    onStatusFilter: function(e) { this.setData({ filterStatus: e.currentTarget.dataset.status }); },
    onItemTap: function(e) { wx.navigateTo({ url: '/pages/finance/payable/detail?id=' + e.currentTarget.dataset.id }); },
    onAdd: function() { wx.navigateTo({ url: '/pages/finance/payable/create' }); },
});