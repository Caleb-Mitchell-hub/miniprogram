"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        timeIndex: 0,
        timeOptions: ['今日', '本周', '本月', '本季度', '本年'],
        topProducts: [
            { id: 1, rank: 1, name: 'iPhone 15 Pro', count: 128, amount: '256,000' },
            { id: 2, rank: 2, name: 'MacBook Air', count: 86, amount: '172,000' },
            { id: 3, rank: 3, name: 'AirPods Pro', count: 256, amount: '128,000' },
            { id: 4, rank: 4, name: 'iPad Air', count: 64, amount: '89,600' },
            { id: 5, rank: 5, name: 'Apple Watch', count: 48, amount: '67,200' },
        ]
    },

    onTimeChange: function(e) {
        this.setData({ timeIndex: e.detail.value });
    },
});