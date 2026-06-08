"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        warehouses: [
            { id: 1, name: '深圳仓库' },
            { id: 2, name: '广州仓库' },
            { id: 3, name: '东莞仓库' },
        ],
        selectedWarehouse: 1,
        scanList: [],
        totalQty: 0,
        totalAmount: 0,
    },
    onLoad: function () {},
    onScan: function () {
        var self = this;
        wx.scanCode({
            success: function (res) {
                var result = res.result || res.barCode || res.qrCode;
                var mockProduct = {
                    productName: 'iPhone 15 Pro',
                    skuCode: 'SKU' + Math.floor(Math.random() * 10000),
                    stock: Math.floor(Math.random() * 100),
                    price: 7999,
                    qty: 1
                };
                var list = self.data.scanList;
                list.push(mockProduct);
                self.calculateTotal();
                self.setData({ scanList: list });
                wx.showToast({ title: '扫描成功', icon: 'success' });
            },
            fail: function () {
                // 模拟扫码
                var mockProduct = {
                    productName: 'iPhone 15 Pro',
                    skuCode: 'SKU' + Math.floor(Math.random() * 10000),
                    stock: Math.floor(Math.random() * 100),
                    price: 7999,
                    qty: 1
                };
                var list = self.data.scanList;
                list.push(mockProduct);
                self.calculateTotal();
                self.setData({ scanList: list });
                wx.showToast({ title: '已添加商品', icon: 'success' });
            }
        });
    },
    onWarehouseSelect: function (e) {
        this.setData({ selectedWarehouse: e.currentTarget.dataset.id });
    },
    onQtyMinus: function (e) {
        var index = e.currentTarget.dataset.index;
        var list = this.data.scanList;
        if (list[index].qty > 1) {
            list[index].qty--;
            this.calculateTotal();
            this.setData({ scanList: list });
        }
    },
    onQtyPlus: function (e) {
        var index = e.currentTarget.dataset.index;
        var list = this.data.scanList;
        list[index].qty++;
        this.calculateTotal();
        this.setData({ scanList: list });
    },
    onQtyInput: function (e) {
        var index = e.currentTarget.dataset.index;
        var value = parseInt(e.detail.value) || 1;
        if (value < 1) value = 1;
        var list = this.data.scanList;
        list[index].qty = value;
        this.calculateTotal();
        this.setData({ scanList: list });
    },
    onDeleteItem: function (e) {
        var index = e.currentTarget.dataset.index;
        var list = this.data.scanList;
        list.splice(index, 1);
        this.calculateTotal();
        this.setData({ scanList: list });
    },
    calculateTotal: function () {
        var list = this.data.scanList;
        var totalQty = 0;
        var totalAmount = 0;
        for (var i = 0; i < list.length; i++) {
            totalQty += list[i].qty;
            totalAmount += list[i].price * list[i].qty;
        }
        this.setData({
            totalQty: totalQty,
            totalAmount: totalAmount.toLocaleString()
        });
    },
    onSubmit: function () {
        if (this.data.scanList.length === 0) {
            wx.showToast({ title: '请先扫描商品', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '确认入库',
            content: '确定要入库 ' + this.data.totalQty + ' 件商品吗？',
            success: function (res) {
                if (res.confirm) {
                    wx.showToast({ title: '入库成功', icon: 'success' });
                    setTimeout(function () {
                        wx.navigateBack();
                    }, 1500);
                }
            }
        });
    },
});
