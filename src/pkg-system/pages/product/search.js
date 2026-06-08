"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 商品查询页面
 */
const api_1 = require('../../../services/api');
Page({
    data: {
        categoryTree: [],
        selectedCategory: null,
        showCategoryPicker: false,
        list: [],
        total: 0,
        page: 1,
        pageSize: 20,
        loading: false,
        keyword: '',
    },
    onLoad() {
        this.loadCategory();
        this.loadProducts();
    },
    onShow() {},
    loadCategory() {
        const self = this;
        (0, api_1.getCategoryTree)().then(res => {
            self.setData({ categoryTree: res || [] });
        }).catch(err => {
            console.error('加载分类失败', err);
        });
    },
    loadProducts() {
        const self = this;
        self.setData({ loading: true });
        const { keyword, selectedCategory, page, pageSize } = self.data;

        const params = { page, pageSize };
        if (keyword) {
            params.keyword = keyword;
        }
        if (selectedCategory && selectedCategory.id) {
            params.keyword = (params.keyword || '') + ' ' + selectedCategory.label;
        }

        (0, api_1.getProductList)(params).then(res => {
            self.setData({
                list: res.records || [],
                total: res.total || 0,
                loading: false
            });
        }).catch(err => {
            console.error('加载商品失败', err);
            self.setData({ loading: false });
        });
    },
    onPullDownRefresh() {
        this.setData({ page: 1, list: [], refreshing: true });
        this.loadProducts();
        setTimeout(() => {
            this.setData({ refreshing: false });
            wx.stopPullDownRefresh();
        }, 500);
    },
    onSearch(e) {
        const { value } = e.detail;
        this.setData({ keyword: value, page: 1 });
        this.loadProducts();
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
            page: 1
        });
        this.loadProducts();
    },
    onCategoryCancel() {
        this.setData({ showCategoryPicker: false });
    },
    onItemTap(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pkg-system/pages/product/detail?id=' + id });
    },
    onLoadMore() {
        if (this.data.loading) return;
        const { page, pageSize, total, list } = this.data;
        if (list.length >= total) return;
        this.setData({ page: page + 1 });
        this.loadProducts();
    },
});
