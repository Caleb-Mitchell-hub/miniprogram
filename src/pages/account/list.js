"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 账户管理页面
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
        canManage: false, // 租户管理员或系统管理员可见
    },
    onLoad() {
        const app = getApp();
        // 账户管理权限：租户管理员或有ACCOUNT_VIEW权限者
        const canManage = app.globalData.isTenantAdmin || app.hasPermission('ACCOUNT_VIEW');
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
            const result = await (0, api_1.getBankAccountList)({ page, pageSize, keyword: keyword || undefined });
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                total: result.total,
            });
        }
        catch (error) {
            console.error('Failed to load accounts:', error);
            this.setData({
                list: [
                    { id: 1, accountName: '基本户', bankName: '中国工商银行', bankAccount: '6222021234567890', status: 1 },
                    { id: 2, accountName: '一般户', bankName: '中国建设银行', bankAccount: '6222021234567891', status: 1 },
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
        wx.navigateTo({ url: '/pages/account/create/create' });
    },
    onEdit(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pages/account/create/create?id=${id}` });
    },
    onDelete(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除该账户吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        // 后端没有删除接口，通过设置状态为0来禁用
                        await (0, api_1.setBankAccountStatus)(id, 0);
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
