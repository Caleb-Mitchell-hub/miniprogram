"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        userInfo: {
            name: '张三',
            role: '系统管理员',
            avatar: '',
            avatarText: '张',
            phone: '138****8888',
            email: 'zhangsan@example.com',
        },
        settings: {
            notifyEnabled: true,
            soundEnabled: true,
            vibrationEnabled: true,
            autoBackup: true,
        },
        cacheSize: '12.5 MB',
        hasNewVersion: false,
    },

    onLoad: function() {
        this.loadUserInfo();
        this.calculateCacheSize();
    },

    onShow: function() {
        this.loadUserInfo();
    },

    loadUserInfo: function() {
        const storageUser = wx.getStorageSync('userInfo');
        if (storageUser) {
            const name = storageUser.realName || storageUser.username || '用户';
            this.setData({
                'userInfo.name': name,
                'userInfo.avatarText': name.charAt(0),
                'userInfo.phone': storageUser.phone || '',
                'userInfo.email': storageUser.email || '',
            });
        }
    },

    calculateCacheSize: function() {
        try {
            const info = wx.getStorageInfoSync();
            const sizeKB = info.currentSize;
            if (sizeKB > 1024) {
                this.setData({ cacheSize: (sizeKB / 1024).toFixed(1) + ' MB' });
            } else {
                this.setData({ cacheSize: sizeKB + ' KB' });
            }
        } catch (e) {
            this.setData({ cacheSize: '0 KB' });
        }
    },

    onEditProfile: function() {
        wx.navigateTo({ url: '/pages/mine/edit-profile' });
    },

    onItemTap: function(e) {
        const { type } = e.currentTarget.dataset;
        switch (type) {
            case 'password':
                wx.navigateTo({ url: '/pages/mine/change-password' });
                break;
            case 'phone':
                wx.navigateTo({ url: '/pages/mine/change-phone' });
                break;
            case 'email':
                wx.navigateTo({ url: '/pages/mine/change-email' });
                break;
            case 'theme':
                wx.navigateTo({ url: '/pages/mine/theme' });
                break;
            case 'language':
                wx.navigateTo({ url: '/pages/mine/language' });
                break;
            case 'currency':
                wx.navigateTo({ url: '/pages/mine/currency' });
                break;
            case 'cache':
                this.clearCache();
                break;
            case 'backup':
                break;
            case 'checkupdate':
                this.checkUpdate();
                break;
            case 'agreement':
                wx.navigateTo({ url: '/pages/mine/agreement' });
                break;
            case 'privacy':
                wx.navigateTo({ url: '/pages/mine/privacy' });
                break;
            case 'contact':
                this.showContact();
                break;
            case 'document-config':
                wx.navigateTo({ url: '/pkg-system/pages/document-config/index' });
                break;
            default:
                wx.showToast({ title: '功能开发中', icon: 'none' });
        }
    },

    onSwitchChange: function(e) {
        const { type } = e.currentTarget.dataset;
        const checked = e.detail.value;
        switch (type) {
            case 'notify':
                this.setData({ 'settings.notifyEnabled': checked });
                if (!checked) {
                    wx.showToast({ title: '已关闭消息通知', icon: 'none' });
                }
                break;
            case 'sound':
                this.setData({ 'settings.soundEnabled': checked });
                break;
            case 'vibration':
                this.setData({ 'settings.vibrationEnabled': checked });
                break;
            case 'backup':
                this.setData({ 'settings.autoBackup': checked });
                wx.showToast({ 
                    title: checked ? '已开启自动备份' : '已关闭自动备份', 
                    icon: 'none' 
                });
                break;
        }
    },

    clearCache: function() {
        wx.showModal({
            title: '清理缓存',
            content: '确定要清理所有缓存数据吗？',
            success: (res) => {
                if (res.confirm) {
                    wx.showLoading({ title: '清理中...' });
                    setTimeout(() => {
                        try {
                            wx.clearStorageSync();
                            wx.hideLoading();
                            wx.showToast({ title: '缓存已清理', icon: 'success' });
                            this.setData({ cacheSize: '0 KB' });
                        } catch (e) {
                            wx.hideLoading();
                            wx.showToast({ title: '清理失败', icon: 'none' });
                        }
                    }, 1000);
                }
            }
        });
    },

    checkUpdate: function() {
        wx.showLoading({ title: '检查中...' });
        setTimeout(() => {
            wx.hideLoading();
            if (this.data.hasNewVersion) {
                wx.showToast({ title: '发现新版本，请更新', icon: 'none' });
            } else {
                wx.showToast({ title: '已是最新版本', icon: 'success' });
            }
        }, 1500);
    },

    showContact: function() {
        wx.showModal({
            title: '联系客服',
            content: '客服电话：400-888-8888\n工作时间：周一至周五 9:00-18:00',
            showCancel: true,
            confirmText: '拨打',
            cancelText: '关闭',
            success: (res) => {
                if (res.confirm) {
                    wx.makePhoneCall({
                        phoneNumber: '4008888888',
                        fail: () => {
                            wx.showToast({ title: '拨打电话失败', icon: 'none' });
                        }
                    });
                }
            }
        });
    },

    onLogout: function() {
        wx.showModal({
            title: '确认退出',
            content: '确定要退出当前账号吗？',
            success: (res) => {
                if (res.confirm) {
                    wx.showLoading({ title: '退出中...' });
                    setTimeout(() => {
                        // 只清除登录信息，保留记住密码
                        wx.removeStorageSync('token');
                        wx.removeStorageSync('userInfo');
                        wx.removeStorageSync('tenantId');
                        // 调用app的logout清除globalData
                        var app = getApp();
                        app.logout();
                        wx.hideLoading();
                        wx.reLaunch({ url: '/pages/login/index' });
                    }, 500);
                }
            }
        });
    },
});