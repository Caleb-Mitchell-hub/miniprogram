"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 新增/编辑客户页面
 */
const api_1 = require('../../../../services/api');
Page({
    data: {
        id: null,
        isEdit: false,
        customerName: '',
        customerCode: '',
        contactName: '',
        contactMobile: '',
        creditLimit: 0,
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
            wx.setNavigationBarTitle({ title: '编辑客户' });
            this.loadData(Number(options.id));
        }
    },
    loadData: function (id) {
        var self = this;
        wx.showLoading({ title: '加载中...' });
        (0, api_1.getCustomerDetail)(id).then(function (res) {
            wx.hideLoading();
            self.setData({
                customerName: res.customerName || '',
                customerCode: res.customerCode || '',
                contactName: res.contactName || '',
                contactMobile: res.contactMobile || '',
                creditLimit: res.creditLimit || 0,
                status: res.status || 1,
                remark: res.remark || '',
            });
        }).catch(function () {
            wx.hideLoading();
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
    },
    onNameInput: function (e) {
        this.setData({ customerName: e.detail.value });
    },
    onCodeInput: function (e) {
        this.setData({ customerCode: e.detail.value });
    },
    onContactNameInput: function (e) {
        this.setData({ contactName: e.detail.value });
    },
    onContactMobileInput: function (e) {
        this.setData({ contactMobile: e.detail.value });
    },
    onCreditLimitInput: function (e) {
        this.setData({ creditLimit: parseFloat(e.detail.value) || 0 });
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
        if (!this.data.customerName) {
            wx.showToast({ title: '请输入客户名称', icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        var data = {
            customerName: this.data.customerName,
            customerCode: this.data.customerCode,
            contactName: this.data.contactName,
            contactMobile: this.data.contactMobile,
            creditLimit: this.data.creditLimit,
            status: this.data.status,
            remark: this.data.remark,
        };
        var promise = this.data.isEdit
            ? (0, api_1.updateCustomer)(this.data.id, data)
            : (0, api_1.createCustomer)(data);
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
