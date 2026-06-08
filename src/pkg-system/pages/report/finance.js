"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
/**
 * 财务报表
 * 后端接口: GET /api/report/finance
 * 返回字段: receivable, payable, received, paid, netReceivable, netPayable, profit, totalRecords
 * 注意: 普通用户(非租户/公司管理员)后端会返回全 0
 */
Page({
    data: {
        receivable: '0',    // 应收款总额
        payable: '0',       // 应付款总额
        received: '0',      // 已收款
        paid: '0',          // 已付款
        netReceivable: '0', // 净应收
        netPayable: '0',    // 净应付
        profit: '0',        // 利润(已收 - 已付)
        totalRecords: 0,    // 记录数
        loading: false,
    },

    onLoad: function () { this.loadData(); },
    onShow: function () { this.loadData(); },

    onPullDownRefresh: function () {
        var self = this;
        this.loadData()
            .then(function () { wx.stopPullDownRefresh(); })
            .catch(function () { wx.stopPullDownRefresh(); });
    },

    loadData: function () {
        var self = this;
        this.setData({ loading: true });
        return api_1.getFinanceReport()
            .then(function (res) {
                var data = res || {};
                self.setData({
                    receivable: self.formatAmount(data.receivable),
                    payable: self.formatAmount(data.payable),
                    received: self.formatAmount(data.received),
                    paid: self.formatAmount(data.paid),
                    netReceivable: self.formatAmount(data.netReceivable),
                    netPayable: self.formatAmount(data.netPayable),
                    profit: self.formatAmount(data.profit),
                    totalRecords: data.totalRecords || 0,
                    loading: false,
                });
            })
            .catch(function (err) {
                console.error('加载财务报表失败', err);
                self.setData({ loading: false });
            });
    },

    formatAmount: function (n) {
        if (n === null || n === undefined || n === '') return '0';
        var num = Number(n);
        if (isNaN(num)) return '0';
        var parts = num.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    },
});
