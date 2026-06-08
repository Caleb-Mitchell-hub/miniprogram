"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../../services/api');
Page({
    data: {
        orderNo: '',
        isEdit: false,
        statusName: '',
        currentUser: '张三',
        currentDate: '',
        editId: null,

        outTypeIndex: 0,
        selectedOutType: null,
        outTypeList: [
            { value: 'SALES', name: '销售出库' },
            { value: 'RETURN', name: '退货出库' },
            { value: 'TRANSFER', name: '调拨出库' },
            { value: 'OTHER', name: '其他' },
        ],

        customerIndex: 0,
        selectedCustomer: null,
        customerList: [],

        outDate: '',
        sourceNo: '',
        remark: '',

        goodsList: [],
        totalAmount: '0',

        attachments: [],

        showOutTypePicker: false,
        showCustomerPicker: false,
        showGoodsPicker: false,
        availableGoods: [],
    },

    onLoad: function(options) {
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
        this.setData({
            currentDate: dateStr,
            outDate: dateStr
        });

        this.loadCustomers();

        if (options.id) {
            this.setData({
                editId: Number(options.id),
                orderNo: 'CK' + dateStr.replace(/-/g, '') + '001',
                isEdit: true
            });
            wx.setNavigationBarTitle({ title: '编辑出库单' });
            this.loadOrderDetail(options.id);
        }
    },

    loadCustomers: function() {
        var self = this;
        api_1.getCustomerList({ page: 1, pageSize: 100 }).then(function(res) {
            var records = res.records || res || [];
            self.setData({ customerList: records });
        }).catch(function(err) {
            console.error('加载客户列表失败', err);
            self.setData({
                customerList: [
                    { id: 1, customerName: '苹果公司' },
                    { id: 2, customerName: '三星电子' },
                    { id: 3, customerName: '小米科技' },
                ],
            });
        });
    },

    loadOrderDetail: function(id) {
        var self = this;
        api_1.getStockOutDetail(id).then(function(order) {
            var outTypeMap = {
                'SALES': '销售出库',
                'RETURN': '退货出库',
                'TRANSFER': '调拨出库',
                'OTHER': '其他',
            };
            var outTypeIndex = self.data.outTypeList.findIndex(function(t) { return t.value === order.outType; });
            var customerIndex = self.data.customerList.findIndex(function(c) { return c.id === order.customerId; });
            self.setData({
                outTypeIndex: outTypeIndex >= 0 ? outTypeIndex : 0,
                selectedOutType: self.data.outTypeList[outTypeIndex >= 0 ? outTypeIndex : 0],
                customerIndex: customerIndex >= 0 ? customerIndex : 0,
                selectedCustomer: self.data.customerList[customerIndex >= 0 ? customerIndex : 0],
                sourceNo: order.sourceNo || '',
                remark: order.remark || '',
                goodsList: order.items || [],
            });
            self.calculateTotal();
        }).catch(function(err) {
            console.error('加载出库单详情失败', err);
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
    },

    onOutTypeChange: function(e) {
        var index = e.detail.value;
        var item = this.data.outTypeList[index];
        this.setData({
            outTypeIndex: index,
            selectedOutType: item
        });
    },

    onCustomerChange: function(e) {
        var index = e.detail.value;
        var customer = this.data.customerList[index];
        this.setData({
            customerIndex: index,
            selectedCustomer: customer
        });
    },

    onDateChange: function(e) {
        this.setData({ outDate: e.detail.value });
    },

    onSourceNoInput: function(e) {
        this.setData({ sourceNo: e.detail.value });
    },

    onRemarkInput: function(e) {
        this.setData({ remark: e.detail.value });
    },

    onAddGoods: function() {
        var mockGoods = [
            { id: 1, productName: '商品A', skuCode: 'SKU001', costPrice: 100 },
            { id: 2, productName: '商品B', skuCode: 'SKU002', costPrice: 200 },
            { id: 3, productName: '商品C', skuCode: 'SKU003', costPrice: 150 },
        ];
        this.setData({
            showGoodsPicker: true,
            availableGoods: mockGoods
        });
    },

    onGoodsSelect: function(e) {
        var item = e.currentTarget.dataset.item;
        var list = this.data.goodsList.concat([{
            id: item.id,
            productName: item.productName,
            skuCode: item.skuCode,
            quantity: 1,
            price: item.costPrice || item.price || 0
        }]);
        this.setData({
            goodsList: list,
            showGoodsPicker: false
        });
        this.calculateTotal();
    },

    onRemoveGoods: function(e) {
        var index = e.currentTarget.dataset.index;
        var list = this.data.goodsList;
        list.splice(index, 1);
        this.setData({ goodsList: list });
        this.calculateTotal();
    },

    onGoodsSkuChange: function(e) {
        var index = e.currentTarget.dataset.index;
        var value = e.detail.value;
        var list = this.data.goodsList;
        list[index].skuCode = value;
        this.setData({ goodsList: list });
    },

    onGoodsQtyChange: function(e) {
        var index = e.currentTarget.dataset.index;
        var value = e.detail.value;
        var list = this.data.goodsList;
        list[index].quantity = parseFloat(value) || 0;
        list[index].amount = list[index].quantity * (list[index].price || 0);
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

    onCloseGoodsPicker: function() {
        this.setData({ showGoodsPicker: false });
    },

    onAddAttachment: function() {
        var self = this;
        wx.chooseImage({
            count: 10 - this.data.attachments.length,
            success: function(res) {
                self.setData({
                    attachments: self.data.attachments.concat(res.tempFilePaths)
                });
            }
        });
    },

    onRemoveAttachment: function(e) {
        var index = e.currentTarget.dataset.index;
        this.data.attachments.splice(index, 1);
        this.setData({ attachments: this.data.attachments });
    },

    onCancel: function() {
        wx.showModal({
            title: '确认取消',
            content: '确定要取消此次操作吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.navigateBack();
                }
            }
        });
    },

    onSave: function() {
        this.validateAndSubmit('save');
    },

    onSaveAndSubmit: function() {
        this.validateAndSubmit('submit');
    },

    validateAndSubmit: function(action) {
        var formData = this.data;
        if (!formData.selectedOutType) {
            wx.showToast({ title: '请选择出库类型', icon: 'none' });
            return;
        }
        if (!formData.selectedCustomer) {
            wx.showToast({ title: '请选择客户', icon: 'none' });
            return;
        }
        if (formData.goodsList.length === 0) {
            wx.showToast({ title: '请添加商品', icon: 'none' });
            return;
        }

        var data = {
            outType: formData.selectedOutType.value,
            customerId: formData.selectedCustomer.id,
            sourceNo: formData.sourceNo,
            remark: formData.remark,
            items: formData.goodsList.map(function(item) {
                return {
                    skuId: item.id,
                    skuCode: item.skuCode,
                    skuName: item.productName,
                    quantity: item.quantity,
                    costPrice: item.price,
                    amount: item.amount,
                };
            }),
        };

        wx.showLoading({ title: '保存中...' });
        var promise = this.data.editId
            ? api_1.updateStockOut(this.data.editId, data)
            : api_1.createStockOut(data);
        var self = this;
        promise.then(function(res) {
            wx.hideLoading();
            wx.showToast({ title: action === 'submit' ? '提交成功' : '保存成功', icon: 'success' });
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            wx.hideLoading();
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        });
    },
});