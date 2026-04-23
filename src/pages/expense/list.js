"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        statusIndex: 0,
        statusLabel: '全部状态',
        statusValue: '',
        typeIndex: 0,
        typeLabel: '全部类型',
        typeValue: '',
        dateLabel: '请选择',
        dateValue: '',
        creatorName: '',
        amountMin: '',
        amountMax: '',
        statusList: ['全部状态', '已提交', '审批中', '已审核', '已驳回'],
        typeList: ['全部类型', '差旅费', '交通费', '业务招待费', '办公费', '其他'],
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
            { id: 1, orderNo: 'EX20260401001', expenseTypeName: '差旅费', creatorName: '张三', createdAt: '2026-04-01 10:30', amount: '3,500', status: 'SUBMITTED', statusName: '已提交', hasAttachment: true },
            { id: 2, orderNo: 'EX20260401002', expenseTypeName: '交通费', creatorName: '李四', createdAt: '2026-04-01 09:15', amount: '800', status: 'PENDING', statusName: '审批中', hasAttachment: true },
            { id: 3, orderNo: 'EX20260331003', expenseTypeName: '业务招待费', creatorName: '王五', createdAt: '2026-03-31 14:20', amount: '2,200', status: 'APPROVED', statusName: '已审核', hasAttachment: true },
            { id: 4, orderNo: 'EX20260331004', expenseTypeName: '办公费', creatorName: '赵六', createdAt: '2026-03-31 11:00', amount: '1,500', status: 'APPROVED', statusName: '已审核', hasAttachment: false },
            { id: 5, orderNo: 'EX20260330005', expenseTypeName: '其他', creatorName: '钱七', createdAt: '2026-03-30 16:45', amount: '500', status: 'REJECTED', statusName: '已驳回', hasAttachment: true },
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
    onTypeChange: function(e) {
        const index = e.detail.value;
        const labels = ['全部类型', '差旅费', '交通费', '业务招待费', '办公费', '其他'];
        const values = ['', 'TRAVEL', 'TRANSPORT', 'ENTERTAINMENT', 'OFFICE', 'OTHER'];
        this.setData({
            typeIndex: index,
            typeLabel: labels[index],
            typeValue: values[index]
        });
    },
    onDateChange: function(e) {
        this.setData({
            dateLabel: e.detail.value,
            dateValue: e.detail.value
        });
    },
    onCreatorInput: function(e) {
        this.setData({ creatorName: e.detail.value });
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
            typeIndex: 0,
            typeLabel: '全部类型',
            typeValue: '',
            dateLabel: '请选择',
            dateValue: '',
            creatorName: '',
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
        wx.navigateTo({ url: '/pages/expense/detail/detail?id=' + id + '&status=' + status });
    },
    onEdit: function(e) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pages/expense/create?id=' + id });
    },
    onDelete: function(e) {
        const id = e.currentTarget.dataset.id;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔报销单吗？删除后不可恢复。',
            success: (res) => {
                if (res.confirm) {
                    wx.showToast({ title: '删除成功', icon: 'success' });
                    this.loadOrders();
                }
            }
        });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pages/expense/create' });
    },
});
