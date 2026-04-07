"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        timeIndex: 0,
        timeOptions: ['今日', '本周', '本月', '本季度', '本年'],
    },
    onTimeChange: function(e) {
        this.setData({ timeIndex: e.detail.value });
    },
});