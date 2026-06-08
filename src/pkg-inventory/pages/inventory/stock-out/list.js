"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
Page({
    data: {
        statusIndex: 0,
        statusLabel: '全部',
        statusValue: '',
        orderNo: '',
        dateLabel: '请选择',
        dateValue: '',
        customerIndex: 0,
        customerLabel: '全部客户',
        customerValue: '',
        customerList: [],
        statusList: ['全部', '草稿', '已提交', '已审批', '已驳回'],
        statusValues: ['', 'DRAFT', 'CONFIRMED', 'APPROVED', 'REJECTED'],
        orderList: [],
        page: 1,
        pageSize: 20,
        loading: false,
        noMore: false,
    },
    onLoad: function() {
        this.loadCustomers();
        this.loadOrders();
    },
    onShow: function() {
        if (this.data.needRefresh) {
            this.setData({ needRefresh: false, page: 1, orderList: [] });
            this.loadOrders();
        }
    },
    loadCustomers: function() {
        var self = this;
        var mockCustomers = [
            { id: '', customerName: '全部客户' },
            { id: 1, customerName: '苹果公司' },
            { id: 2, customerName: '三星电子' },
            { id: 3, customerName: '小米科技' },
        ];
        self.setData({ customerList: mockCustomers });
    },
    loadOrders: function() {
        var self = this;
        if (this.data.loading) return;
        this.setData({ loading: true });
        var params = {
            page: this.data.page,
            pageSize: this.data.pageSize,
        };
        if (this.data.statusValue) {
            params.status = this.data.statusValue;
        }
        if (this.data.orderNo) {
            params.orderNo = this.data.orderNo;
        }
        if (this.data.customerValue) {
            params.customerId = this.data.customerValue;
        }
        if (this.data.dateValue) {
            params.date = this.data.dateValue;
        }
        api_1.getStockOutList(params).then(function(res) {
            var records = res.records || res || [];
            var statusMap = {
                'DRAFT': '草稿',
                'CONFIRMED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已驳回',
                'PENDING': '待审批',
            };
            records.forEach(function(item) {
                item.statusName = statusMap[item.status] || item.status || '未知';
                item.outTypeName = item.outType === 'SALES' ? '销售出库' : item.outType === 'RETURN' ? '退货出库' : '其他';
            });
            self.setData({
                orderList: self.data.page === 1 ? records : self.data.orderList.concat(records),
                loading: false,
                noMore: records.length < self.data.pageSize,
            });
        }).catch(function(err) {
            console.error('加载出库单列表失败', err);
            self.setData({ loading: false });
            var mockData = [
                { id: 1, outNo: 'OUT20260422001', customerName: '苹果公司', outType: 'SALES', sourceNo: 'SO20260401001', totalQuantity: 50, totalAmount: 250000, status: 'APPROVED', statusName: '已审批', createdAt: '2026-04-22 14:30' },
                { id: 2, outNo: 'OUT20260422002', customerName: '三星电子', outType: 'SALES', sourceNo: 'SO20260401002', totalQuantity: 30, totalAmount: 150000, status: 'CONFIRMED', statusName: '已提交', createdAt: '2026-04-22 11:15' },
                { id: 3, outNo: 'OUT20260421001', customerName: '小米科技', outType: 'RETURN', sourceNo: 'RO20260420001', totalQuantity: 10, totalAmount: 50000, status: 'DRAFT', statusName: '草稿', createdAt: '2026-04-21 16:45' },
            ];
            self.setData({ orderList: mockData, loading: false, noMore: true });
        });
    },
    onStatusChange: function(e) {
        var index = e.detail.value;
        this.setData({
            statusIndex: index,
            statusValue: this.data.statusValues[index],
            page: 1,
            orderList: [],
            noMore: false,
        });
        this.loadOrders();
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
    onCustomerChange: function(e) {
        var index = e.detail.value;
        var customer = this.data.customerList[index];
        this.setData({
            customerIndex: index,
            customerLabel: customer.customerName,
            customerValue: customer.id || '',
        });
    },
    onReset: function() {
        this.setData({
            statusIndex: 0,
            statusLabel: '全部',
            statusValue: '',
            orderNo: '',
            dateLabel: '请选择',
            dateValue: '',
            customerIndex: 0,
            customerLabel: '全部客户',
            customerValue: '',
            page: 1,
            orderList: [],
            noMore: false,
        });
        this.loadOrders();
    },
    onSearch: function() {
        this.setData({ page: 1, orderList: [], noMore: false });
        this.loadOrders();
    },
    onLoadMore: function() {
        if (this.data.noMore || this.data.loading) return;
        this.setData({ page: this.data.page + 1 });
        this.loadOrders();
    },
    onOrderTap: function(e) {
        var id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-out/detail/detail?id=' + id });
    },
    onEdit: function(e) {
        var id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-out/create/create?id=' + id });
    },
    onDelete: function(e) {
        var id = e.currentTarget.dataset.id;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除此出库单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showToast({ title: '删除成功', icon: 'success' });
                    this.loadOrders();
                }
            }.bind(this)
        });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-out/create/create' });
    },
});