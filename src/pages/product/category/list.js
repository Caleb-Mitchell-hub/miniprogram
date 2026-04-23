"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 商品分类管理页面
 */
const api_1 = require("../../../services/api");
Page({
    data: {
        treeData: [],
        loading: false,
        keyword: '',
        isTenantAdmin: false,
    },
    onLoad() {
        const app = getApp();
        const canManage = app.globalData.isTenantAdmin || app.hasPermission('PRODUCT_EDIT');
        this.setData({ canManage });
        this.loadData();
    },
    onShow() { },
    async loadData() {
        this.setData({ loading: true });
        try {
            const result = await (0, api_1.getCategoryTree)();
            this.setData({ treeData: result || [] });
        }
        catch (error) {
            console.error('Failed to load categories:', error);
            // mock数据
            this.setData({
                treeData: [
                    { id: 1, name: '电子产品', code: 'ELEC', children: [
                        { id: 11, name: '手机', code: 'PHONE' },
                        { id: 12, name: '电脑', code: 'PC' },
                    ]},
                    { id: 2, name: '办公用品', code: 'OFFICE', children: [] },
                ],
            });
        }
        finally {
            this.setData({ loading: false });
        }
    },
    onSearch(e) {
        const { value } = e.detail;
        this.setData({ keyword: value });
        this.loadData();
    },
    onItemTap(e) {
        // 展开/折叠等操作
    },
    onAdd() {
        wx.showModal({
            title: '新增分类',
            editable: true,
            placeholderText: '请输入分类名称',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.createCategory)({ name: res.content }).then(() => {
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
        const { id, name } = e.currentTarget.dataset;
        wx.showModal({
            title: '编辑分类',
            editable: true,
            content: name,
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.updateCategory)(id, { name: res.content }).then(() => {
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
            content: '确定要删除该分类吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteCategory)(id);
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
