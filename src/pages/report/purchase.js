"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        timeIndex: 0,
        timeOptions: ['今日', '本周', '本月', '本季度', '本年'],
        topSuppliers: [
            { id: 1, rank: 1, name: '苹果供应商', count: 45, amount: '320,000' },
            { id: 2, rank: 2, name: '三星配件商', count: 38, amount: '186,000' },
            { id: 3, rank: 3, name: '华为供应商', count: 32, amount: '145,000' },
            { id: 4, rank: 4, name: '小米配件厂', count: 28, amount: '98,000' },
            { id: 5, rank: 5, name: 'OPPO供应商', count: 22, amount: '76,000' },
        ]
    },
    onTimeChange: function(e) {
        this.setData({ timeIndex: e.detail.value });
    },
});