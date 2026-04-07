"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 供应商管理页面
 */
const api_1 = require("../../services/api");
Page({
    data: {
        list: [],
        total: 0,
        page: 1,
        pageSize: 20,
        loading: false,
        keyword: '',
    },
    onLoad() {
        this.loadData();
    },
    onShow() { },
    onPullDownRefresh() {
        this.setData({ page: 1, list: [] });
        this.loadData();
        wx.stopPullDownRefresh();
    },
    async loadData() {
        const { page, pageSize, keyword } = this.data;
        this.setData({ loading: true });
        try {
            const result = await (0, api_1.getSupplierList)({ page, pageSize, keyword: keyword || undefined });
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                total: result.total,
            });
        }
        catch (error) {
            console.error('Failed to load suppliers:', error);
            this.setData({
                list: [
                    { id: 1, supplierCode: 'SUP001', supplierName: '苹果供应商', contactName: '张经理', contactMobile: '13800138001', status: 1 },
                ],
                total: 1,
            });
        }
        finally {
            this.setData({ loading: false });
        }
    },
    onSearch(e) {
        const { value } = e.detail;
        this.setData({ keyword: value, page: 1, list: [] });
        this.loadData();
    },
    onItemTap(e) {
        wx.showToast({ title: '详情页开发中', icon: 'none' });
    },
    onLoadMore() {
        if (this.data.loading || this.data.list.length >= this.data.total)
            return;
        this.setData({ page: this.data.page + 1 });
        this.loadData();
    },
});
