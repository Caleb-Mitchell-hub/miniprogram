"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 新增/编辑仓库页面
 */
const api_1 = require('../../../../services/api');
Page({
    data: {
        id: null,
        isEdit: false,
        warehouseName: '',
        address: '',
        contactName: '',
        contactPhone: '',
        status: 1,
        remark: '',
        submitting: false,
    },
    onLoad: function (options) {
        if (options.id) {
            this.setData({
                id: Number(options.id),
                isEdit: true,
            });
            wx.setNavigationBarTitle({ title: '编辑仓库' });
            this.loadData(Number(options.id));
        }
    },
    loadData: function (id) {
        var self = this;
        wx.showLoading({ title: '加载中...' });
        (0, api_1.getWarehouseDetail)(id).then(function (res) {
            wx.hideLoading();
            self.setData({
                warehouseName: res.warehouseName || '',
                address: res.address || '',
                contactName: res.contactName || '',
                contactPhone: res.contactPhone || '',
                status: res.status || 1,
                remark: res.remark || '',
            });
        }).catch(function () {
            wx.hideLoading();
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
    },
    onNameInput: function (e) {
        this.setData({ warehouseName: e.detail.value });
    },
    onAddressInput: function (e) {
        this.setData({ address: e.detail.value });
    },
    onContactNameInput: function (e) {
        this.setData({ contactName: e.detail.value });
    },
    onContactPhoneInput: function (e) {
        this.setData({ contactPhone: e.detail.value });
    },
    onStatusChange: function (e) {
        this.setData({ status: e.detail.value ? 1 : 0 });
    },
    onRemarkInput: function (e) {
        this.setData({ remark: e.detail.value });
    },
    onCancel: function () {
        wx.navigateBack();
    },
    onSubmit: function () {
        if (!this.data.warehouseName) {
            wx.showToast({ title: '请输入仓库名称', icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        var data = {
            warehouseName: this.data.warehouseName,
            address: this.data.address,
            contactName: this.data.contactName,
            contactPhone: this.data.contactPhone,
            status: this.data.status,
            remark: this.data.remark,
        };
        var promise = this.data.isEdit
            ? (0, api_1.updateWarehouse)(this.data.id, data)
            : (0, api_1.createWarehouse)(data);
        promise.then(function () {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(function () {
                wx.navigateBack();
            }, 1500);
        }).catch(function (err) {
            wx.hideLoading();
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        }).finally(function () {
            this.setData({ submitting: false });
        });
    },
});
