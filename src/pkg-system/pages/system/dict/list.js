"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 数据字典管理页面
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
            const params = { page, pageSize };
            if (keyword) params.keyword = keyword;
            const result = await (0, api_1.getDictList)(params);
            this.setData({
                list: page === 1 ? (result.records || []) : [...this.data.list, ...result.records],
                total: result.total,
            });
        }
        catch (error) {
            console.error('Failed to load dicts:', error);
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
    onItemTap(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pkg-system/pages/system/dict/items?dictId=${id}` });
    },
    onAdd() {
        wx.showModal({
            title: '新增字典',
            editable: true,
            placeholderText: '请输入字典名称',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.createDict)({ dictName: res.content, dictCode: '', status: 1 }).then(() => {
                        wx.showToast({ title: '创建成功', icon: 'success' });
                        this.setData({ page: 1, list: [] });
                        this.loadData();
                    }).catch((err) => {
                        wx.showToast({ title: err.message || '创建失败', icon: 'none' });
                    });
                }
            }
        });
    },
    onEdit(e) {
        const { id } = e.currentTarget.dataset;
        const item = this.data.list.find(i => i.id === id);
        wx.showModal({
            title: '编辑字典',
            editable: true,
            content: item?.dictName || '',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.updateDict)(id, { dictName: res.content }).then(() => {
                        wx.showToast({ title: '更新成功', icon: 'success' });
                        this.setData({ page: 1, list: [] });
                        this.loadData();
                    }).catch((err) => {
                        wx.showToast({ title: err.message || '更新失败', icon: 'none' });
                    });
                }
            }
        });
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
