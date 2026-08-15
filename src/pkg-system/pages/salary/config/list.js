"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
Page({
    data: {
        configList: [],
        recordList: [],
        activeTab: 'config',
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
        this.loadConfig();
    },
    onShow() {},
    onTabChange(e) {
        const tab = e.currentTarget.dataset.tab;
        this.setData({ activeTab: tab, page: 1 });
        if (tab === 'config') this.loadConfig();
        else this.loadRecords();
    },
    async loadConfig() {
        this.setData({ loading: true });
        try {
            const result = await (0, api_1.getSalaryConfigList)({ page: 1, pageSize: 50 });
            this.setData({ configList: result.records || [], total: result.total || 0 });
        } catch (error) {
            console.error('加载工资配置失败', error);
            this.setData({ configList: [], total: 0 });
        } finally {
            this.setData({ loading: false });
        }
    },
    async loadRecords() {
        const { page, pageSize, keyword } = this.data;
        this.setData({ loading: true });
        try {
            const params = { page, pageSize };
            if (keyword) params.keyword = keyword;
            const result = await (0, api_1.getSalaryRecordList)(params);
            this.setData({
                recordList: page === 1 ? (result.records || []) : [...this.data.recordList, ...(result.records || [])],
                total: result.total || 0,
            });
        } catch (error) {
            console.error('加载工资记录失败', error);
            this.setData({ recordList: [], total: 0 });
        } finally {
            this.setData({ loading: false });
        }
    },
    onSearch(e) {
        this.setData({ keyword: e.detail.value, page: 1, recordList: [] });
        this.loadRecords();
    },
    onAddConfig() {
        wx.showModal({
            title: '新增工资配置',
            editable: true,
            placeholderText: '请输入配置名称',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.createSalaryConfig)({ configName: res.content }).then(() => {
                        wx.showToast({ title: '创建成功', icon: 'success' });
                        this.loadConfig();
                    }).catch(() => {
                        wx.showToast({ title: '创建失败', icon: 'none' });
                    });
                }
            }
        });
    },
    onEditConfig(e) {
        const { id } = e.currentTarget.dataset;
        const item = this.data.configList.find(i => i.id === id);
        wx.showModal({
            title: '编辑配置',
            editable: true,
            content: item?.configName || '',
            success: (res) => {
                if (res.confirm && res.content) {
                    (0, api_1.updateSalaryConfig)({ id, configName: res.content }).then(() => {
                        wx.showToast({ title: '更新成功', icon: 'success' });
                        this.loadConfig();
                    }).catch(() => {
                        wx.showToast({ title: '更新失败', icon: 'none' });
                    });
                }
            }
        });
    },
    onDeleteConfig(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除该工资配置吗？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.deleteSalaryConfig)(id);
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        this.loadConfig();
                    } catch (error) {
                        wx.showToast({ title: '删除失败', icon: 'none' });
                    }
                }
            }
        });
    },
    onGenerate() {
        wx.showModal({
            title: '生成工资',
            editable: true,
            placeholderText: '请输入月份（如 2026-06）',
            success: async (res) => {
                if (res.confirm && res.content) {
                    try {
                        await (0, api_1.generateSalaryRecord)({ salaryMonth: res.content });
                        wx.showToast({ title: '生成成功', icon: 'success' });
                        this.loadRecords();
                    } catch (error) {
                        wx.showToast({ title: '生成失败', icon: 'none' });
                    }
                }
            }
        });
    },
    onMarkPaid(e) {
        const { id } = e.currentTarget.dataset;
        wx.showModal({
            title: '确认发放',
            content: '确定标记为已发放？',
            success: async (res) => {
                if (res.confirm) {
                    try {
                        await (0, api_1.markSalaryPaid)(id);
                        wx.showToast({ title: '已发放', icon: 'success' });
                        this.loadRecords();
                    } catch (error) {
                        wx.showToast({ title: '操作失败', icon: 'none' });
                    }
                }
            }
        });
    },
    onLoadMore() {
        if (this.data.activeTab !== 'records') return;
        if (this.data.loading || this.data.recordList.length >= this.data.total) return;
        this.setData({ page: this.data.page + 1 });
        this.loadRecords();
    },
});
