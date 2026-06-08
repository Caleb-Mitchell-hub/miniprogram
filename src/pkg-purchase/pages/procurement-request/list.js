"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
const index_1 = require('../../../utils/index');
Page({
    data: {
        loading: false,
        refreshing: false,
        page: 1,
        pageSize: 20,
        total: 0,
        list: [],
        // 搜索和筛选
        orderNo: '',
        dateLabel: '请选择',
        dateValue: '',
        // 状态列表
        statusList: ['全部', '草稿', '待审批', '已通过', '已转采购', '已拒绝'],
        statusValues: ['', 'DRAFT', 'SUBMITTED', 'APPROVED', 'CONVERTED', 'REJECTED'],
        statusIndex: 0,
        statusLabel: '全部',
        statusValue: '',
    },

    onLoad: function() {
        this.loadData();
    },

    onPullDownRefresh: function() {
        this.setData({ page: 1, list: [], refreshing: true });
        this.loadData();
        wx.stopPullDownRefresh();
    },

    onReachBottom: function() {
        if (this.data.loading || this.data.list.length >= this.data.total) return;
        this.setData({ page: this.data.page + 1 });
        this.loadData();
    },

    loadData: function() {
        var self = this;
        this.setData({ loading: true });
        var params = {
            page: this.data.page,
            pageSize: this.data.pageSize,
        };
        if (this.data.statusValue) {
            params.status = this.data.statusValue;
        }
        if (this.data.orderNo) {
            params.requisitionNo = this.data.orderNo;
        }
        if (this.data.dateValue) {
            params.startDate = this.data.dateValue;
            params.endDate = this.data.dateValue;
        }
        api_1.getProcurementRequestList(params).then(function(res) {
            var records = res.records || [];
            var list = records.map(function(item) {
                var statusMap = {
                    'DRAFT': '草稿',
                    'SUBMITTED': '待审批',
                    'APPROVED': '已通过',
                    'CONVERTED': '已转采购',
                    'REJECTED': '已拒绝'
                };
                return {
                    id: item.id,
                    requestNo: item.requisitionNo || item.requestNo || '',
                    applicantName: item.applicantName || '',
                    expectedDate: item.expectedDate || '',
                    createdAt: index_1.formatDate(new Date(item.createdAt)) || '',
                    totalAmount: item.budgetAmount || 0,
                    status: item.status || '',
                    statusName: statusMap[item.status] || item.status || '',
                    purchaseOrderNo: item.purchaseOrderNo || '',
                };
            });
            var newList = self.data.page === 1 ? list : self.data.list.concat(list);
            self.setData({
                list: newList,
                total: res.total || 0,
                loading: false,
                refreshing: false,
            });
        }).catch(function(err) {
            console.error('加载请购单失败', err);
            self.setData({ loading: false, refreshing: false });
        });
    },

    onStatusChange: function(e) {
        var index = e.detail.value;
        this.setData({
            statusIndex: index,
            statusLabel: this.data.statusList[index],
            statusValue: this.data.statusValues[index],
        });
    },

    onOrderNoInput: function(e) {
        this.setData({ orderNo: e.detail.value });
    },

    onDateChange: function(e) {
        var date = e.detail.value;
        this.setData({
            dateLabel: date,
            dateValue: date,
        });
    },

    onSearch: function() {
        this.setData({ page: 1, list: [] });
        this.loadData();
    },

    onReset: function() {
        this.setData({
            orderNo: '',
            statusIndex: 0,
            statusLabel: '全部',
            statusValue: '',
            dateLabel: '请选择',
            dateValue: '',
            page: 1,
            list: [],
        });
        this.loadData();
    },

    onItemTap: function(e) {
        var id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-purchase/pages/procurement-request/detail?id=' + id });
    },

    onAdd: function() {
        wx.navigateTo({ url: '/pkg-purchase/pages/procurement-request/create' });
    },

    onEdit: function(e) {
        var id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-purchase/pages/procurement-request/create?id=' + id });
    },

    onDelete: function(e) {
        var id = e.currentTarget.dataset.id;
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这条请购单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showToast({ title: '删除功能开发中', icon: 'none' });
                }
            }
        });
    },
});