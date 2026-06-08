"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 商品列表页
 */
const api_1 = require('../../../services/api');
Page({
    data: {
        list: [],
        total: 0,
        page: 1,
        pageSize: 10,
        keyword: '',
        loading: false,
        refreshing: false,
    },
    onLoad() {
        this.loadData();
    },
    onPullDownRefresh() {
        this.setData({ page: 1, list: [], refreshing: true });
        this.loadData().finally(() => {
            wx.stopPullDownRefresh();
            this.setData({ refreshing: false });
        });
    },
    async loadData() {
        const { page, pageSize, keyword, loading } = this.data;
        if (loading)
            return;
        this.setData({ loading: true });
        try {
            const result = await (0, api_1.getProductList)({ page, pageSize, keyword });
            const newList = (result.records || []).map((item) => ({
                id: item.id,
                productCode: item.productCode,
                productName: item.productName,
                categoryId: item.categoryId,
                categoryName: item.categoryName,
                brand: item.brand,
                unit: item.unit,
                status: item.status,
                imageUrl: item.imageUrl,
            }));
            this.setData({
                list: page === 1 ? newList : [...this.data.list, ...newList],
                total: result.total || 0,
            });
        }
        catch (error) {
            console.error('Failed to load products:', error);
            wx.showToast({ title: '加载失败', icon: 'none' });
            // 模拟数据
            this.setData({
                list: [
                    { id: 1, productCode: 'P001', productName: 'iPhone 15 Pro Max', categoryName: '手机', brand: 'Apple', unit: '台', status: 1, imageUrl: '' },
                    { id: 2, productCode: 'P002', productName: 'Mate 60 Pro', categoryName: '手机', brand: '华为', unit: '台', status: 1, imageUrl: '' },
                    { id: 3, productCode: 'P003', productName: '小米14 Ultra', categoryName: '手机', brand: '小米', unit: '台', status: 1, imageUrl: '' },
                    { id: 4, productCode: 'P004', productName: 'MacBook Pro 16"', categoryName: '电脑', brand: 'Apple', unit: '台', status: 0, imageUrl: '' },
                ],
                total: 4,
            });
        }
        finally {
            this.setData({ loading: false });
        }
    },
    onSearchInput(e) {
        this.setData({ keyword: e.detail.value });
    },
    onSearch(e) {
        const keyword = e.detail.value || this.data.keyword;
        this.setData({ keyword, page: 1, list: [] });
        this.loadData();
    },
    onClearSearch() {
        this.setData({ keyword: '', page: 1, list: [] });
        this.loadData();
    },
    onLoadMore() {
        const { page, total, loading } = this.data;
        if (loading || this.data.list.length >= total)
            return;
        this.setData({ page: page + 1 });
        this.loadData();
    },
    onAdd() {
        wx.navigateTo({ url: '/pkg-system/pages/product/detail' });
    },
    onItemTap(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pkg-system/pages/product/detail?id=${id}` });
    },
});
