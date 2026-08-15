"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');

Page({
    data: {
        currentUser: '',
        form: {
            customerId: null,
            customerName: '',
            accountId: null,
            accountName: '',
            amount: '',
            creditTerm: '30',
            dueDate: '',
            remark: '',
        },
        customers: [],
        accounts: [],
        customerIndex: -1,
        accountIndex: -1,
        submitting: false,
    },
    onLoad: function() {
        const app = getApp();
        const userInfo = (app && app.globalData && app.globalData.userInfo) || {};
        this.setData({ currentUser: userInfo.realName || userInfo.username || '未知' });
        this.loadCustomers();
        this.loadAccounts();
        this.setDefaultDueDate();
    },
    setDefaultDueDate: function() {
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);
        const dueDateStr = dueDate.getFullYear() + '-' +
            String(dueDate.getMonth() + 1).padStart(2, '0') + '-' +
            String(dueDate.getDate()).padStart(2, '0');
        this.setData({ 'form.dueDate': dueDateStr });
    },
    loadCustomers: function() {
        const self = this;
        api_1.getCustomerList({ page: 1, pageSize: 200 }).then(function(res) {
            const list = (res && res.records) || (Array.isArray(res) ? res : []);
            self.setData({ customers: list });
        }).catch(function(err) {
            console.error('加载客户失败', err);
        });
    },
    loadAccounts: function() {
        const self = this;
        api_1.getAllAccounts().then(function(list) {
            const accounts = Array.isArray(list) ? list : ((list && list.records) || []);
            self.setData({ accounts: accounts });
        }).catch(function(err) {
            console.error('加载账户失败', err);
        });
    },
    onCustomerTap: function() {
        const list = this.data.customers;
        if (!list.length) {
            wx.showToast({ title: '暂无可选客户', icon: 'none' });
            return;
        }
        const items = list.map(function(c) { return c.customerName || c.name || ('客户#' + c.id); });
        wx.showActionSheet({
            itemList: items,
            success: (res) => {
                const customer = list[res.tapIndex];
                this.setData({
                    customerIndex: res.tapIndex,
                    'form.customerId': customer.id,
                    'form.customerName': customer.customerName || customer.name || '',
                });
            }
        });
    },
    onAccountTap: function() {
        const list = this.data.accounts;
        if (!list.length) {
            wx.showToast({ title: '暂无可用账户', icon: 'none' });
            return;
        }
        const items = list.map(function(a) { return a.accountName || a.name || ('账户#' + a.id); });
        wx.showActionSheet({
            itemList: items,
            success: (res) => {
                const account = list[res.tapIndex];
                this.setData({
                    accountIndex: res.tapIndex,
                    'form.accountId': account.id,
                    'form.accountName': account.accountName || account.name || '',
                });
            }
        });
    },
    onAmountInput: function(e) {
        this.setData({ 'form.amount': e.detail.value });
    },
    onCreditTermInput: function(e) {
        this.setData({ 'form.creditTerm': e.detail.value });
        const term = parseInt(e.detail.value) || 0;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + term);
        const dueDateStr = dueDate.getFullYear() + '-' +
            String(dueDate.getMonth() + 1).padStart(2, '0') + '-' +
            String(dueDate.getDate()).padStart(2, '0');
        this.setData({ 'form.dueDate': dueDateStr });
    },
    onDueDateChange: function(e) {
        this.setData({ 'form.dueDate': e.detail.value });
    },
    onRemarkInput: function(e) {
        this.setData({ 'form.remark': e.detail.value });
    },
    validate: function() {
        const f = this.data.form;
        if (!f.customerId) { wx.showToast({ title: '请选择客户', icon: 'none' }); return false; }
        if (!f.amount || parseFloat(f.amount) <= 0) { wx.showToast({ title: '请输入有效金额', icon: 'none' }); return false; }
        return true;
    },
    buildPayload: function() {
        const f = this.data.form;
        return {
            customerId: f.customerId,
            accountId: f.accountId || null,
            amount: parseFloat(f.amount),
            dueDate: f.dueDate ? f.dueDate + 'T00:00:00' : null,
            remark: f.remark || null,
        };
    },
    doSave: function() {
        const self = this;
        if (!this.validate()) return;
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        api_1.createReceivable(this.buildPayload()).then(function() {
            wx.hideLoading();
            self.setData({ submitting: false });
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(function() { wx.navigateBack(); }, 1200);
        }).catch(function(err) {
            wx.hideLoading();
            self.setData({ submitting: false });
            console.error('创建应收单失败', err);
            wx.showToast({ title: (err && err.message) || '保存失败', icon: 'none' });
        });
    },
    onSave: function() {
        if (this.data.submitting) return;
        this.doSave();
    },
    onCancel: function() {
        wx.navigateBack();
    },
});
