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
        // 销售退货统计
        salesReturnStats: {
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
        loadError: false,
        hasVisibleModules: false,

        // 权限前缀配置：模块key -> 权限码前缀数组（用于模块显隐判断）
        MODULE_PREFIX_MAP: {
            'PURCHASE_ORDER': ['PURCHASE_ORDER', 'PURCHASE', 'PURCHASE_REQUISITION', 'SUPPLIER'], // 采购
            'SALES_ORDER': ['SALES_ORDER', 'SALES', 'CUSTOMER', 'SALES_RETURN'],                                  // 销售
            'INVENTORY': ['INVENTORY', 'STOCK_IN', 'STOCK_OUT', 'STOCK_TRANSFER', 'STOCK_CHECK', 'PRODUCT'], // 库存
            'FINANCE': ['FINANCE', 'PAYMENT', 'RECEIPT', 'TRANSFER', 'RECEIVABLE', 'PAYABLE', 'EXPENSE', 'ACCOUNT'], // 费用
            'REPORT': ['REPORT', 'INVENTORY_OVERVIEW'],                                          // 数据报表
            'APPROVAL': ['APPROVAL'],                                                            // 审批
        },

        // 权限配置：type -> 需要的权限码（精确对应数据库菜单码）
        permissionConfig: {
            // 采购管理
            procurement_request_list: ['PURCHASE_REQUISITION'],
            purchase_list: ['PURCHASE_ORDER'],
            purchase_payable: ['FINANCE_PAYABLE'],
            // 销售管理
            sales_list: ['SALES_ORDER'],
            sales_return_list: ['SALES_RETURN'],
            sales_receivable: ['FINANCE_RECEIVABLE'],
            // 库存管理
            inventory: ['INVENTORY'],
            inventory_in: ['STOCK_IN'],
            inventory_out: ['STOCK_OUT'],
            transfer_list: ['STOCK_TRANSFER'],
            product: ['PRODUCT'],
            // 费用管理
            payment_list: ['FINANCE_PAYMENT'],
            receipt_list: ['FINANCE_RECEIPT'],
            expense_transfer: ['FINANCE_TRANSFER'],   // 内部转账（列表+创建合并入口）
            // 数据中心
            report: ['REPORT'],
            approval: ['APPROVAL_PENDING'],
            // 仓库管理
            warehouse_list: ['WAREHOUSE'],
            // 账户管理
            account_list: ['ACCOUNT'],
        },
    },

    onLoad: function() {
        var app = getApp();
        var self = this;
        // 如果权限还没加载（从未加载过），先等待加载完成
        // 检查 globalData.permissions 是否为有效数组（有数据）
        var hasPermissions = Array.isArray(app.globalData.permissions) && app.globalData.permissions.length > 0;
        console.log('=== onLoad ===');
        console.log('hasPermissions:', hasPermissions);
        console.log('permissions length:', app.globalData.permissions?.length);
        if (!hasPermissions) {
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
        var moduleVisibility = this.computeModuleVisibility();
        this.setData({
            permissions: permissions,
            moduleVisibility: moduleVisibility,
            hasVisibleModules: Object.keys(moduleVisibility).some(function(key) { return moduleVisibility[key]; }),
        });
    },

    // 检查是否有指定类型的权限
    hasPermission: function(type) {
        var app = getApp();
        var requiredPerms = this.data.permissionConfig[type];
        if (!requiredPerms) return true; // 没配置的默认显示
        return requiredPerms.some(function(perm) {
            return app.globalData.permissions.includes(perm);
        });
    },

    // 检查是否有某模块的权限（基于权限码前缀匹配）
    hasModulePerm: function(moduleKey) {
        var app = getApp();
        var permissions = app.globalData.permissions || [];
        var prefixMap = this.data.MODULE_PREFIX_MAP;
        var prefixes = prefixMap ? prefixMap[moduleKey] : [moduleKey];
        var matched = false;
        for (var i = 0; i < permissions.length; i++) {
            var perm = permissions[i];
            for (var j = 0; j < prefixes.length; j++) {
                var prefix = prefixes[j];
                if (perm === prefix || perm.startsWith(prefix + '_')) {
                    matched = true;
                    break;
                }
            }
            if (matched) break;
        }
        return matched;
    },

    // 计算所有模块的显隐状态
    computeModuleVisibility: function() {
        var app = getApp();
        var permissions = app.globalData.permissions || [];
        var isTenantAdmin = app.globalData.isTenantAdmin;
        var permissionConfig = this.data.permissionConfig;
        var moduleVisibility = {};

        // 计算每个子项的显隐
        Object.keys(permissionConfig).forEach(function(type) {
            var requiredPerms = permissionConfig[type];
            if (!requiredPerms) {
                moduleVisibility[type] = true;
                return;
            }
            // 租户管理员拥有所有模块权限
            if (isTenantAdmin) {
                moduleVisibility[type] = true;
                return;
            }
            // 普通用户：精确匹配 或 前缀匹配（如拥有 PURCHASE_REQUISITION_VIEW 也算有 PURCHASE_REQUISITION 菜单权限）
            var hasAny = requiredPerms.some(function(requiredPerm) {
                // 精确匹配
                if (permissions.indexOf(requiredPerm) !== -1) return true;
                // 前缀匹配：用户拥有子权限如 PURCHASE_REQUISITION_VIEW
                return permissions.some(function(p) {
                    return p === requiredPerm || p.indexOf(requiredPerm + '_') === 0;
                });
            });
            moduleVisibility[type] = hasAny;
        });

        console.log('=== moduleVisibility ===', moduleVisibility);
        return moduleVisibility;
    },

    onShow: function() {
        // 更新权限数据
        this.syncPermissions();
        this.loadData();
    },

    // 加载所有统计数据
    loadData: function() {
        const self = this;
        this.setData({ loading: true, loadError: false });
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
                loadError: false,
            });
        }).catch(function(err) {
            console.error('加载业务数据失败', err);
            self.setData({ loading: false, loadError: true });
        });
    },

    retryLoadData: function() {
        this.loadData();
    },

    onItemTap: function(e) {
        const { type } = e.currentTarget.dataset;
        switch (type) {
            // ========== 采购管理 ==========
            case 'purchase_list':
                wx.navigateTo({ url: '/pkg-purchase/pages/purchase/list' });
                break;
            case 'purchase_create':
                wx.navigateTo({ url: '/pkg-purchase/pages/purchase/create' });
                break;
            case 'purchase_payable':
                wx.navigateTo({ url: '/pkg-finance/pages/finance/payable/index' });
                break;
            case 'procurement_request_list':
                wx.navigateTo({ url: '/pkg-purchase/pages/procurement-request/list' });
                break;
            case 'procurement_request_create':
                wx.navigateTo({ url: '/pkg-purchase/pages/procurement-request/create' });
                break;

            // ========== 销售管理 ==========
            case 'sales_list':
                wx.navigateTo({ url: '/pkg-sales/pages/sales/list' });
                break;
            case 'sales_create':
                wx.navigateTo({ url: '/pkg-sales/pages/sales/create' });
                break;
            case 'sales_return_list':
                wx.navigateTo({ url: '/pkg-sales/pages/sales-return/list' });
                break;
            case 'sales_receivable':
                wx.navigateTo({ url: '/pkg-finance/pages/finance/receivable/index' });
                break;

            // ========== 库存管理 ==========
            case 'inventory':
                wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
                break;
            case 'inventory_in':
                wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-in/list' });
                break;
            case 'inventory_out':
                wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-out/list' });
                break;
            case 'transfer_list':
                wx.navigateTo({ url: '/pkg-system/pages/transfer/list' });
                break;
            case 'transfer_create':
                wx.navigateTo({ url: '/pkg-system/pages/transfer/create' });
                break;
            case 'product':
                wx.navigateTo({ url: '/pkg-system/pages/product/search' });
                break;

            // ========== 费用管理 ==========
            case 'expense_list':
                wx.navigateTo({ url: '/pkg-system/pages/expense/list' });
                break;
            case 'expense_transfer':
                wx.navigateTo({ url: '/pkg-finance/pages/finance/transfer/index' });
                break;
            case 'payment_list':
                wx.navigateTo({ url: '/pkg-finance/pages/finance/payment/index' });
                break;
            case 'receipt_list':
                wx.navigateTo({ url: '/pkg-finance/pages/finance/receipt/index' });
                break;

            // ========== 数据中心 ==========
            case 'report':
                wx.navigateTo({ url: '/pkg-system/pages/report/center' });
                break;
            case 'approval':
                wx.navigateTo({ url: '/pkg-finance/pages/approval/list' });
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
