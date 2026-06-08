"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require("../../services/api");
Page({
    data: {
        drawerOpen: false,
        userInfo: { realName: '用户', avatar: '' },
        isTenantAdmin: false,
        greetingText: '您好',
        currentDate: '4月2日',
        weekday: '星期四',
        weather: '☀️ 晴',
        // 统计卡片数据
        stats: [
            { value: 0, label: '待审批', color: '#F59E0B', icon: 'approval' },
            { value: 0, label: '待入库', color: '#3B82F6', icon: 'inventory' },
            { value: 0, label: '待出库', color: '#10B981', icon: 'sales' },
            { value: 0, label: '今日订单', color: '#6366F1', icon: 'order' },
        ],
        filterType: 'all', typeLabel: '全部类型', showTypeFilter: false,
        filterStatus: 'all', statusLabel: '全部状态',
        filterTime: 'all', timeLabel: '全部时间',
        orders: [],
        filteredOrders: [],
        // 权限
        permissions: [],
        hasInventoryPermission: false,
        hasSalesPermission: false,
        hasPurchasePermission: false,
        hasApprovalPermission: false,
    },
    onLoad: function() {
        this.updateGreeting();
        this.updateDate();
        this.initUserInfo();
        this.refreshAdminStatus();
        this.loadPermissions();
        this.loadData();
        this.loadWeather();
    },

    onShow: function() {
        this.refreshAdminStatus();
        this.loadData();
    },

    refreshAdminStatus: function() {
        const app = getApp();
        this.setData({ isTenantAdmin: app.globalData.isTenantAdmin || false });
    },

    // 加载用户权限
    loadPermissions: function() {
        var self = this;
        api_1.getCurrentUserPermissions().then(function(res) {
            getApp().globalData.log('=== loadPermissions ===', res);
            var permissions = Array.isArray(res) ? res : [];
            var isTenantAdmin = getApp().globalData.isTenantAdmin || false;
            getApp().globalData.permissions = permissions;
            self.setData({
                permissions: permissions,
                // 销售权限：普通用户需要SALES_ORDER，租户管理员直接显示
                hasSalesPermission: isTenantAdmin || permissions.includes('SALES_ORDER'),
                // 采购权限：普通用户需要PURCHASE_ORDER，租户管理员直接显示
                hasPurchasePermission: isTenantAdmin || permissions.includes('PURCHASE_ORDER'),
                // 库存权限：有INVENTORY_VIEW权限即可见
                hasInventoryPermission: permissions.includes('INVENTORY_VIEW'),
                // 审批权限：有APPROVAL_ALL或APPROVAL_PENDING权限即可见
                hasApprovalPermission: permissions.includes('APPROVAL_ALL') || permissions.includes('APPROVAL_PENDING'),
            });
        }).catch(function(err) {
            getApp().globalData.log('加载权限失败', err);
        });
    },

    // 加载所有数据（统计 + 订单）
    loadData: function() {
        const self = this;
        // 先加载订单，再统计
        this.loadOrders().then(function() {
            self.loadStats();
        }).catch(function(err) {
            console.error('加载数据失败', err);
        });
    },

    // 加载首页统计数据
    loadStats: function() {
        const self = this;
        const today = new Date().toISOString().split('T')[0];
        const currentMonth = today.substring(0, 7); // YYYY-MM

        // 从订单数据中统计
        const orders = self.data.orders || [];
        const salesOrders = orders.filter(function(o) { return o.bizType === 'SALES'; });
        const purchaseOrders = orders.filter(function(o) { return o.bizType === 'PURCHASE'; });
        const thisMonthSales = salesOrders.filter(function(o) { return o.createdAt && o.createdAt.startsWith(currentMonth); });
        const thisMonthPurchase = purchaseOrders.filter(function(o) { return o.createdAt && o.createdAt.startsWith(currentMonth); });

        // 计算金额并格式化
        const salesAmount = thisMonthSales.reduce(function(sum, o) { return sum + (o.amount || 0); }, 0);
        const purchaseAmount = thisMonthPurchase.reduce(function(sum, o) { return sum + (o.amount || 0); }, 0);
        const salesAmountStr = salesAmount > 0 ? '¥' + salesAmount.toLocaleString('zh-CN') : '¥0';
        const purchaseAmountStr = purchaseAmount > 0 ? '¥' + purchaseAmount.toLocaleString('zh-CN') : '¥0';

        self.setData({
            stats: [
                { value: thisMonthSales.length, value2: salesAmount, value2Str: salesAmountStr, label: '本月销售', color: '#F97316', icon: 'sales' },
                { value: thisMonthPurchase.length, value2: purchaseAmount, value2Str: purchaseAmountStr, label: '本月采购', color: '#10B981', icon: 'purchase' },
                { value: 0, value2: 0, value2Str: '', label: '当前库存', color: '#3B82F6', icon: 'inventory' },
                { value: 0, value2: 0, value2Str: '', label: '待审批', color: '#8B5CF6', icon: 'approval' },
            ],
        });

        // 如果有待审批数量，从API获取
        api_1.getPendingApprovals({ page: 1, pageSize: 1 }).then(function(res) {
            var stats = self.data.stats;
            stats[3].value = res.total || 0;
            self.setData({ stats: stats });
        }).catch(function(err) {
            console.error('加载待审批数量失败', err);
        });

        // 获取当前库存商品种类数
        api_1.getInventoryList({ page: 1, pageSize: 1 }).then(function(res) {
            var stats = self.data.stats;
            stats[2].value = res.total || 0;
            self.setData({ stats: stats });
        }).catch(function(err) {
            console.error('加载库存数量失败', err);
        });
    },

    // 加载我的订单（后端筛选）
    loadOrders: function() {
        const self = this;
        const { filterType, filterStatus } = this.data;
        // 构建API参数
        const params = { page: 1, pageSize: 20 };
        if (filterType && filterType !== 'all') params.bizType = filterType;
        if (filterStatus && filterStatus !== 'all') params.status = filterStatus;
        console.log('=== loadOrders params ===', params);
        return api_1.getMyOrders(params).then(function(res) {
            console.log('=== loadOrders res ===', res);
            if (res && res.records) {
                const orders = (res.records || []).map(function(item) {
                    // 格式化金额为千分位，存入amountStr，原amount保持为数字
                    const numAmount = Number(item.amount) || 0;
                    const amountStr = numAmount > 0 ? numAmount.toLocaleString('zh-CN') : '0';
                    return Object.assign({}, item, { amount: numAmount, amountStr: amountStr });
                });
                self.setData({ orders: orders, filteredOrders: orders });
                // 更新今日订单数量
                const today = new Date().toISOString().split('T')[0];
                const todayCount = (res.records || []).filter(function(o) {
                    return o.createdAt && o.createdAt.startsWith(today);
                }).length;
                var stats = self.data.stats;
                if (stats && stats[3]) {
                    stats[3].value = todayCount;
                    self.setData({ stats: stats });
                }
            } else {
                console.log('=== loadOrders res is empty or no records ===', res);
                self.setData({ orders: [], filteredOrders: [] });
            }
        }).catch(function(err) {
            console.error('加载订单失败', err);
            self.setData({ orders: [], filteredOrders: [] });
        });
    },

    // 初始化用户信息
    initUserInfo: function() {
        const stored = wx.getStorageSync('userInfo') || {};
        const userInfo = {
            realName: stored.realName || '用户',
            name: stored.realName || '用户',
            avatar: stored.avatar || '',
            avatarText: (stored.realName || '用户').charAt(0),
            role: stored.isTenantAdmin ? '租户管理员' : '普通用户',
        };
        this.setData({ userInfo });
    },
    loadWeather: function() {
        const weatherList = ['☀️ 晴', '⛅ 多云', '☁️ 阴天', '🌧️ 小雨', '🌧️ 中雨', '⛈️ 大雨', '🌨️ 雪', '🌫️ 雾'];
        const randomWeather = weatherList[Math.floor(Math.random() * weatherList.length)];
        this.setData({ weather: randomWeather });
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
    goToBasicData: function() { this.closeDrawer(); wx.navigateTo({ url: '/pkg-system/pages/basic-data/index' }); },
    goToSettings: function() { this.closeDrawer(); wx.navigateTo({ url: '/pages/mine/settings' }); },
    goToHelp: function() { this.closeDrawer(); wx.showToast({ title: '帮助中心功能开发中', icon: 'none' }); },
    onLogout: function() {
        this.closeDrawer();
        wx.showModal({ title: '确认退出', content: '确定要退出登录吗？',
            success: (res) => {
                if (res.confirm) {
                    // 只清除登录信息，保留记住密码
                    wx.removeStorageSync('token');
                    wx.removeStorageSync('userInfo');
                    wx.removeStorageSync('tenantId');
                    // 调用app的logout清除globalData
                    var app = getApp();
                    app.logout();
                    wx.reLaunch({ url: '/pages/login/index' });
                }
            }
        });
    },
    onCardTap: function(e) {
        const type = e.currentTarget.dataset.type;
        const urls = { sales: '/pkg-sales/pages/sales/list', purchase: '/pkg-purchase/pages/purchase/list', inventory: '/pkg-inventory/pages/inventory/index', approval: '/pkg-finance/pages/approval/list' };
        wx.navigateTo({ url: urls[type] });
    },
    onTypeTap: function() {
        this.setData({ showTypeFilter: true });
    },
    onTypeSelect: function(e) {
        const type = e.detail.type;
        const labels = {
            'all': '全部类型',
            'PURCHASE': '采购',
            'SALES': '销售',
            'PROCUREMENT_REQUEST': '请购单',
            'TRANSFER': '调拨',
            'RECEIPT': '收款',
            'PAYMENT': '付款'
        };
        this.setData({ filterType: type, typeLabel: labels[type] || type, showTypeFilter: false });
        this.loadOrders();
    },
    onTypeFilterClose: function() {
        this.setData({ showTypeFilter: false });
    },
    onStatusTap: function() {
        const self = this;
        wx.showActionSheet({ itemList: ['全部状态', '草稿', '已提交', '已审批', '已拒绝', '已取消'],
            success: function(res) {
                // DRAFT/CONFIRMED/APPROVED/REJECTED/CANCELLED
                const statuses = ['all', 'DRAFT', 'CONFIRMED', 'APPROVED', 'REJECTED', 'CANCELLED'];
                const labels = ['全部状态', '草稿', '已提交', '已审批', '已拒绝', '已取消'];
                self.setData({ filterStatus: statuses[res.tapIndex], statusLabel: labels[res.tapIndex] });
                self.loadOrders();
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
                // TODO: 后端支持时间范围后改为后端筛选
                // 目前仍使用前端筛选
                self.updateFilteredOrders();
            }
        });
    },
    onOrderTap: function(e) {
        const { id, type } = e.currentTarget.dataset;
        let url = '/pkg-purchase/pages/purchase/detail';
        if (type === 'SALES') url = '/pkg-sales/pages/sales/detail';
        else if (type === 'PROCUREMENT_REQUEST') url = '/pkg-purchase/pages/procurement-request/detail';
        else if (type === 'TRANSFER') url = '/pkg-system/pages/transfer/list';
        wx.navigateTo({ url: url + '?id=' + id });
    },
});