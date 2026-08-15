"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
/**
 * 销售报表
 * 后端接口: GET /api/report/sales?startDate=&endDate=
 * 返回字段: totalOrders, totalAmount, statusBreakdown, avgAmount, details
 */
Page({
    data: {
        timeIndex: 0,
        timeOptions: ['今日', '本周', '本月', '本季度', '本年'],
        // 顶部摘要
        totalAmount: '0',         // 销售额
        totalOrders: 0,           // 订单数
        avgAmount: '0',           // 客单价
        // 状态分布
        statusBreakdown: [],
        // 明细(暂显示前 20 条)
        details: [],
        loading: false,
    },

    onLoad: function () {
        this.loadData();
    },

    onShow: function () {
        this.loadData();
    },

    onPullDownRefresh: function () {
        var self = this;
        this.loadData()
            .then(function () { wx.stopPullDownRefresh(); })
            .catch(function () { wx.stopPullDownRefresh(); });
    },

    // 时间筛选
    onTimeChange: function (e) {
        var idx = e.detail.value;
        this.setData({ timeIndex: idx });
        this.loadData();
    },

    // 加载数据
    loadData: function () {
        var self = this;
        var range = this.getDateRange(this.data.timeIndex);
        this.setData({ loading: true });
        return api_1.getSalesReport({
            startDate: range.startDate,
            endDate: range.endDate,
        })
            .then(function (res) {
                var data = res || {};
                // 状态分布转换为 [{status, statusText, count}] 数组
                var breakdown = data.statusBreakdown || {};
                var breakdownArr = Object.keys(breakdown).map(function (k) {
                    return { status: k, statusText: self.statusText(k), count: breakdown[k] };
                });
                // 明细前 20 条
                var details = (data.details || []).slice(0, 20).map(function (d) {
                    return {
                        id: d.id,
                        orderNo: d.orderNo || d.bizNo || '—',
                        amount: self.formatAmount(d.totalAmount || d.amount),
                        status: d.status,
                        statusText: self.statusText(d.status),
                        customerName: d.customerName || '—',
                        createdAt: self.formatDate(d.createdAt),
                    };
                });
                self.setData({
                    totalAmount: self.formatAmount(data.totalAmount),
                    totalOrders: data.totalOrders || 0,
                    avgAmount: self.formatAmount(data.avgAmount),
                    statusBreakdown: breakdownArr,
                    details: details,
                    loading: false,
                });
            })
            .catch(function (err) {
                console.error('加载销售报表失败', err);
                self.setData({ loading: false });
            });
    },

    // 获取日期范围
    getDateRange: function (idx) {
        var now = new Date();
        var y = now.getFullYear();
        var m = now.getMonth();
        var d = now.getDate();
        var start = new Date();
        var end = new Date();
        if (idx == 0) { // 今日
            start = new Date(y, m, d, 0, 0, 0);
            end = new Date(y, m, d, 23, 59, 59);
        } else if (idx == 1) { // 本周(周一到周日)
            var day = now.getDay() || 7; // 0=周日,转 7
            start = new Date(y, m, d - (day - 1), 0, 0, 0);
            end = new Date(y, m, d + (7 - day), 23, 59, 59);
        } else if (idx == 2) { // 本月
            start = new Date(y, m, 1, 0, 0, 0);
            end = new Date(y, m + 1, 0, 23, 59, 59);
        } else if (idx == 3) { // 本季度
            var q = Math.floor(m / 3);
            start = new Date(y, q * 3, 1, 0, 0, 0);
            end = new Date(y, q * 3 + 3, 0, 23, 59, 59);
        } else if (idx == 4) { // 本年
            start = new Date(y, 0, 1, 0, 0, 0);
            end = new Date(y, 11, 31, 23, 59, 59);
        }
        return {
            startDate: this.formatDateTime(start),
            endDate: this.formatDateTime(end),
        };
    },

    formatDateTime: function (d) {
        var y = d.getFullYear();
        var mo = String(d.getMonth() + 1).padStart(2, '0');
        var da = String(d.getDate()).padStart(2, '0');
        var h = String(d.getHours()).padStart(2, '0');
        var mi = String(d.getMinutes()).padStart(2, '0');
        var s = String(d.getSeconds()).padStart(2, '0');
        return y + '-' + mo + '-' + da + ' ' + h + ':' + mi + ':' + s;
    },

    formatDate: function (time) {
        if (!time) return '—';
        var d = new Date(time);
        if (isNaN(d.getTime())) return '—';
        var y = d.getFullYear();
        var mo = String(d.getMonth() + 1).padStart(2, '0');
        var da = String(d.getDate()).padStart(2, '0');
        return y + '-' + mo + '-' + da;
    },

    formatAmount: function (n) {
        if (n === null || n === undefined || n === '') return '0';
        var num = Number(n);
        if (isNaN(num)) return '0';
        var parts = num.toFixed(2).split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    },

    statusText: function (s) {
        var map = {
            DRAFT: '草稿',
            SUBMITTED: '已提交',
            APPROVED: '已通过',
            REJECTED: '已驳回',
            CANCELLED: '已取消',
            CONFIRMED: '已确认',
        };
        return map[s] || s || '—';
    },
});
