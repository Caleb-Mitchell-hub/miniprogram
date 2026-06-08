"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
Page({
    data: {
        // 分页
        page: 1,
        pageSize: 10,
        total: 0,
        loading: false,
        refreshing: false,
        // 搜索条件
        statusIndex: 0,
        statusLabel: '全部',
        statusValue: '',
        orderNo: '',
        dateLabel: '请选择',
        dateValue: '',
        // 状态列表（与后端状态值对应）
        statusList: ['全部', '草稿', '已提交', '已审批', '已拒绝', '已取消'],
        statusValues: ['', 'DRAFT', 'CONFIRMED', 'APPROVED', 'REJECTED', 'CANCELLED'],
        // 供应商列表
        supplierList: [],
        supplierIndex: 0,
        supplierLabel: '全部',
        selectedSupplierId: null,
        // 仓库列表
        warehouseList: [],
        warehouseIndex: 0,
        warehouseLabel: '全部',
        selectedWarehouseId: null,
        // 订单列表
        orderList: [],
    },

    onLoad: function() {
        // 检查采购订单权限
        var app = getApp();
        if (!app.globalData.isTenantAdmin && !app.globalData.permissions.includes('PURCHASE_ORDER')) {
            wx.showToast({ title: '您没有采购订单权限', icon: 'none' });
            setTimeout(function() { wx.navigateBack(); }, 1500);
            return;
        }
        this.loadSuppliers();
        this.loadWarehouses();
        this.loadOrders();
    },

    onShow: function() {
        const pages = getCurrentPages();
        if (pages.length > 1) {
            const prevPage = pages[pages.length - 2];
            if (prevPage && prevPage.data.needRefresh) {
                this.setData({ page: 1, orderList: [] });
                this.loadOrders();
                prevPage.data.needRefresh = false;
            }
        }
    },

    onPullDownRefresh: function() {
        this.setData({ page: 1, orderList: [], refreshing: true });
        this.loadOrders();
    },

    onReachBottom: function() {
        if (this.data.loading || this.data.orderList.length >= this.data.total) {
            return;
        }
        this.setData({ page: this.data.page + 1 });
        this.loadOrders();
    },

    loadSuppliers: function() {
        const self = this;
        api_1.getSupplierList({ page: 1, pageSize: 100 }).then(function(res) {
            const list = [{ id: null, supplierName: '全部' }].concat(res.records || []);
            self.setData({ supplierList: list });
        }).catch(function(err) {
            console.error('加载供应商失败', err);
        });
    },

    loadWarehouses: function() {
        const self = this;
        api_1.getAllWarehouses().then(function(res) {
            const list = [{ id: null, warehouseName: '全部' }].concat(res || []);
            self.setData({ warehouseList: list });
        }).catch(function(err) {
            console.error('加载仓库失败', err);
        });
    },

    loadOrders: function() {
        const self = this;
        this.setData({ loading: true });
        const page = this.data.page;
        const pageSize = this.data.pageSize;
        const statusValue = this.data.statusValue;
        const orderNo = this.data.orderNo;
        const selectedSupplierId = this.data.selectedSupplierId;
        const selectedWarehouseId = this.data.selectedWarehouseId;
        const dateValue = this.data.dateValue;

        const params = {
            page: page,
            pageSize: pageSize,
        };

        if (statusValue) {
            params.status = [statusValue];
        }
        if (orderNo) {
            params.orderNo = orderNo;
        }
        if (selectedSupplierId) {
            params.supplierId = selectedSupplierId;
        }
        if (selectedWarehouseId) {
            params.warehouseId = selectedWarehouseId;
        }
        if (dateValue) {
            params.startDate = dateValue;
            params.endDate = dateValue;
        }

        api_1.getPurchaseOrderList(params).then(function(res) {
            const records = res.records || [];
            const statusMap = {
                'DRAFT': '草稿',
                'CONFIRMED': '已提交',
                'SUBMITTED': '已提交',
                'APPROVED': '已审核',
                'REJECTED': '已驳回',
                'CANCELLED': '已取消',
            };
            const list = records.map(function(item) {
                return Object.assign({}, item, {
                    totalAmount: item.totalAmount ? Number(item.totalAmount).toLocaleString('zh-CN') : '0',
                    statusName: item.statusName || statusMap[item.status] || item.status || '未知',
                });
            });

            const orderList = page === 1 ? list : self.data.orderList.concat(list);
            self.setData({
                orderList: orderList,
                total: res.total || 0,
                loading: false,
                refreshing: false,
            });
        }).catch(function(err) {
            console.error('加载采购订单失败', err);
            self.setData({ loading: false, refreshing: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onStatusChange: function(e) {
        const index = e.detail.value;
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
        this.setData({
            dateLabel: e.detail.value || '请选择',
            dateValue: e.detail.value,
        });
    },

    onSupplierChange: function(e) {
        const index = e.detail.value;
        const supplier = this.data.supplierList[index];
        this.setData({
            supplierIndex: index,
            supplierLabel: supplier.supplierName,
            selectedSupplierId: supplier.id,
        });
    },

    onWarehouseChange: function(e) {
        const index = e.detail.value;
        const warehouse = this.data.warehouseList[index];
        this.setData({
            warehouseIndex: index,
            warehouseLabel: warehouse.warehouseName,
            selectedWarehouseId: warehouse.id,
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
            supplierIndex: 0,
            supplierLabel: '全部',
            selectedSupplierId: null,
            warehouseIndex: 0,
            warehouseLabel: '全部',
            selectedWarehouseId: null,
            page: 1,
            orderList: [],
        });
        this.loadOrders();
    },

    onSearch: function() {
        this.setData({ page: 1, orderList: [] });
        this.loadOrders();
    },

    onOrderTap: function(e) {
        const id = e.currentTarget.dataset.id;
        console.log('点击订单, id:', id, 'dataset:', e.currentTarget.dataset);
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/detail?id=' + id });
    },

    onEdit: function(e) {
        const id = e.currentTarget.dataset.id;
        const status = e.currentTarget.dataset.status;
        // 只有草稿状态可以编辑
        if (status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/create?id=' + id });
    },

    onDelete: function(e) {
        const self = this;
        const id = e.currentTarget.dataset.id;
        const status = e.currentTarget.dataset.status;

        if (status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能删除', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔采购订单吗？删除后不可恢复。',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '删除中...' });
                    api_1.deletePurchaseOrder(id).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        self.setData({ page: 1, orderList: [] });
                        self.loadOrders();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '删除失败', icon: 'none' });
                    });
                }
            }
        });
    },

    onAdd: function() {
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/create' });
    },
});
