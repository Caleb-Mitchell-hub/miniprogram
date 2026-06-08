"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 供应商价格管理页面
 */
const api_1 = require('../../../../services/api');
Page({
    data: {
        list: [],
        total: 0,
        page: 1,
        pageSize: 20,
        loading: false,
        keyword: '',
        isTenantAdmin: false,
    },
    onLoad() {
        const app = getApp();
        const canManage = app.globalData.isTenantAdmin || app.hasPermission('SUPPLIER_EDIT');
        this.setData({ canManage });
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
            const result = await (0, api_1.getSupplierPriceList)({ page, pageSize });
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                total: result.total,
            });
        }
        catch (error) {
            console.error('Failed to load supplier prices:', error);
            // 使用模拟数据
            this.setData({
                list: [],
                total: 0,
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
    onAdd() {
        const list = this.data.list;
        if (!list || list.length === 0) {
            wx.showToast({ title: '请先添加供应商价格', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '新增价格',
            editable: true,
            placeholderText: '请输入价格信息',
            success: (res) => {
                if (res.confirm && res.content) {
                    wx.showToast({ title: '请使用供应商价格管理功能', icon: 'none' });
                }
            }
        });
    },
    onEdit(e) {
        const { id } = e.currentTarget.dataset;
        wx.showToast({ title: '编辑功能开发中', icon: 'none' });
    },
    onDelete(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除该价格吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteSupplierPrice)(id);
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        this.setData({ page: 1, list: [] });
                        this.loadData();
                    } catch (error) {
                        wx.showToast({ title: '删除失败', icon: 'none' });
                    }
                }
            }
        });
    },
    onLoadMore() {
        if (this.data.loading || this.data.list.length >= this.data.total)
            return;
        this.setData({ page: this.data.page + 1 });
        this.loadData();
    },
});
