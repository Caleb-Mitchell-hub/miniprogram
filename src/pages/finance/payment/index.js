"use strict";
var api = require('../../../services/api');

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
        var self = this;
        var params = { page: 1, pageSize: 100 };
        if (this.data.keyword) params.keyword = this.data.keyword;
        if (this.data.filterStatus !== 'all') params.status = this.data.filterStatus;

        api.getPaymentList(params).then(function(res) {
            var records = res.records || [];
            var totalAmount = 0;
            var paidAmount = 0;
            records.forEach(function(item) {
                totalAmount += Number(item.totalAmount) || 0;
                paidAmount += Number(item.paidAmount) || 0;
            });
            self.setData({
                list: records,
                stats: {
                    totalAmount: totalAmount > 0 ? totalAmount.toLocaleString() : '0',
                    paidAmount: paidAmount > 0 ? paidAmount.toLocaleString() : '0',
                    pendingAmount: (totalAmount - paidAmount).toLocaleString()
                }
            });
        }).catch(function(err) {
            console.error('加载付款单列表失败', err);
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
