"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 公司管理页面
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
        isTenantAdmin: false,
    },
    onLoad() {
        const app = getApp();
        // 公司管理权限：租户管理员可管理
        const canManage = app.globalData.isTenantAdmin;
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
            const app = getApp();
            const tenantId = app.globalData.tenantId;
            // 如果是租户管理员，按租户获取公司列表
            if (tenantId) {
                const result = await (0, api_1.getCompaniesByTenant)(tenantId);
                this.setData({
                    list: result || [],
                    total: result?.length || 0,
                });
            } else {
                const result = await (0, api_1.getCompanyList)({ page, pageSize, keyword: keyword || undefined });
                this.setData({
                    list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                    total: result.total,
                });
            }
        }
        catch (error) {
            console.error('Failed to load companies:', error);
            this.setData({
                list: [
                    { id: 1, companyName: '北京分公司', companyCode: 'BJ001', contactName: '张总', contactPhone: '13900139001', status: 1 },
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
        wx.showToast({ title: '详情开发中', icon: 'none' });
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
            content: '确定要删除该公司吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteCompany)(id);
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
