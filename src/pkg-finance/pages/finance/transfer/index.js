"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');

Page({
    data: {
        keyword: '',
        typeIndex: 0,
        typeLabel: '全部类型',
        statusIndex: 0,
        statusLabel: '全部状态',
        typeList: ['全部类型', '转账', '收款', '付款'],
        statusList: ['全部状态', '待审批', '已审批', '已执行', '已取消', '已驳回'],
        statusValues: ['', 'PENDING', 'APPROVED', 'EXECUTED', 'CANCELLED', 'REJECTED'],
        orderList: [],
        page: 1,
        pageSize: 20,
        total: 0,
        loading: false,
    },

    onLoad: function() {
        this.loadData();
    },

    onShow: function() {
        this.loadData();
    },

    loadData: function() {
        const self = this;
        self.setData({ loading: true });
        const params = { page: self.data.page, pageSize: self.data.pageSize };
        if (self.data.statusValue) params.status = self.data.statusValue;
        api_1.getTransferList(params).then(function(res) {
            const records = (res && res.records) || [];
            const statusMap = {
                PENDING: '待审批',
                APPROVED: '已审批',
                EXECUTED: '已执行',
                CANCELLED: '已取消',
                REJECTED: '已驳回',
            };
            const list = records.map(function(it) {
                const amount = Number(it.amount || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                return {
                    id: it.id,
                    orderNo: it.transferNo || it.serialNo || '',
                    type: it.transferType || 'transfer',
                    typeText: it.transferType === 'INCOME' ? '收款' : (it.transferType === 'EXPENSE' ? '付款' : '转账'),
                    fromAccountName: it.fromAccountName || '',
                    toAccountName: it.toAccountName || '',
                    amount: amount,
                    status: it.status,
                    statusName: statusMap[it.status] || it.status || '未知',
                    transactionDate: it.createdAt || it.transferTime || '',
                };
            });
            self.setData({
                orderList: self.data.page === 1 ? list : self.data.orderList.concat(list),
                total: (res && res.total) || 0,
                loading: false,
            });
        }).catch(function(err) {
            console.error('加载转账记录失败', err);
            self.setData({ loading: false });
            wx.showToast({ title: (err && err.message) || '加载失败', icon: 'none' });
        });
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
            statusLabel: this.data.statusList[index],
            statusValue: this.data.statusValues[index],
            page: 1, orderList: [],
        });
        this.loadData();
    },

    onReset: function() {
        this.setData({
            keyword: '',
            typeIndex: 0,
            typeLabel: '全部类型',
            statusIndex: 0,
            statusLabel: '全部状态',
            statusValue: '',
            page: 1, orderList: [],
        });
        this.loadData();
    },

    onSearch: function() {
        this.setData({ page: 1, orderList: [] });
        this.loadData();
    },

    onOrderTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pkg-finance/pages/finance/transfer/detail/detail?id=' + id });
    },

    onAdd: function() {
        wx.navigateTo({ url: '/pkg-finance/pages/finance/transfer/create' });
    },

    onReachBottom: function() {
        if (this.data.loading || this.data.orderList.length >= this.data.total) return;
        this.setData({ page: this.data.page + 1 });
        this.loadData();
    },

    onPullDownRefresh: function() {
        this.setData({ page: 1, orderList: [] });
        this.loadData();
        wx.stopPullDownRefresh();
    },
});
