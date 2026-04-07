"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        statusIndex: 0,
        statusLabel: '全部',
        statusValue: '',
        orderNo: '',
        dateLabel: '请选择',
        dateValue: '',
        customerName: '',
        amountMin: '',
        amountMax: '',
        // 状态列表（与状态值对应）
        statusList: ['全部', '草稿', '已提交', '已审核', '已驳回', '已取消'],
        statusValues: ['', 'DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CANCELLED'],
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
        var self = this;
        this.setData({ loading: true });

        // TODO: 后端对接后调用真实 API
        // GET /api/sales/order/list?status=xxx&keyword=xxx
        // wx.request({
        //     url: '/api/sales/order/list',
        //     data: {
        //         status: self.data.statusValue,
        //         keyword: self.data.orderNo,
        //         customerName: self.data.customerName
        //     },
        //     success: function(res) {
        //         if (res.data.code === 0) {
        //             self.setData({ orderList: res.data.data.list || [] });
        //         }
        //     },
        //     complete: function() {
        //         self.setData({ loading: false });
        //     }
        // });

        // 模拟数据（使用统一的状态值）
        var mockList = [
            { id: 1, orderNo: 'SO20260401001', customerName: '某某商贸公司', warehouseName: '深圳仓库', createdAt: '2026-04-01 09:15', totalAmount: '28,000', status: 'DRAFT', statusName: '草稿' },
            { id: 2, orderNo: 'SO20260401002', customerName: '深圳科技公司', warehouseName: '广州仓库', createdAt: '2026-04-01 08:30', totalAmount: '45,000', status: 'SUBMITTED', statusName: '已提交' },
            { id: 3, orderNo: 'SO20260331003', customerName: '广州贸易行', warehouseName: '东莞仓库', createdAt: '2026-03-31 14:00', totalAmount: '36,000', status: 'APPROVED', statusName: '已审核' },
            { id: 4, orderNo: 'SO20260331004', customerName: '东莞实业', warehouseName: '深圳仓库', createdAt: '2026-03-31 10:30', totalAmount: '22,000', status: 'APPROVED', statusName: '已审核' },
            { id: 5, orderNo: 'SO20260330005', customerName: '珠海公司', warehouseName: '广州仓库', createdAt: '2026-03-30 16:00', totalAmount: '18,000', status: 'REJECTED', statusName: '已驳回' },
        ];

        setTimeout(function() {
            self.setData({ orderList: mockList, loading: false });
        }, 300);
    },
    onStatusChange: function(e) {
        var index = e.detail.value;
        this.setData({
            statusIndex: index,
            statusLabel: this.data.statusList[index],
            statusValue: this.data.statusValues[index]
        });
    },
    onOrderNoInput: function(e) { this.setData({ orderNo: e.detail.value }); },
    onDateChange: function(e) { this.setData({ dateLabel: e.detail.value, dateValue: e.detail.value }); },
    onCustomerInput: function(e) { this.setData({ customerName: e.detail.value }); },
    onAmountMinInput: function(e) { this.setData({ amountMin: e.detail.value }); },
    onAmountMaxInput: function(e) { this.setData({ amountMax: e.detail.value }); },
    onReset: function() {
        this.setData({
            statusIndex: 0, statusLabel: '全部', statusValue: '',
            orderNo: '', dateLabel: '请选择', dateValue: '',
            customerName: '', amountMin: '', amountMax: ''
        });
        this.loadOrders();
    },
    onSearch: function() {
        // TODO: 后端对接后调用真实 API
        wx.showToast({ title: '搜索中...', icon: 'loading' });
        setTimeout(function() { wx.showToast({ title: '搜索完成', icon: 'success' }); }, 500);
    },
    onOrderTap: function(e) {
        var id = e.currentTarget.dataset.id;
        var status = e.currentTarget.dataset.status;
        wx.navigateTo({ url: '/pages/sales/detail?id=' + id + '&status=' + status });
    },
    onEdit: function(e) {
        var id = e.currentTarget.dataset.id;
        var status = e.currentTarget.dataset.status;
        // 只有草稿状态才能编辑
        if (status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({ url: '/pages/sales/create?id=' + id });
    },
    onDelete: function(e) {
        var self = this;
        var id = e.currentTarget.dataset.id;
        var status = e.currentTarget.dataset.status;

        // 只有草稿状态才能删除
        if (status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能删除', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔销售订单吗？删除后不可恢复。',
            success: function(res) {
                if (res.confirm) {
                    // TODO: 后端对接后调用真实 API
                    // DELETE /api/sales/order/{id}
                    wx.showToast({ title: '删除成功', icon: 'success' });
                    self.loadOrders();
                }
            }
        });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pages/sales/create' });
    },
    // TODO: 取消订单功能需要后端 API 支持
    // onCancel: function(e) {
    //     wx.request({
    //         url: '/api/sales/order/' + id + '/cancel',
    //         method: 'POST',
    //         success: function(res) {}
    //     });
    // },
});
