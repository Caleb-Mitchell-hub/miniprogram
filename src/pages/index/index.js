"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require("../../services/api");
Page({
    data: {
        drawerOpen: false,
        userInfo: { realName: '用户', avatar: '' },
        greetingText: '您好',
        currentDate: '4月2日',
        weekday: '星期四',
        salesData: { amount: '128,500', trend: 12 },
        purchaseData: { amount: '89,200', trend: -5 },
        inventoryData: { count: '3,856', alert: true },
        approvalData: { count: 5 },
        filterType: 'all', typeLabel: '全部类型',
        filterStatus: 'all', statusLabel: '全部状态',
        filterTime: 'all', timeLabel: '全部时间',
        orders: [],
        filteredOrders: [],
    },
    onLoad: function() {
        this.updateGreeting();
        this.updateDate();
        this.initUserInfo();
        this.loadOrders();
    },

    // 加载我的订单
    loadOrders: function() {
        const self = this;
        api_1.getMyOrders({ page: 1, pageSize: 20 }).then(function(res) {
            if (res.code === 0 && res.data) {
                const orders = (res.data.records || []).map(function(item) {
                    // 格式化金额为千分位
                    const amountStr = item.amount ? Number(item.amount).toLocaleString('zh-CN') : '0';
                    return Object.assign({}, item, { amount: amountStr });
                });
                self.setData({ orders: orders });
                self.updateFilteredOrders();
            }
        }).catch(function(err) {
            console.error('加载订单失败', err);
        });
    },

    // 初始化用户信息
    initUserInfo: function() {
        const userInfo = wx.getStorageSync('userInfo') || { realName: '用户' };
        this.setData({ userInfo });
    },
    updateGreeting: function() {
        const hour = new Date().getHours();
        this.setData({ greetingText: hour < 12 ? '早上好' : hour < 18 ? '下午好' : '晚上好' });
    },
    updateDate: function() {
        const now = new Date();
        const month = now.getMonth() + 1;
        const day = now.getDate();
        const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
        this.setData({ currentDate: month + '月' + day + '日', weekday: weekdays[now.getDay()] });
    },
    updateFilteredOrders: function() {
        let filtered = this.data.orders;
        if (this.data.filterType !== 'all') filtered = filtered.filter(item => item.bizType === this.data.filterType);
        if (this.data.filterStatus !== 'all') filtered = filtered.filter(item => item.status === this.data.filterStatus);
        this.setData({ filteredOrders: filtered });
    },
    openDrawer: function() { this.setData({ drawerOpen: true }); },
    closeDrawer: function() { this.setData({ drawerOpen: false }); },
    goToSettings: function() { this.closeDrawer(); wx.navigateTo({ url: '/pages/mine/settings' }); },
    goToHelp: function() { this.closeDrawer(); wx.showToast({ title: '帮助中心功能开发中', icon: 'none' }); },
    onLogout: function() {
        this.closeDrawer();
        wx.showModal({ title: '确认退出', content: '确定要退出登录吗？',
            success: (res) => { if (res.confirm) { wx.clearStorageSync(); wx.reLaunch({ url: '/pages/login/index' }); } }
        });
    },
    onCardTap: function(e) {
        const type = e.currentTarget.dataset.type;
        const urls = { sales: '/pages/sales/list', purchase: '/pages/purchase/list', inventory: '/pages/inventory/index', approval: '/pages/approval/list' };
        wx.navigateTo({ url: urls[type] });
    },
    onTypeTap: function() {
        const self = this;
        wx.showActionSheet({ itemList: ['全部类型', '采购', '销售', '调拨'],
            success: function(res) {
                const types = ['all', 'PURCHASE', 'SALES', 'TRANSFER'];
                const labels = ['全部类型', '采购', '销售', '调拨'];
                self.setData({ filterType: types[res.tapIndex], typeLabel: labels[res.tapIndex] });
                self.updateFilteredOrders();
            }
        });
    },
    onStatusTap: function() {
        const self = this;
        wx.showActionSheet({ itemList: ['全部状态', '已提交', '审批中', '已审批'],
            success: function(res) {
                const statuses = ['all', 'SUBMITTED', 'PENDING', 'APPROVED'];
                const labels = ['全部状态', '已提交', '审批中', '已审批'];
                self.setData({ filterStatus: statuses[res.tapIndex], statusLabel: labels[res.tapIndex] });
                self.updateFilteredOrders();
            }
        });
    },
    onTimeTap: function() {
        const self = this;
        wx.showActionSheet({ itemList: ['全部时间', '今天', '近7天', '近30天', '近3个月'],
            success: function(res) {
                const labels = ['全部时间', '今天', '近7天', '近30天', '近3个月'];
                const times = ['all', 'today', 'week', 'month', '3months'];
                self.setData({ filterTime: times[res.tapIndex], timeLabel: labels[res.tapIndex] });
                self.updateFilteredOrders();
            }
        });
    },
    onOrderTap: function(e) {
        const { id, type } = e.currentTarget.dataset;
        let url = '/pages/purchase/detail';
        if (type === 'SALES') url = '/pages/sales/detail';
        else if (type === 'TRANSFER') url = '/pages/transfer/list';
        wx.navigateTo({ url: url + '?id=' + id });
    },
});