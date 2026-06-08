"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 新增/编辑供应商页面
 */
const api_1 = require('../../../../services/api');
Page({
    data: {
        id: null,
        isEdit: false,
        supplierName: '',
        supplierCode: '',
        contactName: '',
        contactMobile: '',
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
            wx.setNavigationBarTitle({ title: '编辑供应商' });
            this.loadData(Number(options.id));
        }
    },
    loadData: function (id) {
        var self = this;
        wx.showLoading({ title: '加载中...' });
        (0, api_1.getSupplierDetail)(id).then(function (res) {
            wx.hideLoading();
            self.setData({
                supplierName: res.supplierName || '',
                supplierCode: res.supplierCode || '',
                contactName: res.contactName || '',
                contactMobile: res.contactMobile || '',
                status: res.status || 1,
                remark: res.remark || '',
            });
        }).catch(function () {
            wx.hideLoading();
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
    },
    onNameInput: function (e) {
        this.setData({ supplierName: e.detail.value });
    },
    onCodeInput: function (e) {
        this.setData({ supplierCode: e.detail.value });
    },
    onContactNameInput: function (e) {
        this.setData({ contactName: e.detail.value });
    },
    onContactMobileInput: function (e) {
        this.setData({ contactMobile: e.detail.value });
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
        if (!this.data.supplierName) {
            wx.showToast({ title: '请输入供应商名称', icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        var data = {
            supplierName: this.data.supplierName,
            supplierCode: this.data.supplierCode,
            contactName: this.data.contactName,
            contactMobile: this.data.contactMobile,
            status: this.data.status,
            remark: this.data.remark,
        };
        var promise = this.data.isEdit
            ? (0, api_1.updateSupplier)(this.data.id, data)
            : (0, api_1.createSupplier)(data);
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
