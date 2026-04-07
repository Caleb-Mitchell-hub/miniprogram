"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {},

    onReportTap: function(e) {
        const { type } = e.currentTarget.dataset;
        const routes = {
            sales: '/pages/report/sales',
            purchase: '/pages/report/purchase',
            inventory: '/pages/report/inventory',
            finance: '/pages/report/finance'
        };
        if (routes[type]) {
            wx.navigateTo({ url: routes[type] });
        }
    },
});