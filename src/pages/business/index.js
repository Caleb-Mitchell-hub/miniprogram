"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {},
    onItemTap(e) {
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
    onAIClick() {
        wx.showToast({ title: 'AI助手开发中，敬请期待', icon: 'none' });
    },
});
