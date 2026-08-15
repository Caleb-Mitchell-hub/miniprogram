"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 新增/编辑账户页面
 */
const api_1 = require('../../../../services/api');
Page({
    data: {
        id: null,
        isEdit: false,
        accountName: '',
        bankName: '',
        bankAccount: '',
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
            wx.setNavigationBarTitle({ title: '编辑账户' });
            this.loadData(Number(options.id));
        }
    },
    loadData: function (id) {
        var self = this;
        wx.showLoading({ title: '加载中...' });
        (0, api_1.getBankAccountDetail)(id).then(function (res) {
            wx.hideLoading();
            self.setData({
                accountName: res.accountName || '',
                bankName: res.bankName || '',
                bankAccount: res.bankAccount || '',
                status: res.status || 1,
                remark: res.remark || '',
            });
        }).catch(function () {
            wx.hideLoading();
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
    },
    onNameInput: function (e) {
        this.setData({ accountName: e.detail.value });
    },
    onBankNameInput: function (e) {
        this.setData({ bankName: e.detail.value });
    },
    onBankAccountInput: function (e) {
        this.setData({ bankAccount: e.detail.value });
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
        if (!this.data.accountName) {
            wx.showToast({ title: '请输入账户名称', icon: 'none' });
            return;
        }
        if (!this.data.bankAccount) {
            wx.showToast({ title: '请输入银行账号', icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        var data = {
            accountName: this.data.accountName,
            bankName: this.data.bankName,
            bankAccount: this.data.bankAccount,
            status: this.data.status,
            remark: this.data.remark,
        };
        var promise = this.data.isEdit
            ? (0, api_1.updateBankAccount)(this.data.id, data)  // id 在 data 中传递
            : (0, api_1.createBankAccount)(data);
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
