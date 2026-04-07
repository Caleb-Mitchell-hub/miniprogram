"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 商品查询页面
 */
// const api_1 = require("../../services/api");
Page({
    data: {
        categoryTree: [
            { id: 1, label: '手机', children: [] },
            { id: 2, label: '电脑', children: [] },
            { id: 3, label: '配件', children: [] },
        ],
        selectedCategory: null,
        showCategoryPicker: false,
        list: [
            { id: 1, productCode: 'P001', productName: 'iPhone 15 Pro', categoryName: '手机', brand: 'Apple', unit: '台', status: 1, imageUrl: '' },
            { id: 2, productCode: 'P002', productName: '小米14', categoryName: '手机', brand: '小米', unit: '台', status: 1, imageUrl: '' },
            { id: 3, productCode: 'P003', productName: 'MacBook Pro', categoryName: '电脑', brand: 'Apple', unit: '台', status: 1, imageUrl: '' },
            { id: 4, productCode: 'P004', productName: 'AirPods Pro', categoryName: '配件', brand: 'Apple', unit: '个', status: 1, imageUrl: '' },
        ],
        total: 4,
        page: 1,
        pageSize: 20,
        loading: false,
        keyword: '',
    },
    onLoad() {},
    onShow() {},
    onPullDownRefresh() {
        this.setData({ page: 1, list: [], refreshing: true });
        setTimeout(() => {
            this.setData({ refreshing: false });
            wx.stopPullDownRefresh();
        }, 500);
    },
    onSearch(e) {
        const { value } = e.detail;
        this.setData({ keyword: value, page: 1 });
        // 模拟搜索
        wx.showToast({ title: '搜索功能开发中', icon: 'none' });
    },
    onCategoryTap() {
        this.setData({ showCategoryPicker: true });
    },
    onCategoryChange(e) {
        const index = e.detail.value;
        const category = this.data.categoryTree[index];
        this.setData({
            selectedCategory: category,
            showCategoryPicker: false,
        });
    },
    onCategoryCancel() {
        this.setData({ showCategoryPicker: false });
    },
    onItemTap(e) {
        const { id } = e.currentTarget.dataset;
        wx.showToast({ title: '商品详情开发中', icon: 'none' });
    },
    onLoadMore() {
        // 模拟数据不需要加载更多
    },
});
