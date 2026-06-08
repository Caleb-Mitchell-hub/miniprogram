"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
/**
 * 库存报表
 * 后端接口: GET /api/report/inventory?warehouseId=
 * 返回字段: List<{warehouseId, skuId, quantity, available, locked, updatedAt, alert}>
 * alert 取值: 严重不足 / 库存预警 / 正常
 */
Page({
    data: {
        warehouseId: null,
        // 汇总
        totalSku: 0,            // 商品种类(SKU 数)
        totalQuantity: 0,       // 库存总量
        alertCount: 0,          // 预警商品数(alert != 正常)
        // 明细
        details: [],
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
        var params = {};
        if (this.data.warehouseId) params.warehouseId = this.data.warehouseId;
        return api_1.getInventoryReport(params)
            .then(function (res) {
                var list = (res && res.data) || res || [];
                // res 是 List<Map>,直接是数组;request 解析后是 data 字段
                var arr = Array.isArray(res) ? res : (Array.isArray(list) ? list : []);
                var totalSku = arr.length;
                var totalQuantity = 0;
                var alertCount = 0;
                var details = arr.map(function (item) {
                    var q = Number(item.quantity || 0);
                    totalQuantity += q;
                    var alert = item.alert || '正常';
                    if (alert !== '正常') alertCount += 1;
                    return {
                        warehouseId: item.warehouseId,
                        skuId: item.skuId,
                        quantity: q,
                        available: Number(item.available || 0),
                        locked: Number(item.locked || 0),
                        alert: alert,
                        alertClass: alert === '严重不足' ? 'danger' : (alert === '库存预警' ? 'warning' : 'normal'),
                        updatedAt: self.formatDateTime(item.updatedAt),
                    };
                });
                self.setData({
                    details: details,
                    totalSku: totalSku,
                    totalQuantity: totalQuantity,
                    alertCount: alertCount,
                    loading: false,
                });
            })
            .catch(function (err) {
                console.error('加载库存报表失败', err);
                self.setData({ loading: false });
            });
    },

    formatDateTime: function (time) {
        if (!time) return '—';
        var d = new Date(time);
        if (isNaN(d.getTime())) return '—';
        var y = d.getFullYear();
        var mo = String(d.getMonth() + 1).padStart(2, '0');
        var da = String(d.getDate()).padStart(2, '0');
        var h = String(d.getHours()).padStart(2, '0');
        var mi = String(d.getMinutes()).padStart(2, '0');
        return y + '-' + mo + '-' + da + ' ' + h + ':' + mi;
    },
});
