"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        keyword: '',
        typeIndex: 0,
        typeLabel: '全部类型',
        statusIndex: 0,
        statusLabel: '全部状态',
        typeList: ['全部类型', '转账', '收款', '付款'],
        statusList: ['全部状态', '待审批', '已审批', '已执行', '已取消', '已驳回'],
        orderList: [
            { id: 1, orderNo: 'ZT20260402001', type: 'transfer', typeText: '转账', fromAccountName: '基本户', toAccountName: '一般户', amount: '100,000.00', status: 'EXECUTED', statusName: '已执行', transactionDate: '2026-04-02 10:30' },
            { id: 2, orderNo: 'ZT20260402002', type: 'income', typeText: '收款', fromAccountName: '客户A', toAccountName: '基本户', amount: '50,000.00', status: 'EXECUTED', statusName: '已执行', transactionDate: '2026-04-02 09:15' },
            { id: 3, orderNo: 'ZT20260401003', type: 'expense', typeText: '付款', fromAccountName: '基本户', toAccountName: '供应商B', amount: '35,000.00', status: 'APPROVED', statusName: '已审批', transactionDate: '2026-04-01 16:45' },
            { id: 4, orderNo: 'ZT20260401004', type: 'transfer', typeText: '转账', fromAccountName: '一般户', toAccountName: '微信钱包', amount: '20,000.00', status: 'PENDING', statusName: '待审批', transactionDate: '2026-04-01 14:20' },
            { id: 5, orderNo: 'ZT20260401005', type: 'income', typeText: '收款', fromAccountName: '客户C', toAccountName: '基本户', amount: '80,000.00', status: 'EXECUTED', statusName: '已执行', transactionDate: '2026-04-01 11:00' },
        ],
        loading: false,
    },

    onLoad: function() {
        this.loadData();
    },

    onShow: function() {
        this.loadData();
    },

    loadData: function() {
        // 模拟加载数据
    },

    onSearchInput: function(e) {
        this.setData({ keyword: e.detail.value });
    },

    onTypeTap: function(e) {
        const index = e.detail.value;
        this.setData({
            typeIndex: index,
            typeLabel: this.data.typeList[index]
        });
    },

    onStatusTap: function(e) {
        const index = e.detail.value;
        this.setData({
            statusIndex: index,
            statusLabel: this.data.statusList[index]
        });
    },

    onReset: function() {
        this.setData({
            keyword: '',
            typeIndex: 0,
            typeLabel: '全部类型',
            statusIndex: 0,
            statusLabel: '全部状态',
        });
        this.loadData();
    },

    onSearch: function() {
        wx.showToast({ title: '搜索中...', icon: 'loading' });
        setTimeout(() => {
            wx.showToast({ title: '搜索完成', icon: 'success' });
        }, 500);
    },

    onOrderTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pages/finance/transfer/detail/detail?id=' + id });
    },

    onEdit: function(e) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pages/finance/transfer/create?id=' + id });
    },

    onDelete: function(e) {
        const id = e.currentTarget.dataset.id;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔账务吗？删除后不可恢复。',
            success: (res) => {
                if (res.confirm) {
                    wx.showToast({ title: '删除成功', icon: 'success' });
                    this.loadData();
                }
            }
        });
    },

    onAdd: function() {
        wx.navigateTo({ url: '/pages/finance/transfer/create' });
    },

    onPullDownRefresh: function() {
        this.loadData();
        setTimeout(() => { wx.stopPullDownRefresh(); }, 500);
    },
});