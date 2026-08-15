"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
/**
 * 报表中心
 * - 调用 /api/report/summary 加载本月概况
 * - 4 个子项点击跳转到对应报表详情页
 */
Page({
    data: {
        summary: {
            inventoryValue: '0',
            purchaseAmount: '0',
            salesAmount: '0',
            inventoryCount: 0,
            purchaseCount: 0,
            salesCount: 0,
            profit: '0',
        },
        loading: false,
    },

    onLoad: function () {
        this.loadSummary();
    },

    onShow: function () {
        this.loadSummary();
    },

    onPullDownRefresh: function () {
        var self = this;
        this.loadSummary()
            .then(function () { wx.stopPullDownRefresh(); })
            .catch(function () { wx.stopPullDownRefresh(); });
    },

    // 加载总体概览
    loadSummary: function () {
        var self = this;
        this.setData({ loading: true });
        return api_1.getReportSummary()
            .then(function (res) {
                var data = res || {};
                self.setData({
                    summary: {
                        inventoryValue: self.formatAmount(data.inventoryValue),
                        purchaseAmount: self.formatAmount(data.purchaseAmount),
                        salesAmount: self.formatAmount(data.salesAmount),
                        inventoryCount: data.inventoryCount || 0,
                        purchaseCount: data.purchaseCount || 0,
                        salesCount: data.salesCount || 0,
                        profit: self.formatAmount(data.profit),
                    },
                    loading: false,
                });
            })
            .catch(function (err) {
                console.error('加载报表概览失败', err);
                self.setData({ loading: false });
            });
    },

    // 金额千分位
    formatAmount: function (n) {
        if (n === null || n === undefined || n === '') return '0';
        var num = Number(n);
        if (isNaN(num)) return '0';
        var parts = num.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    },

    // 子报表点击
    onReportTap: function (e) {
        var type = e.currentTarget.dataset.type;
        var routes = {
            sales: '/pkg-system/pages/report/sales',
            purchase: '/pkg-system/pages/report/purchase',
            inventory: '/pkg-system/pages/report/inventory',
            finance: '/pkg-system/pages/report/finance'
        };
        if (routes[type]) {
            wx.navigateTo({ url: routes[type] });
        }
    },
});
