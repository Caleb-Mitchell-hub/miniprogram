"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        fromWarehouse: null,
        toWarehouse: null,
        warehouses: [
            { id: 1, warehouseName: '深圳仓库' },
            { id: 2, warehouseName: '广州仓库' },
            { id: 3, warehouseName: '东莞仓库' },
        ],
        showWarehousePicker: false,
        pickerTitle: '',
        pickerType: '', // 'from' or 'to'
        warehouseIndex: 0,
        // 账户 - 8个模拟账户
        accounts: [
            { id: 1, accountName: '基本户(工商银行)', accountNo: '6222023602123456789', bankName: '工商银行', balance: 500000 },
            { id: 2, accountName: '一般户(农业银行)', accountNo: '6228481234567890123', bankName: '农业银行', balance: 300000 },
            { id: 3, accountName: '采购专户(建设银行)', accountNo: '6217001234567890123', bankName: '建设银行', balance: 200000 },
            { id: 4, accountName: '销售收款户(中国银行)', accountNo: '6217851234567890123', bankName: '中国银行', balance: 800000 },
            { id: 5, accountName: '费用户(招商银行)', accountNo: '6214831234567890', bankName: '招商银行', balance: 100000 },
            { id: 6, accountName: '备用金户(交通银行)', accountNo: '6222601234567890123', bankName: '交通银行', balance: 50000 },
            { id: 7, accountName: '支付宝账户', accountNo: '18812345678@alipay.com', bankName: '支付宝', balance: 150000 },
            { id: 8, accountName: '微信支付账户', accountNo: 'wx1234567890', bankName: '微信支付', balance: 100000 },
        ],
        account: null,
        showAccountPicker: false,
        accountIndex: 0,
        products: [
            { id: 1, skuCode: 'SKU001', productName: '商品A', quantity: 10 },
            { id: 2, skuCode: 'SKU002', productName: '商品B', quantity: 20 },
        ],
        remark: '',
    },
    onLoad() {},
    onBack() {
        wx.navigateBack();
    },
    onSelectFromWarehouse() {
        this.setData({
            showWarehousePicker: true,
            pickerTitle: '选择调出仓库',
            pickerType: 'from',
        });
    },
    onSelectToWarehouse() {
        this.setData({
            showWarehousePicker: true,
            pickerTitle: '选择调入仓库',
            pickerType: 'to',
        });
    },
    onCloseWarehousePicker() {
        this.setData({ showWarehousePicker: false });
    },
    onWarehouseChange(e) {
        this.setData({ warehouseIndex: e.detail.value[0] });
    },
    onWarehouseConfirm() {
        const index = this.data.warehouseIndex;
        const warehouse = this.data.warehouses[index];
        if (this.data.pickerType === 'from') {
            this.setData({ fromWarehouse: warehouse });
        } else {
            this.setData({ toWarehouse: warehouse });
        }
        this.setData({ showWarehousePicker: false });
    },
    onWarehouseCancel() {
        this.setData({ showWarehousePicker: false });
    },
    // 账户选择
    onSelectAccount() {
        this.setData({ showAccountPicker: true });
    },
    onCloseAccountPicker() {
        this.setData({ showAccountPicker: false });
    },
    onAccountChange(e) {
        this.setData({ accountIndex: e.detail.value[0] });
    },
    onAccountConfirm() {
        const index = this.data.accountIndex;
        this.setData({
            account: this.data.accounts[index],
            showAccountPicker: false,
        });
    },
    onAccountCancel() {
        this.setData({ showAccountPicker: false });
    },
    onAddProduct() {
        wx.showToast({ title: '选择商品开发中', icon: 'none' });
    },
    onRemoveProduct(e) {
        const { id } = e.currentTarget.dataset;
        const products = this.data.products.filter(p => p.id !== id);
        this.setData({ products });
    },
    onQuantityChange(e) {
        const { id } = e.currentTarget.dataset;
        const value = e.detail.value;
        const products = this.data.products.map(p => {
            if (p.id === id) {
                p.quantity = parseInt(value) || 0;
            }
            return p;
        });
        this.setData({ products });
    },
    onRemarkInput(e) {
        this.setData({ remark: e.detail.value });
    },
    get totalQuantity() {
        return this.data.products.reduce((sum, p) => sum + p.quantity, 0);
    },
    onCancel() {
        wx.navigateBack();
    },
    onSave() {
        if (!this.data.fromWarehouse) {
            wx.showToast({ title: '请选择调出仓库', icon: 'none' });
            return;
        }
        if (!this.data.toWarehouse) {
            wx.showToast({ title: '请选择调入仓库', icon: 'none' });
            return;
        }
        if (this.data.products.length === 0) {
            wx.showToast({ title: '请添加调拨商品', icon: 'none' });
            return;
        }
        if (this.data.fromWarehouse.id === this.data.toWarehouse.id) {
            wx.showToast({ title: '调出和调入仓库不能相同', icon: 'none' });
            return;
        }
        wx.showToast({ title: '保存成功', icon: 'success' });
        setTimeout(() => {
            wx.navigateBack();
        }, 1500);
    },
    onSaveAndSubmit() {
        if (!this.data.fromWarehouse) {
            wx.showToast({ title: '请选择调出仓库', icon: 'none' });
            return;
        }
        if (!this.data.toWarehouse) {
            wx.showToast({ title: '请选择调入仓库', icon: 'none' });
            return;
        }
        if (this.data.products.length === 0) {
            wx.showToast({ title: '请添加调拨商品', icon: 'none' });
            return;
        }
        if (this.data.fromWarehouse.id === this.data.toWarehouse.id) {
            wx.showToast({ title: '调出和调入仓库不能相同', icon: 'none' });
            return;
        }
        wx.showLoading({ title: '提交中...' });
        setTimeout(() => {
            wx.hideLoading();
            wx.showToast({ title: '提交成功', icon: 'success' });
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }, 1000);
    },
});
