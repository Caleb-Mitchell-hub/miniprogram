"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');

Page({
    data: {
        currentUser: '',
        currentDate: '',
        isEdit: false,
        orderId: null,
        orderNo: '',

        form: {
            transactionDate: '',
            fromAccountId: null,
            fromAccountName: '',
            toAccountId: null,
            toAccountName: '',
            amount: '',
            fee: '',
            remark: '',
        },

        accounts: [],
        toAccounts: [],
        fromAccountIndex: -1,
        toAccountIndex: -1,
        submitting: false,
    },

    onLoad: function(options) {
        const app = getApp();
        const userInfo = (app && app.globalData && app.globalData.userInfo) || {};
        const now = new Date();
        const dateStr = now.getFullYear() + '-' +
            String(now.getMonth() + 1).padStart(2, '0') + '-' +
            String(now.getDate()).padStart(2, '0');
        this.setData({
            currentUser: userInfo.realName || userInfo.username || '未知',
            currentDate: dateStr,
            'form.transactionDate': dateStr,
        });
        this.loadAccounts();
        if (options.id) {
            this.setData({ isEdit: true, orderId: Number(options.id) });
        }
    },

    loadAccounts: function() {
        const self = this;
        api_1.getAllAccounts().then(function(list) {
            const accounts = Array.isArray(list) ? list : ((list && list.records) || []);
            self.setData({ accounts: accounts, toAccounts: accounts });
        }).catch(function(err) {
            console.error('加载账户失败', err);
        });
    },

    onDateChange: function(e) {
        this.setData({ 'form.transactionDate': e.detail.value });
    },

    onFromAccountChange: function(e) {
        const index = e.detail.value;
        const account = this.data.accounts[index];
        if (!account) return;
        // 转入账户需排除已选的转出账户
        const toAccounts = this.data.accounts.filter(a => a.id !== account.id);
        this.setData({
            fromAccountIndex: index,
            toAccountIndex: -1,
            toAccounts: toAccounts,
            'form.fromAccountId': account.id,
            'form.fromAccountName': account.accountName || account.name || '',
            // 重新选择转出时清空转入
            'form.toAccountId': null,
            'form.toAccountName': '',
        });
    },

    onToAccountChange: function(e) {
        const index = e.detail.value;
        const account = this.data.toAccounts[index];
        if (!account) return;
        this.setData({
            toAccountIndex: index,
            'form.toAccountId': account.id,
            'form.toAccountName': account.accountName || account.name || '',
        });
    },

    onAmountInput: function(e) {
        this.setData({ 'form.amount': e.detail.value });
    },

    onFeeInput: function(e) {
        this.setData({ 'form.fee': e.detail.value });
    },

    onRemarkInput: function(e) {
        this.setData({ 'form.remark': e.detail.value });
    },

    onCancel: function() {
        wx.navigateBack();
    },

    validate: function() {
        const f = this.data.form;
        if (!f.transactionDate) {
            wx.showToast({ title: '请选择交易日期', icon: 'none' });
            return false;
        }
        if (!f.fromAccountId) {
            wx.showToast({ title: '请选择转出账户', icon: 'none' });
            return false;
        }
        if (!f.toAccountId) {
            wx.showToast({ title: '请选择转入账户', icon: 'none' });
            return false;
        }
        if (f.fromAccountId === f.toAccountId) {
            wx.showToast({ title: '转出和转入账户不能相同', icon: 'none' });
            return false;
        }
        if (!f.amount || parseFloat(f.amount) <= 0) {
            wx.showToast({ title: '请输入有效金额', icon: 'none' });
            return false;
        }
        return true;
    },

    buildPayload: function() {
        const f = this.data.form;
        return {
            fromAccountId: f.fromAccountId,
            toAccountId: f.toAccountId,
            amount: parseFloat(f.amount),
            fee: f.fee ? parseFloat(f.fee) : null,
            remark: f.remark || null,
        };
    },

    doSave: function() {
        const self = this;
        if (!this.validate()) return;
        this.setData({ submitting: true });
        wx.showLoading({ title: '转账中...' });
        api_1.createTransfer(this.buildPayload()).then(function(res) {
            wx.hideLoading();
            self.setData({ submitting: false });
            wx.showToast({ title: '转账成功', icon: 'success' });
            setTimeout(function() {
                const newId = (res && res.id) || res;
                if (newId) {
                    wx.redirectTo({ url: '/pkg-finance/pages/finance/transfer/detail/detail?id=' + newId });
                } else {
                    wx.navigateBack();
                }
            }, 1200);
        }).catch(function(err) {
            wx.hideLoading();
            self.setData({ submitting: false });
            console.error('转账失败', err);
            wx.showToast({ title: (err && err.message) || '转账失败', icon: 'none' });
        });
    },

    onSave: function() {
        if (this.data.submitting) return;
        this.doSave();
    },
});
