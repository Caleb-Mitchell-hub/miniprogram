"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        keyword: '',
        selectedAccount: null,
        typeLabel: '全部类型',
        statusLabel: '全部状态',
        
        accounts: [
            { id: null, name: '全部账户', balance: '-' },
            { id: 1, name: '基本户', balance: '1,250,000' },
            { id: 2, name: '一般户', balance: '580,000' },
            { id: 3, name: '微信钱包', balance: '35,200' },
        ],
        
        stats: {
            income: '358,000',
            expense: '125,000',
            count: 42
        },
        
        list: [
            { id: 1, type: 'transfer', typeText: '转账', fromAccountName: '基本户', toAccountName: '一般户', amount: -100000, amountText: '-¥100,000.00', amountClass: 'expense', status: 'executed', statusText: '已执行', transactionDate: '2026-04-02 10:30' },
            { id: 2, type: 'income', typeText: '收款', fromAccountName: '客户A', toAccountName: '基本户', amount: 50000, amountText: '+¥50,000.00', amountClass: 'income', status: 'executed', statusText: '已执行', transactionDate: '2026-04-02 09:15' },
            { id: 3, type: 'expense', typeText: '付款', fromAccountName: '基本户', toAccountName: '供应商B', amount: -35000, amountText: '-¥35,000.00', amountClass: 'expense', status: 'approved', statusText: '已审批', transactionDate: '2026-04-01 16:45' },
            { id: 4, type: 'transfer', typeText: '转账', fromAccountName: '一般户', toAccountName: '微信钱包', amount: -20000, amountText: '-¥20,000.00', amountClass: 'expense', status: 'pending', statusText: '待审批', transactionDate: '2026-04-01 14:20' },
            { id: 5, type: 'income', typeText: '收款', fromAccountName: '客户C', toAccountName: '基本户', amount: 80000, amountText: '+¥80,000.00', amountClass: 'income', status: 'executed', statusText: '已执行', transactionDate: '2026-04-01 11:00' },
        ]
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

    onSearch: function(e) {
        this.setData({ keyword: e.detail.value });
        // 实际项目中这里调用搜索接口
    },

    onAccountChange: function(e) {
        const id = e.currentTarget.dataset.id;
        this.setData({ selectedAccount: id });
    },

    onTypeTap: function() {
        const self = this;
        wx.showActionSheet({
            itemList: ['全部类型', '转账', '收款', '付款'],
            success: function(res) {
                const types = ['all', 'transfer', 'income', 'expense'];
                const labels = ['全部类型', '转账', '收款', '付款'];
                self.setData({ 
                    filterType: types[res.tapIndex],
                    typeLabel: labels[res.tapIndex]
                });
            }
        });
    },

    onStatusTap: function() {
        const self = this;
        wx.showActionSheet({
            itemList: ['全部状态', '待审批', '已审批', '已执行', '已取消'],
            success: function(res) {
                const statuses = ['all', 'pending', 'approved', 'executed', 'cancelled'];
                const labels = ['全部状态', '待审批', '已审批', '已执行', '已取消'];
                self.setData({ 
                    filterStatus: statuses[res.tapIndex],
                    statusLabel: labels[res.tapIndex]
                });
            }
        });
    },

    onItemTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pages/finance/transfer/detail?id=' + id });
    },

    onAdd: function() {
        wx.navigateTo({ url: '/pages/finance/transfer/create' });
    },

    onPullDownRefresh: function() {
        this.loadData();
        setTimeout(() => { wx.stopPullDownRefresh(); }, 500);
    },
});