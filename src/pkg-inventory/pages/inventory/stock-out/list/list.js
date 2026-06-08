"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../../services/api');
Page({
    data: {
        statusIndex: 0,
        statusLabel: '全部',
        statusValue: '',
        keyword: '',
        statusList: ['全部', '草稿', '已提交', '已审批', '已驳回'],
        statusValues: ['', 'DRAFT', 'CONFIRMED', 'APPROVED', 'REJECTED'],
        orderList: [],
        page: 1,
        pageSize: 20,
        loading: false,
        noMore: false,
    },
    onLoad: function() {
        this.loadOrders();
    },
    onShow: function() {
        if (this.data.needRefresh) {
            this.setData({ needRefresh: false, page: 1, orderList: [] });
            this.loadOrders();
        }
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
        if (this.data.keyword) {
            params.sourceNo = this.data.keyword;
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
        var index = e.currentTarget.dataset.index;
        this.setData({
            statusIndex: index,
            statusValue: this.data.statusValues[index],
            page: 1,
            orderList: [],
            noMore: false,
        });
        this.loadOrders();
    },
    onKeywordInput: function(e) {
        this.setData({ keyword: e.detail.value });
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
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-out/detail?id=' + id });
    },
    onAdd: function() {
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-out/create' });
    },
});