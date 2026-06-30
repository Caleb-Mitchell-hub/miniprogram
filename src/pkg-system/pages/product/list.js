"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 商品列表页 - Material You 风格
 * 支持 Tab 过滤 + 长按 ActionSheet + 乐观更新停用/启用
 */
const api_1 = require("../../../services/api");

const TAB_TO_STATUS = {
    all: undefined,
    enabled: 1,
    disabled: 0,
};

Page({
    data: {
        list: [],
        total: 0,
        page: 1,
        pageSize: 10,
        keyword: '',
        loading: false,
        refreshing: false,
        currentTab: 'enabled',
        actionSheetVisible: false,
        actionSheetName: '',
        actionSheetItems: [],
        activeId: null,
    },

    onLoad() {
        this.loadData();
    },

    onPullDownRefresh() {
        this.setData({ page: 1, list: [], refreshing: true });
        this.loadData().finally(() => {
            wx.stopPullDownRefresh();
            this.setData({ refreshing: false });
        });
    },

    async loadData() {
        const { page, pageSize, keyword, currentTab, loading } = this.data;
        if (loading) return;
        this.setData({ loading: true });
        try {
            const result = await (0, api_1.getProductList)({
                page,
                pageSize,
                keyword,
                status: TAB_TO_STATUS[currentTab],
            });
            const newList = (result.records || []).map((item) => ({
                id: item.id,
                productCode: item.productCode,
                productName: item.productName,
                categoryId: item.categoryId,
                categoryName: item.categoryName,
                brand: item.brand,
                unit: item.unit,
                status: item.status,
                imageUrl: item.imageUrl,
            }));
            this.setData({
                list: page === 1 ? newList : [...this.data.list, ...newList],
                total: result.total || 0,
            });
        } catch (error) {
            console.error('Failed to load products:', error);
            wx.showToast({ title: '加载失败', icon: 'none' });
            this.setData({ list: [], total: 0 });
        } finally {
            this.setData({ loading: false });
        }
    },

    onTabChange(e) {
        const tab = e.currentTarget.dataset.tab;
        if (tab === this.data.currentTab) return;
        this.setData({ currentTab: tab, page: 1, list: [] });
        this.loadData();
    },

    onSearchInput(e) {
        this.setData({ keyword: e.detail.value });
    },

    onSearch(e) {
        const keyword = e.detail.value || this.data.keyword;
        this.setData({ keyword, page: 1, list: [] });
        this.loadData();
    },

    onClearSearch() {
        this.setData({ keyword: '', page: 1, list: [] });
        this.loadData();
    },

    onLoadMore() {
        const { page, total, loading } = this.data;
        if (loading || this.data.list.length >= total) return;
        this.setData({ page: page + 1 });
        this.loadData();
    },

    onAdd() {
        wx.navigateTo({ url: '/pkg-system/pages/product/detail' });
    },

    onItemTap(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: `/pkg-system/pages/product/detail?id=${id}` });
    },

    onItemLongPress(e) {
        const { id, name, status } = e.currentTarget.dataset;
        wx.vibrateShort({ type: 'medium' });
        const items = [
            {
                key: status === 1 ? 'disable' : 'enable',
                type: 'normal',
                icon: status === 1 ? '⊘' : '✓',
                label: status === 1 ? '停用该商品' : '启用该商品',
            },
            { key: 'edit', type: 'normal', icon: '✎', label: '编辑' },
            { key: 'delete', type: 'danger', icon: '⊗', label: '删除' },
        ];
        this.setData({
            actionSheetVisible: true,
            actionSheetName: name,
            actionSheetItems: items,
            activeId: id,
        });
    },

    onActionSheetClose() {
        this.setData({ actionSheetVisible: false, activeId: null });
    },

    onActionItemTap(e) {
        const { key } = e.currentTarget.dataset;
        const { activeId } = this.data;
        this.onActionSheetClose();
        if (key === 'enable' || key === 'disable') {
            this.handleToggleStatus(activeId, key === 'enable' ? 1 : 0);
        } else if (key === 'edit') {
            wx.navigateTo({ url: `/pkg-system/pages/product/detail?id=${activeId}` });
        } else if (key === 'delete') {
            this.handleDelete(activeId);
        }
    },

    async handleToggleStatus(id, newStatus) {
        const oldList = this.data.list;
        // 乐观更新
        const list = oldList.map((it) => (it.id === id ? { ...it, status: newStatus } : it));
        this.setData({ list });
        try {
            await (0, api_1.updateProductStatus)(id, newStatus);
            wx.showToast({
                title: newStatus === 1 ? '已启用' : '已停用',
                icon: 'success',
                duration: 1500,
            });
            // 当前 Tab 可能不再包含此条：从列表中移除
            const currentStatus = TAB_TO_STATUS[this.data.currentTab];
            if (currentStatus !== undefined && currentStatus !== newStatus) {
                this.setData({ list: this.data.list.filter((it) => it.id !== id) });
            }
        } catch (error) {
            console.error('Toggle status failed:', error);
            wx.showToast({
                title: (error && error.message) || '操作失败',
                icon: 'none',
            });
            // 回滚
            this.setData({ list: oldList });
        }
    },

    handleDelete(id) {
        wx.showModal({
            title: '确认删除',
            content: '删除后无法恢复，确认删除该商品？',
            confirmColor: '#EF4444',
            success: async (res) => {
                if (!res.confirm) return;
                try {
                    await (0, api_1.deleteProduct)(id);
                    wx.showToast({ title: '已删除', icon: 'success', duration: 1500 });
                    this.setData({
                        list: this.data.list.filter((it) => it.id !== id),
                        total: Math.max(0, this.data.total - 1),
                    });
                } catch (error) {
                    console.error('Delete failed:', error);
                    wx.showToast({
                        title: (error && error.message) || '删除失败',
                        icon: 'none',
                        duration: 2500,
                    });
                }
            },
        });
    },
});
