"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        drawerOpen: false,
        userInfo: {
            name: '张三',
            role: '系统管理员',
            avatar: '',
            avatarText: '张',
        },
        accountCount: 8,
        isTenantAdmin: false,
    },

    onLoad() {
        console.log('=== debug userInfo ===', wx.getStorageSync('userInfo'));
        this.refreshAdminStatus();
        this.loadUserInfo();
    },

    onShow() {
        this.refreshAdminStatus();
        this.loadUserInfo();
    },

    refreshAdminStatus() {
        const app = getApp();
        console.log('=== refreshAdminStatus ===', app.globalData.isTenantAdmin, app.globalData.token ? '已登录' : '未登录');
        // 如果全局权限还没初始化，先调用initUserRole
        if (app.globalData.permissions && app.globalData.permissions.length === 0 && app.globalData.token) {
            app.initUserRole(app.globalData.userInfo).then(() => {
                console.log('=== after initUserRole ===', app.globalData.isTenantAdmin);
                this.setData({ isTenantAdmin: app.globalData.isTenantAdmin });
            });
        } else {
            console.log('=== 直接设置 ===', app.globalData.isTenantAdmin);
            this.setData({ isTenantAdmin: app.globalData.isTenantAdmin });
        }
    },

    loadUserInfo() {
        const storageUser = wx.getStorageSync('userInfo');
        if (storageUser) {
            const name = storageUser.realName || storageUser.username || '用户';
            this.setData({
                'userInfo.name': name,
                'userInfo.avatarText': name.charAt(0),
            });
        }
    },

    openDrawer() {
        this.setData({ drawerOpen: true });
    },

    closeDrawer() {
        this.setData({ drawerOpen: false });
    },

    goToAccount() {
        this.closeDrawer();
        wx.showToast({ title: '账户管理功能开发中', icon: 'none' });
    },

    goToSettings() {
        this.closeDrawer();
        wx.navigateTo({ url: '/pages/mine/settings' });
    },

    goToHelp() {
        this.closeDrawer();
        wx.showToast({ title: '帮助中心功能开发中', icon: 'none' });
    },

    goToBasicData() {
        this.closeDrawer();
        wx.navigateTo({ url: '/pkg-system/pages/basic-data/index' });
    },

    onEditProfile() {
        wx.showToast({ title: '编辑资料功能开发中', icon: 'none' });
    },

    onMenuTap(e) {
        const { type } = e.currentTarget.dataset;
        switch (type) {
            case 'all_orders':
                wx.showToast({ title: '全部订单功能开发中', icon: 'none' });
                break;
            case 'report':
                wx.navigateTo({ url: '/pkg-system/pages/report/center' });
                break;
            case 'product':
                wx.navigateTo({ url: '/pkg-system/pages/product/search' });
                break;
            case 'inventory':
                wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
                break;
            case 'accounts':
                wx.showToast({ title: '账户管理功能开发中', icon: 'none' });
                break;
            case 'expense':
                wx.showToast({ title: '费用报销功能开发中', icon: 'none' });
                break;
            case 'transfer':
                wx.showToast({ title: '转账付款功能开发中', icon: 'none' });
                break;
            case 'settings':
                wx.navigateTo({ url: '/pages/mine/settings' });
                break;
            case 'help':
                wx.showToast({ title: '帮助与反馈功能开发中', icon: 'none' });
                break;
            case 'about':
                wx.showToast({ title: '关于我们功能开发中', icon: 'none' });
                break;
            case 'theme':
                wx.showToast({ title: '主题设置功能开发中', icon: 'none' });
                break;
            default:
                wx.showToast({ title: '功能开发中', icon: 'none' });
        }
    },

    onAccountTap() {
        wx.showToast({ title: '账户管理功能开发中', icon: 'none' });
    },

    onLogout() {
        wx.showModal({
            title: '确认退出',
            content: '确定要退出登录吗？',
            success: (res) => {
                if (res.confirm) {
                    wx.clearStorageSync();
                    wx.reLaunch({ url: '/pages/login/index' });
                }
            }
        });
    },

    onBack() {
        wx.navigateBack();
    },
});