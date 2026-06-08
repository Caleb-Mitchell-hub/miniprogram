"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        statusIndex: 0,
        statusLabel: '全部状态',
        statusValue: '',
        orderNo: '',
        dateLabel: '请选择',
        dateValue: '',
        warehouseName: '',
        amountMin: '',
        amountMax: '',
        statusList: ['全部状态', '已提交', '审批中', '已审核', '已驳回'],
        orderList: [],
        loading: false,
    },
    onLoad: function() {
        this.loadOrders();
    },
    onShow: function() {
        this.loadOrders();
    },
    loadOrders: function() {
        const mockList = [
            { id: 1, orderNo: 'TO20260401001', fromWarehouse: '深圳仓库', toWarehouse: '广州仓库', createdAt: '2026-04-01 10:30', totalAmount: '15,000', status: 'SUBMITTED', statusName: '已提交' },
            { id: 2, orderNo: 'TO20260401002', fromWarehouse: '广州仓库', toWarehouse: '东莞仓库', createdAt: '2026-04-01 09:15', totalAmount: '8,500', status: 'PENDING', statusName: '审批中' },
            { id: 3, orderNo: 'TO20260331003', fromWarehouse: '东莞仓库', toWarehouse: '深圳仓库', createdAt: '2026-03-31 14:20', totalAmount: '22,000', status: 'APPROVED', statusName: '已审核' },
            { id: 4, orderNo: 'TO20260331004', fromWarehouse: '深圳仓库', toWarehouse: '广州仓库', createdAt: '2026-03-31 11:00', totalAmount: '18,000', status: 'APPROVED', statusName: '已审核' },
            { id: 5, orderNo: 'TO20260330005', fromWarehouse: '广州仓库', toWarehouse: '东莞仓库', createdAt: '2026-03-30 16:45', totalAmount: '12,000', status: 'REJECTED', statusName: '已驳回' },
        ];
        this.setData({ orderList: mockList });
    },
    onStatusChange: function(e) {
        const index = e.detail.value;
        const labels = ['全部状态', '已提交', '审批中', '已审核', '已驳回'];
        const values = ['', 'SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'];
        this.setData({
            statusIndex: index,
            statusLabel: labels[index],
            statusValue: values[index]
        });
    },
    onOrderNoInput: function(e) {
        this.setData({ orderNo: e.detail.value });
    },
    onDateChange: function(e) {
        this.setData({
            dateLabel: e.detail.value,
            dateValue: e.detail.value
        });
    },
    onWarehouseInput: function(e) {
        this.setData({ warehouseName: e.detail.value });
    },
    onAmountMinInput: function(e) {
        this.setData({ amountMin: e.detail.value });
    },
    onAmountMaxInput: function(e) {
        this.setData({ amountMax: e.detail.value });
    },
    onReset: function() {
        this.setData({
            statusIndex: 0,
            statusLabel: '全部状态',
            statusValue: '',
            orderNo: '',
            dateLabel: '请选择',
            dateValue: '',
            warehouseName: '',
            amountMin: '',
            amountMax: '',
        });
        this.loadOrders();
    },
    onSearch: function() {
        wx.showToast({ title: '搜索中...', icon: 'loading' });
        setTimeout(() => {
            wx.showToast({ title: '搜索完成', icon: 'success' });
        }, 500);
    },
    onOrderTap: function(e) {
        const { id, status } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pkg-system/pages/transfer/detail/detail?id=' + id + '&status=' + status });
    },
    onEdit: function(e) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-system/pages/transfer/create?id=' + id });
    },
    onDelete: function(e) {
        const id = e.currentTarget.dataset.id;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔调拨订单吗？删除后不可恢复。',
            success: (res) => {
                if (res.confirm) {
                    wx.showToast({ title: '删除成功', icon: 'success' });
                    this.loadOrders();
                }
            }
        });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pkg-system/pages/transfer/create' });
    },
});
