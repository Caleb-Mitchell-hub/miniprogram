"use strict";
var api = require('../../../services/api');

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
        var params = { page: 1, pageSize: 100 };
        if (this.data.keyword) params.keyword = this.data.keyword;
        if (this.data.filterStatus !== 'all') params.status = this.data.filterStatus;

        api.getReceiptList(params).then(function(res) {
            var records = res.records || [];
            var totalAmount = 0;
            var receivedAmount = 0;
            records.forEach(function(item) {
                totalAmount += Number(item.totalAmount) || 0;
                receivedAmount += Number(item.receivedAmount) || 0;
            });
            self.setData({
                list: records,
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
