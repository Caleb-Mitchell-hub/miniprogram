"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
Page({
    data: {
        loading: false,
        refreshing: false,
        page: 1,
        pageSize: 20,
        total: 0,
        list: [],
        // 搜索和筛选
        keyword: '',
        statusValue: '',
        statusList: ['全部', '待收款', '部分回款', '已回款'],
        statusValues: ['', 'PENDING', 'PARTIAL', 'RECEIVED'],
        statusIndex: 0,
        statusLabel: '全部',
        // 统计
        stats: {
            totalAmount: 0,
            receivedAmount: 0,
            pendingAmount: 0,
        },
    },

    onLoad: function() {
        this.loadData();
    },

    onPullDownRefresh: function() {
        this.setData({ page: 1, list: [], refreshing: true });
        this.loadData();
        wx.stopPullDownRefresh();
    },

    onReachBottom: function() {
        if (this.data.loading || this.data.list.length >= this.data.total) return;
        this.setData({ page: this.data.page + 1 });
        this.loadData();
    },

    loadData: function() {
        var self = this;
        this.setData({ loading: true });
        var params = {
            page: this.data.page,
            pageSize: this.data.pageSize,
        };
        if (this.data.keyword) {
            params.keyword = this.data.keyword;
        }
        if (this.data.statusValue) {
            params.status = this.data.statusValue;
        }
        Promise.all([
            api_1.getReceivableList(params),
            api_1.getReceivableSummary(),
        ]).then(function(results) {
            var res = results[0];
            var summary = results[1] || {};
            var records = res.records || [];
            var list = records.map(function(item) {
                var amount = parseFloat(item.amount) || 0;
                var paid = parseFloat(item.paidAmount) || 0;
                var pending = amount - paid;
                var percent = amount > 0 ? Math.round((paid / amount) * 100) : 0;
                var statusMap = {
                    'PENDING': { text: '待收款', class: 'pending' },
                    'PARTIAL': { text: '部分回款', class: 'partial' },
                    'RECEIVED': { text: '已回款', class: 'received' },
                    'CANCELLED': { text: '已取消', class: 'cancelled' },
                };
                var statusInfo = statusMap[item.status] || { text: item.status || '未知', class: '' };
                return {
                    id: item.id,
                    receivableNo: item.receivableNo || item.sourceNo || '',
                    customerName: item.customerName || '',
                    amount: amount,
                    paidAmount: paid,
                    pendingAmount: pending,
                    percent: percent,
                    statusText: statusInfo.text,
                    statusClass: statusInfo.class,
                    dueDate: item.dueDate || '',
                    createdAt: item.createdAt || '',
                };
            });
            var newList = self.data.page === 1 ? list : self.data.list.concat(list);
            // 使用 summary API 的统计数据
            var stats = {
                totalAmount: parseFloat(summary.totalAmount) || 0,
                receivedAmount: parseFloat(summary.totalReceived) || 0,
                pendingAmount: parseFloat(summary.totalUnreceived) || 0,
            };
            self.setData({
                list: newList,
                total: res.total || 0,
                stats: stats,
                loading: false,
                refreshing: false,
            });
        }).catch(function(err) {
            console.error('加载应收单失败', err);
            self.setData({ loading: false, refreshing: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onStatusChange: function(e) {
        var index = e.detail.value;
        this.setData({
            statusIndex: index,
            statusLabel: this.data.statusList[index],
            statusValue: this.data.statusValues[index],
        });
    },

    onSearch: function(e) {
        this.setData({ keyword: e.detail.value, page: 1, list: [] });
        this.loadData();
    },

    onReset: function() {
        this.setData({
            keyword: '',
            statusIndex: 0,
            statusLabel: '全部',
            statusValue: '',
            page: 1,
            list: [],
        });
        this.loadData();
    },

    onItemTap: function(e) {
        var id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-finance/pages/finance/receivable/detail?id=' + id });
    },
});
