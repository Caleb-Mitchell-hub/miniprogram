"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 基础数据维护主页面
 */
Page({
    data: {},

    onItemTap(e) {
        const { type } = e.currentTarget.dataset;
        switch (type) {
            case 'product':
                wx.navigateTo({ url: '/pages/product/list' });
                break;
            case 'product_category':
                wx.navigateTo({ url: '/pages/product/category/list' });
                break;
            case 'customer':
                wx.navigateTo({ url: '/pages/customer/list' });
                break;
            case 'customer_class':
                wx.navigateTo({ url: '/pages/customer/class/list' });
                break;
            case 'supplier':
                wx.navigateTo({ url: '/pages/supplier/list' });
                break;
            case 'supplier_price':
                wx.navigateTo({ url: '/pages/supplier/price/list' });
                break;
            case 'warehouse':
                wx.navigateTo({ url: '/pages/warehouse/list' });
                break;
            case 'account':
                wx.navigateTo({ url: '/pages/account/list' });
                break;
            case 'dict':
                wx.navigateTo({ url: '/pages/system/dict/list' });
                break;
            case 'company':
                wx.navigateTo({ url: '/pages/company/list' });
                break;
            default:
                wx.showToast({ title: '功能开发中', icon: 'none' });
        }
    },
});
