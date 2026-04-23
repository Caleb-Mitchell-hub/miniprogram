"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 数据字典管理页面
 */
const api_1 = require("../../../services/api");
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
        const canManage = app.globalData.isTenantAdmin || app.hasPermission('DICT_EDIT');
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
            const result = await (0, api_1.getDictList)({ page, pageSize, keyword: keyword || undefined });
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                total: result.total,
            });
        }
        catch (error) {
            console.error('Failed to load dicts:', error);
            this.setData({
                list: [
                    { id: 1, dictName: '支付方式', dictCode: 'PAYMENT_METHOD', description: '订单支付方式' },
                    { id: 2, dictName: '结算方式', dictCode: 'SETTLEMENT_TYPE', description: '客户结算方式' },
                ],
                total: 2,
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
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pages/system/dict/items?dictId=${id}` });
    },
    onAdd() {
        wx.showToast({ title: '新增功能开发中', icon: 'none' });
    },
    onEdit(e) {
        const { id } = e.currentTarget.dataset;
        wx.showToast({ title: '编辑功能开发中', icon: 'none' });
    },
    onDelete(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除该字典吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteDict)(id);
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
