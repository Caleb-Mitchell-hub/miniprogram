"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
Page({
    data: {
        list: [],
        total: 0,
        page: 1,
        pageSize: 20,
        loading: false,
        keyword: '',
        canManage: false,
    },
    onLoad() {
        const app = getApp();
        this.setData({ canManage: app.globalData.isTenantAdmin });
        this.loadData();
    },
    onShow() {},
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
            const result = await (0, api_1.getUserList)(params);
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...(result.records || [])],
                total: result.total || 0,
            });
        } catch (error) {
            console.error('加载用户失败', error);
            this.setData({ list: [], total: 0 });
        } finally {
            this.setData({ loading: false });
        }
    },
    onSearch(e) {
        this.setData({ keyword: e.detail.value, page: 1, list: [] });
        this.loadData();
    },
    onAdd() {
        wx.showModal({
            title: '新增用户',
            editable: true,
            placeholderText: '请输入用户名',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.createUser)({ username: res.content }).then(() => {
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
            title: '编辑用户',
            editable: true,
            content: item?.realName || item?.username || '',
            placeholderText: '请输入真实姓名',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.updateUser)(id, { realName: res.content }).then(() => {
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
    onResetPwd(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '重置密码',
            editable: true,
            placeholderText: '请输入新密码（至少6位）',
            success: async (res) => {
                if (res.confirm && res.content) {
                    try {
                        await (0, api_1.resetUserPassword)(id, res.content);
                        wx.showToast({ title: '密码已重置', icon: 'success' });
                    } catch (error) {
                        wx.showToast({ title: '重置失败', icon: 'none' });
                    }
                }
            }
        });
    },
    onDelete(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除该用户吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteUser)(id);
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
        if (this.data.loading || this.data.list.length >= this.data.total) return;
        this.setData({ page: this.data.page + 1 });
        this.loadData();
    },
});
