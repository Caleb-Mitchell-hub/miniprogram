"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        categoryIndex: 0,
        categories: ['全部', '电子产品', '办公用品', '食品饮料', '服装鞋帽'],
        stockData: [
            { id: 1, name: '电子产品', percent: 45, count: 3805 },
            { id: 2, name: '办公用品', percent: 25, count: 2114 },
            { id: 3, name: '食品饮料', percent: 18, count: 1522 },
            { id: 4, name: '服装鞋帽', percent: 12, count: 1015 },
        ],
        alertList: [
            { id: 1, name: 'iPhone 15', desc: '库存不足', count: 5, type: 'danger' },
            { id: 2, name: 'MacBook Pro', desc: '临期预警', count: 8, type: 'warning' },
            { id: 3, name: 'AirPods', desc: '库存不足', count: 3, type: 'danger' },
            { id: 4, name: 'iPad Mini', desc: '呆滞预警', count: 15, type: 'info' },
        ]
    },
    onCategoryChange: function(e) {
        this.setData({ categoryIndex: e.detail.value });
    },
});