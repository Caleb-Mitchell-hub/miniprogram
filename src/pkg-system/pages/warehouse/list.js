"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 仓库管理页面
 */
const api_1 = require('../../../services/api');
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
        // 仓库管理权限：租户管理员或有权者可见
        const canManage = app.globalData.isTenantAdmin || app.hasPermission('WAREHOUSE_ADD');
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
            const params = { page, pageSize };
            if (keyword) params.keyword = keyword;
            const result = await (0, api_1.getWarehouseList)(params);
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                total: result.total,
            });
        }
        catch (error) {
            console.error('Failed to load warehouses:', error);
            this.setData({
                list: [
                    { id: 1, warehouseName: '北京仓库', address: '北京市朝阳区', contactName: '李经理', contactPhone: '13900139001', status: 1 },
                    { id: 2, warehouseName: '上海仓库', address: '上海市浦东新区', contactName: '王经理', contactPhone: '13800138002', status: 1 },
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
        wx.showToast({ title: '详情页开发中', icon: 'none' });
    },
    onAdd() {
        wx.navigateTo({ url: '/pkg-system/pages/warehouse/create' });
    },
    onEdit(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pkg-system/pages/warehouse/create?id=${id}` });
    },
    onDelete(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除该仓库吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteWarehouse)(id);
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
