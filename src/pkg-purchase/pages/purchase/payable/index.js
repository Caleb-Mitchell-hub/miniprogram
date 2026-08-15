"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        dateLabel: '请选择',
        dateValue: '',
        supplierName: '',
        poNo: '',
        payableNo: '',
        amountMin: '',
        amountMax: '',
        payableList: [],
        loading: false,
    },
    onLoad: function() {
        this.loadPayables();
    },
    onShow: function() {
        this.loadPayables();
    },
    loadPayables: function() {
        const mockList = [
            { id: 1, payableNo: 'AP20260401001', poNo: 'PO20260401003', supplierName: '华为供应商', createdAt: '2026-03-31 15:30', amount: '22,000', status: 'APPROVED', statusName: '已审核', hasAttachment: true },
            { id: 2, payableNo: 'AP20260401002', poNo: 'PO20260401004', supplierName: 'OPPO供应商', createdAt: '2026-03-31 12:00', amount: '18,000', status: 'PENDING', statusName: '审批中', hasAttachment: true },
            { id: 3, payableNo: 'AP20260330003', poNo: 'PO20260330005', supplierName: 'vivo供应商', createdAt: '2026-03-30 10:00', amount: '12,000', status: 'APPROVED', statusName: '已审核', hasAttachment: false },
        ];
        this.setData({ payableList: mockList });
    },
    onDateChange: function(e) {
        this.setData({ dateLabel: e.detail.value, dateValue: e.detail.value });
    },
    onSupplierInput: function(e) { this.setData({ supplierName: e.detail.value }); },
    onPoNoInput: function(e) { this.setData({ poNo: e.detail.value }); },
    onPayableNoInput: function(e) { this.setData({ payableNo: e.detail.value }); },
    onAmountMinInput: function(e) { this.setData({ amountMin: e.detail.value }); },
    onAmountMaxInput: function(e) { this.setData({ amountMax: e.detail.value }); },
    onReset: function() {
        this.setData({ dateLabel: '请选择', dateValue: '', supplierName: '', poNo: '', payableNo: '', amountMin: '', amountMax: '' });
        this.loadPayables();
    },
    onSearch: function() {
        wx.showToast({ title: '搜索中...', icon: 'loading' });
    },
    onOrderTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/payable-detail?id=' + id });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/payable-create' });
    },
});
