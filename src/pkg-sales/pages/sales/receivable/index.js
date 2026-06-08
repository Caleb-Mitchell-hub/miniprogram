"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        dateLabel: '请选择',
        dateValue: '',
        customerName: '',
        soNo: '',
        receivableNo: '',
        amountMin: '',
        amountMax: '',
        receivableList: [],
        loading: false,
    },
    onLoad: function() {
        this.loadReceivables();
    },
    onShow: function() {
        this.loadReceivables();
    },
    loadReceivables: function() {
        const mockList = [
            { id: 1, receivableNo: 'AR20260401001', soNo: 'SO20260401003', customerName: '广州贸易行', createdAt: '2026-03-31 15:00', amount: '36,000', status: 'APPROVED', statusName: '已审核', hasAttachment: true },
            { id: 2, receivableNo: 'AR20260401002', soNo: 'SO20260401004', customerName: '东莞实业', createdAt: '2026-03-31 11:30', amount: '22,000', status: 'PENDING', statusName: '审批中', hasAttachment: true },
            { id: 3, receivableNo: 'AR20260330003', soNo: 'SO20260330005', customerName: '珠海公司', createdAt: '2026-03-30 17:00', amount: '18,000', status: 'APPROVED', statusName: '已审核', hasAttachment: false },
        ];
        this.setData({ receivableList: mockList });
    },
    onDateChange: function(e) { this.setData({ dateLabel: e.detail.value, dateValue: e.detail.value }); },
    onCustomerInput: function(e) { this.setData({ customerName: e.detail.value }); },
    onSoNoInput: function(e) { this.setData({ soNo: e.detail.value }); },
    onReceivableNoInput: function(e) { this.setData({ receivableNo: e.detail.value }); },
    onAmountMinInput: function(e) { this.setData({ amountMin: e.detail.value }); },
    onAmountMaxInput: function(e) { this.setData({ amountMax: e.detail.value }); },
    onReset: function() {
        this.setData({ dateLabel: '请选择', dateValue: '', customerName: '', soNo: '', receivableNo: '', amountMin: '', amountMax: '' });
        this.loadReceivables();
    },
    onSearch: function() {
        wx.showToast({ title: '搜索中...', icon: 'loading' });
    },
    onOrderTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pkg-sales/pages/sales/receivable-detail?id=' + id });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pkg-sales/pages/sales/receivable-create' });
    },
});
