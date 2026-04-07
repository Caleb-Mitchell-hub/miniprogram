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
        customer: '',
        scanList: [],
        totalQty: 0,
        totalAmount: 0,
    },
    onLoad: function () {},
    onScan: function () {
        var self = this;
        wx.scanCode({
            success: function (res) {
                var mockProduct = {
                    productName: 'iPhone 15 Pro',
                    skuCode: 'SKU' + Math.floor(Math.random() * 10000),
                    stock: Math.floor(Math.random() * 100) + 10,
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
                var mockProduct = {
                    productName: 'iPhone 15 Pro',
                    skuCode: 'SKU' + Math.floor(Math.random() * 10000),
                    stock: Math.floor(Math.random() * 100) + 10,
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
    onSelectCustomer: function () {
        var customers = ['某某商贸公司', '深圳科技公司', '广州贸易行', '东莞实业'];
        var self = this;
        wx.showActionSheet({
            itemList: customers,
            success: function (res) {
                self.setData({ customer: customers[res.tapIndex] });
            }
        });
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
        if (list[index].qty < list[index].stock) {
            list[index].qty++;
            this.calculateTotal();
            this.setData({ scanList: list });
        } else {
            wx.showToast({ title: '超出库存', icon: 'none' });
        }
    },
    onQtyInput: function (e) {
        var index = e.currentTarget.dataset.index;
        var value = parseInt(e.detail.value) || 1;
        var list = this.data.scanList;
        if (value < 1) value = 1;
        if (value > list[index].stock) {
            value = list[index].stock;
            wx.showToast({ title: '已修正为最大库存', icon: 'none' });
        }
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
        if (!this.data.customer) {
            wx.showToast({ title: '请选择客户', icon: 'none' });
            return;
        }
        var self = this;
        wx.showModal({
            title: '确认出库',
            content: '确定要出库 ' + this.data.totalQty + ' 件商品给 ' + this.data.customer + ' 吗？',
            success: function (res) {
                if (res.confirm) {
                    wx.showToast({ title: '出库成功', icon: 'success' });
                    setTimeout(function () {
                        wx.navigateBack();
                    }, 1500);
                }
            }
        });
    },
});
