"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
Page({
    data: {
        list: [],
        allList: [],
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
        this.loadData();
        wx.stopPullDownRefresh();
    },
    async loadData() {
        this.setData({ loading: true });
        try {
            const result = await (0, api_1.getPermissionList)();
            // 后端返回全量数组
            const arr = Array.isArray(result) ? result : (result.records || []);
            this.setData({ allList: arr });
            this.applyFilter();
        } catch (error) {
            console.error('加载权限失败', error);
            this.setData({ allList: [], list: [] });
        } finally {
            this.setData({ loading: false });
        }
    },
    applyFilter() {
        const { allList, keyword } = this.data;
        if (!keyword) {
            this.setData({ list: allList });
        } else {
            const kw = keyword.toLowerCase();
            this.setData({
                list: allList.filter(item =>
                    (item.permName && item.permName.toLowerCase().includes(kw)) ||
                    (item.permCode && item.permCode.toLowerCase().includes(kw))
                )
            });
        }
    },
    onSearch(e) {
        this.setData({ keyword: e.detail.value });
        this.applyFilter();
    },
    onAdd() {
        wx.showModal({
            title: '新增权限',
            editable: true,
            placeholderText: '请输入权限码（如 SYSTEM_VIEW）',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.createPermission)({ permCode: res.content, permName: res.content }).then(() => {
                        wx.showToast({ title: '创建成功', icon: 'success' });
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
            title: '编辑权限',
            editable: true,
            content: item?.permCode || '',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.updatePermission)(id, { permCode: res.content }).then(() => {
                        wx.showToast({ title: '更新成功', icon: 'success' });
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
            content: '确定要删除该权限吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deletePermission)(id);
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        this.loadData();
                    } catch (error) {
                        wx.showToast({ title: '删除失败', icon: 'none' });
                    }
                }
            }
        });
    },
});
