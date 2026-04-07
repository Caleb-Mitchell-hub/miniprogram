"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: { currentTheme: 'system' },
    onLoad: function() {
        const theme = wx.getStorageSync('theme') || 'system';
        this.setData({ currentTheme: theme });
    },
    onSelectTheme: function(e) {
        const theme = e.currentTarget.dataset.theme;
        this.setData({ currentTheme: theme });
        wx.setStorageSync('theme', theme);
        wx.showToast({ title: '主题已切换', icon: 'success' });
    },
});