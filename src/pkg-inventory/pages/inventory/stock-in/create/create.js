"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../../services/api');
Page({
    data: {
        editId: null,
        inTypeList: [
            { value: 'PURCHASE', name: '采购入库' },
            { value: 'RETURN', name: '退货入库' },
            { value: 'TRANSFER', name: '调拨入库' },
            { value: 'OTHER', name: '其他' },
        ],
        warehouseList: [],
        formData: {
            inType: '',
            inTypeName: '',
            warehouseId: '',
            warehouseName: '',
            sourceNo: '',
            remark: '',
        },
        goodsList: [],
        totalAmount: 0,
    },
    onLoad: function(options) {
        if (options.id) {
            this.setData({ editId: Number(options.id) });
            wx.setNavigationBarTitle({ title: '编辑入库单' });
            this.loadOrderDetail(options.id);
        }
        this.loadWarehouses();
    },
    loadWarehouses: function() {
        var self = this;
        api_1.getAllWarehouses().then(function(res) {
            self.setData({ warehouseList: res || [] });
        }).catch(function(err) {
            console.error('加载仓库列表失败', err);
            // 模拟数据
            self.setData({
                warehouseList: [
                    { id: 1, warehouseName: '深圳仓库' },
                    { id: 2, warehouseName: '广州仓库' },
                    { id: 3, warehouseName: '东莞仓库' },
                ],
            });
        });
    },
    loadOrderDetail: function(id) {
        var self = this;
        api_1.getStockInDetail(id).then(function(order) {
            var inTypeMap = {
                'PURCHASE': '采购入库',
                'RETURN': '退货入库',
                'TRANSFER': '调拨入库',
                'OTHER': '其他',
            };
            self.setData({
                formData: {
                    inType: order.inType,
                    inTypeName: inTypeMap[order.inType] || order.inType,
                    warehouseId: order.warehouseId,
                    warehouseName: order.warehouseName,
                    sourceNo: order.sourceNo || '',
                    remark: order.remark || '',
                },
                goodsList: order.items || [],
            });
            self.calculateTotal();
        }).catch(function(err) {
            console.error('加载入库单详情失败', err);
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
    },
    onInTypeChange: function(e) {
        var index = e.detail.value;
        var item = this.data.inTypeList[index];
        this.setData({
            'formData.inType': item.value,
            'formData.inTypeName': item.name,
        });
    },
    onWarehouseChange: function(e) {
        var index = e.detail.value;
        var warehouse = this.data.warehouseList[index];
        this.setData({
            'formData.warehouseId': warehouse.id,
            'formData.warehouseName': warehouse.warehouseName,
        });
    },
    onSourceNoInput: function(e) {
        this.setData({ 'formData.sourceNo': e.detail.value });
    },
    onRemarkInput: function(e) {
        this.setData({ 'formData.remark': e.detail.value });
    },
    onAddGoods: function() {
        var self = this;
        wx.navigateTo({
            url: '/pkg-system/pages/product/search?mode=select&onSelect=selectGoods',
        });
        // 监听选择商品事件
        var pages = getCurrentPages();
        var currentPage = pages[pages.length - 1];
        if (currentPage) {
            currentPage.onSelectGoods = function(goods) {
                var list = self.data.goodsList.concat(goods);
                list.forEach(function(item) {
                    if (!item.amount) {
                        item.amount = (item.quantity || 0) * (item.costPrice || 0);
                    }
                });
                self.setData({ goodsList: list });
                self.calculateTotal();
            };
        }
    },
    onDeleteGoods: function(e) {
        var index = e.currentTarget.dataset.index;
        var list = this.data.goodsList;
        list.splice(index, 1);
        this.setData({ goodsList: list });
        this.calculateTotal();
    },
    onGoodsInput: function(e) {
        var index = e.currentTarget.dataset.index;
        var field = e.currentTarget.dataset.field;
        var value = e.detail.value;
        var list = this.data.goodsList;
        list[index][field] = parseFloat(value) || 0;
        list[index].amount = (list[index].quantity || 0) * (list[index].costPrice || 0);
        this.setData({ goodsList: list });
        this.calculateTotal();
    },
    calculateTotal: function() {
        var total = 0;
        this.data.goodsList.forEach(function(item) {
            total += (item.amount || 0);
        });
        this.setData({ totalAmount: total.toFixed(2) });
    },
    onSubmit: function() {
        var self = this;
        var formData = this.data.formData;
        if (!formData.inType) {
            wx.showToast({ title: '请选择入库类型', icon: 'none' }); return;
        }
        if (!formData.warehouseId) {
            wx.showToast({ title: '请选择仓库', icon: 'none' }); return;
        }
        if (this.data.goodsList.length === 0) {
            wx.showToast({ title: '请添加商品', icon: 'none' }); return;
        }
        var items = this.data.goodsList.map(function(item) {
            return {
                skuId: item.skuId || item.id,
                skuCode: item.skuCode,
                skuName: item.skuName || item.productName,
                specs: item.specs,
                unit: item.unit,
                quantity: item.quantity,
                costPrice: item.costPrice,
                amount: item.amount,
            };
        });
        var data = {
            inType: formData.inType,
            warehouseId: formData.warehouseId,
            sourceNo: formData.sourceNo,
            remark: formData.remark,
            items: items,
        };
        wx.showLoading({ title: '保存中...' });
        var promise = this.data.editId
            ? api_1.updateStockIn(this.data.editId, data)
            : api_1.createStockIn(data);
        promise.then(function(res) {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            wx.hideLoading();
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        });
    },
});