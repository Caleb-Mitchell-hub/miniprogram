"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require("../../services/api");
Page({
    data: {
        // 统计数据
        stats: {
            todayOrders: 0,
            salesAmount: '0',
            lowStock: 0,
            pendingApproval: 0,
        },
        // 采购订单统计
        purchaseStats: {
            pendingCount: 0,
        },
        // 销售订单统计
        salesStats: {
            pendingCount: 0,
        },
        // 财务统计
        payableStats: {
            pendingCount: 0,
        },
        receivableStats: {
            pendingCount: 0,
        },
        // 请购单统计
        procurementStats: {
            pendingCount: 0,
        },
        // 审批统计
        approvalStats: {
            pendingCount: 0,
        },
        loading: false,

        // 权限配置：type -> 需要的权限码数组
        permissionConfig: {
            // 采购管理
            procurement_request_list: ['PURCHASE_ORDER'],
            purchase_list: ['PURCHASE_ORDER'],
            purchase_create: ['PURCHASE_ORDER'],
            purchase_payable: ['PURCHASE_ORDER'],
            // 销售管理
            sales_list: ['SALES_ORDER'],
            sales_create: ['SALES_ORDER'],
            sales_receivable: ['SALES_ORDER'],
            // 库存管理
            inventory: ['INVENTORY_VIEW'],
            inventory_in: ['INVENTORY_VIEW'],
            inventory_out: ['INVENTORY_VIEW'],
            transfer_list: ['INVENTORY_VIEW'],
            transfer_create: ['INVENTORY_VIEW'],
            product: ['INVENTORY_VIEW'],
            // 费用管理
            expense_list: ['FINANCE_ALL'],
            expense_transfer: ['FINANCE_ALL'],
            expense_create: ['FINANCE_ALL'],
            payment_list: ['FINANCE_ALL'],
            receipt_list: ['FINANCE_ALL'],
            // 数据中心
            report: ['REPORT_ALL'],
            approval: ['APPROVAL_ALL', 'APPROVAL_PENDING'],
            // 仓库管理
            warehouse_list: ['WAREHOUSE_ALL'],
            warehouse_create: ['WAREHOUSE_ALL'],
            // 账户管理
            account_list: ['ACCOUNT_ALL'],
            account_create: ['ACCOUNT_ALL'],
        },
    },

    onLoad: function() {
        var app = getApp();
        var self = this;
        // 如果权限还没加载，先等待加载完成
        if (!app.globalData.permissions || app.globalData.permissions.length === 0) {
            app.loadUserPermissions().then(function() {
                self.syncPermissions();
                self.loadData();
            });
        } else {
            self.syncPermissions();
            self.loadData();
        }
    },

    // 同步权限数据到data
    syncPermissions: function() {
        var app = getApp();
        var permissions = app.globalData.permissions || [];
        var isTenantAdmin = app.globalData.isTenantAdmin || false;
        console.log('business permissions:', permissions, 'isTenantAdmin:', isTenantAdmin);
        this.setData({
            isTenantAdmin: isTenantAdmin,
            permissions: permissions,
        });
    },

    // 检查是否有指定类型的权限
    hasPermission: function(type) {
        var app = getApp();
        var requiredPerms = this.data.permissionConfig[type];
        if (!requiredPerms) return true; // 没配置的默认显示
        if (app.globalData.isTenantAdmin) return true; // 管理员有所有权限
        return requiredPerms.some(function(perm) {
            return app.globalData.permissions.includes(perm);
        });
    },

    onShow: function() {
        // 更新权限数据
        this.syncPermissions();
        this.loadData();
    },

    // 加载所有统计数据
    loadData: function() {
        const self = this;
        this.setData({ loading: true });
        const today = new Date().toISOString().split('T')[0];
        Promise.all([
            // 今日订单：今日新增的所有单据（暂时用采购+销售列表模拟）
            api_1.getPurchaseOrderList({ page: 1, pageSize: 100 }),
            api_1.getSalesOrderList({ page: 1, pageSize: 100 }),
            // 获取首页统计数据（包含库存预警数量）
            api_1.getDashboardStats(),
            // 待审批：当前用户需要审批的单据数量
            api_1.getPendingApprovals({ page: 1, pageSize: 1 }),
        ]).then(function(results) {
            const [purchaseRes, salesRes, dashboardRes, approvalRes] = results;
            // 今日订单：采购+销售今日新增的单据
            var todayOrders = 0;
            var purchaseRecords = purchaseRes.records || [];
            var salesRecords = salesRes.records || [];
            var allRecords = purchaseRecords.concat(salesRecords);
            todayOrders = allRecords.filter(function(o) {
                return o.createdAt && o.createdAt.startsWith(today);
            }).length;
            // 销售额：审批通过的销售订单金额总和（需要前端统计allRecords中status为APPROVED的金额）
            var salesAmount = 0;
            salesRecords.forEach(function(o) {
                if (o.status === 'APPROVED') {
                    salesAmount += (o.totalAmount || 0);
                }
            });
            self.setData({
                purchaseStats: {
                    pendingCount: purchaseRes.total || 0,
                },
                salesStats: {
                    pendingCount: salesRes.total || 0,
                },
                payableStats: {
                    pendingCount: 0,
                },
                receivableStats: {
                    pendingCount: 0,
                },
                procurementStats: {
                    pendingCount: 0,
                },
                approvalStats: {
                    pendingCount: approvalRes.total || 0,
                },
                stats: {
                    todayOrders: todayOrders,
                    salesAmount: salesAmount > 0 ? Number(salesAmount).toLocaleString('zh-CN') : '0',
                    lowStock: dashboardRes.lowStockCount || 0,
                    pendingApproval: approvalRes.total || 0,
                },
                loading: false,
            });
        }).catch(function(err) {
            console.error('加载业务数据失败', err);
            self.setData({ loading: false });
        });
    },

    onItemTap: function(e) {
        const { type } = e.currentTarget.dataset;
        switch (type) {
            // ========== 采购管理 ==========
            case 'purchase_list':
                wx.navigateTo({ url: '/pages/purchase/list' });
                break;
            case 'purchase_create':
                wx.navigateTo({ url: '/pages/purchase/create' });
                break;
            case 'purchase_payable':
                wx.navigateTo({ url: '/pages/finance/payable/index' });
                break;
            case 'procurement_request_list':
                wx.navigateTo({ url: '/pages/procurement-request/list' });
                break;
            case 'procurement_request_create':
                wx.navigateTo({ url: '/pages/procurement-request/create' });
                break;

            // ========== 销售管理 ==========
            case 'sales_list':
                wx.navigateTo({ url: '/pages/sales/list' });
                break;
            case 'sales_create':
                wx.navigateTo({ url: '/pages/sales/create' });
                break;
            case 'sales_receivable':
                wx.navigateTo({ url: '/pages/finance/receivable/index' });
                break;

            // ========== 库存管理 ==========
            case 'inventory':
                wx.navigateTo({ url: '/pages/inventory/index' });
                break;
            case 'inventory_in':
                wx.navigateTo({ url: '/pages/inventory/stock-in/list' });
                break;
            case 'inventory_out':
                wx.navigateTo({ url: '/pages/inventory/stock-out/list' });
                break;
            case 'transfer_list':
                wx.navigateTo({ url: '/pages/transfer/list' });
                break;
            case 'transfer_create':
                wx.navigateTo({ url: '/pages/transfer/create' });
                break;
            case 'product':
                wx.navigateTo({ url: '/pages/product/search' });
                break;

            // ========== 费用管理 ==========
            case 'expense_list':
                wx.navigateTo({ url: '/pages/expense/list' });
                break;
            case 'expense_transfer':
                wx.navigateTo({ url: '/pages/finance/transfer/create' });
                break;
            case 'expense_create':
                wx.navigateTo({ url: '/pages/finance/transfer/index' });
                break;
            case 'payment_list':
                wx.navigateTo({ url: '/pages/finance/payment/index' });
                break;
            case 'receipt_list':
                wx.navigateTo({ url: '/pages/finance/receipt/index' });
                break;

            // ========== 数据中心 ==========
            case 'report':
                wx.navigateTo({ url: '/pages/report/center' });
                break;
            case 'approval':
                wx.navigateTo({ url: '/pages/approval/list' });
                break;

            // ========== 其他 ==========
            default:
                wx.showToast({ title: '功能开发中', icon: 'none' });
        }
    },

    onAIClick: function() {
        wx.showToast({ title: 'AI助手开发中，敬请期待', icon: 'none' });
    },
});
