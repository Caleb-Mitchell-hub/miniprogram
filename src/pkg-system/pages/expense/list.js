"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');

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
        statusList: ['全部状态', '草稿', '审批中', '已审核', '已驳回'],
        statusValues: ['', 'DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'],
        typeList: ['全部类型', '差旅费', '交通费', '业务招待费', '办公费', '其他'],
        typeValues: ['', 'TRAVEL', 'TRANSPORT', 'ENTERTAINMENT', 'OFFICE', 'OTHER'],
        orderList: [],
        loading: false,
        page: 1,
        pageSize: 20,
        total: 0,
    },
    onLoad: function() {
        this.loadOrders();
    },
    onShow: function() {
        this.loadOrders();
    },
    loadOrders: function() {
        const self = this;
        self.setData({ loading: true });
        const params = {
            page: self.data.page,
            pageSize: self.data.pageSize,
        };
        if (self.data.statusValue) params.status = self.data.statusValue;
        if (self.data.typeValue) params.expenseType = self.data.typeValue;
        if (self.data.keyword) params.keyword = self.data.keyword;
        api_1.getExpenseList(params).then(function(res) {
            const records = (res && res.records) || [];
            const typeMap = { TRAVEL: '差旅费', TRANSPORT: '交通费', ENTERTAINMENT: '业务招待费', OFFICE: '办公费', OTHER: '其他' };
            const statusMap = { DRAFT: '草稿', SUBMITTED: '审批中', APPROVED: '已审核', REJECTED: '已驳回' };
            const list = records.map(function(it) {
                return {
                    id: it.id,
                    orderNo: it.reimbursementNo || '',
                    expenseTypeName: typeMap[it.expenseType] || it.expenseType || '-',
                    creatorName: it.applicantName || '',
                    createdAt: it.createdAt || '',
                    amount: Number(it.amount || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
                    status: it.status || '',
                    statusName: statusMap[it.status] || it.status || '未知',
                };
            });
            self.setData({
                orderList: self.data.page === 1 ? list : self.data.orderList.concat(list),
                total: (res && res.total) || 0,
                loading: false,
            });
        }).catch(function(err) {
            console.error('加载报销单失败', err);
            self.setData({ loading: false });
            wx.showToast({ title: (err && err.message) || '加载失败', icon: 'none' });
        });
    },
    onStatusChange: function(e) {
        const index = e.detail.value;
        this.setData({
            statusIndex: index,
            statusLabel: this.data.statusList[index],
            statusValue: this.data.statusValues[index],
            page: 1, orderList: [],
        });
        this.loadOrders();
    },
    onTypeChange: function(e) {
        const index = e.detail.value;
        this.setData({
            typeIndex: index,
            typeLabel: this.data.typeList[index],
            typeValue: this.data.typeValues[index],
            page: 1, orderList: [],
        });
        this.loadOrders();
    },
    onDateChange: function(e) {
        this.setData({
            dateLabel: e.detail.value,
            dateValue: e.detail.value,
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
            page: 1, orderList: [],
        });
        this.loadOrders();
    },
    onSearch: function() {
        this.setData({ page: 1, orderList: [] });
        this.loadOrders();
    },
    onOrderTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pkg-system/pages/expense/detail/detail?id=' + id });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pkg-system/pages/expense/create' });
    },
    onReachBottom: function() {
        if (this.data.loading || this.data.orderList.length >= this.data.total) return;
        this.setData({ page: this.data.page + 1 });
        this.loadOrders();
    },
    onPullDownRefresh: function() {
        this.setData({ page: 1, orderList: [] });
        this.loadOrders();
        wx.stopPullDownRefresh();
    },
});
