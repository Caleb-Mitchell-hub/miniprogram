"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        currentTheme: 'business',
    },
    onLoad() {
        // 从本地存储读取已选择的主题
        const theme = wx.getStorageSync('appTheme') || 'business';
        this.setData({ currentTheme: theme });
    },
    onSelectTheme(e) {
        const theme = e.currentTarget.dataset.theme;
        this.setData({ currentTheme: theme });
        wx.setStorageSync('appTheme', theme);
        wx.showToast({
            title: '主题已切换',
            icon: 'success'
        });
    },
});
