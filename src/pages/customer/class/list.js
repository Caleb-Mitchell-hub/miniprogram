"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 客户分类管理页面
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
        const canManage = app.globalData.isTenantAdmin || app.hasPermission('CUSTOMER_EDIT');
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
            const result = await (0, api_1.getCustomerClassList)({ page, pageSize, keyword: keyword || undefined });
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                total: result.total,
            });
        }
        catch (error) {
            console.error('Failed to load customer classes:', error);
            this.setData({
                list: [
                    { id: 1, className: '大客户' },
                    { id: 2, className: '普通客户' },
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
        wx.showToast({ title: '详情开发中', icon: 'none' });
    },
    onAdd() {
        wx.showModal({
            title: '新增分类',
            editable: true,
            placeholderText: '请输入分类名称',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.createCustomerClass)({ className: res.content }).then(() => {
                        wx.showToast({ title: '创建成功', icon: 'success' });
                        this.setData({ page: 1, list: [] });
                        this.loadData();
                    }).catch(() => {
                        wx.showToast({ title: '创建失败', icon: 'none' });
                    });
                }
            }
        });
    },
    onEdit(e) {
        const { id } = e.currentTarget.dataset;
        const item = this.data.list.find(i => i.id === id);
        wx.showModal({
            title: '编辑分类',
            editable: true,
            content: item?.className || '',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.updateCustomerClass)(id, { className: res.content }).then(() => {
                        wx.showToast({ title: '更新成功', icon: 'success' });
                        this.setData({ page: 1, list: [] });
                        this.loadData();
                    }).catch(() => {
                        wx.showToast({ title: '更新失败', icon: 'none' });
                    });
                }
            }
        });
    },
    onDelete(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除该分类吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteCustomerClass)(id);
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
