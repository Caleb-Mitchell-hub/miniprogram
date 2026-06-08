"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');

Page({
    data: {
        isEdit: false,
        orderId: null,
        orderNo: '',
        statusName: '',
        currentUser: '',
        currentDate: '',
        occurDate: '',
        remark: '',
        expenseItems: [
            { amount: '', subject: '', object: '' }
        ],
        totalAmount: '0.00',
        bankAccountIndex: -1,
        bankAccountId: null,
        bankAccountList: [],
        attachments: [],
        expenseTypeIndex: 0,
        expenseType: 'TRAVEL',
        expenseTypeList: [
            { code: 'TRAVEL', name: '差旅费' },
            { code: 'TRANSPORT', name: '交通费' },
            { code: 'ENTERTAINMENT', name: '业务招待费' },
            { code: 'OFFICE', name: '办公费' },
            { code: 'OTHER', name: '其他' },
        ],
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
            occurDate: dateStr,
        });
        this.loadBankAccounts();
        if (options.id) {
            this.setData({ isEdit: true, orderId: Number(options.id) });
        }
    },
    loadBankAccounts: function() {
        const self = this;
        api_1.getAllAccounts().then(function(list) {
            const accounts = Array.isArray(list) ? list : ((list && list.records) || []);
            self.setData({ bankAccountList: accounts });
        }).catch(function(err) {
            console.error('加载银行账户失败', err);
        });
    },
    onOccurDateChange: function(e) {
        this.setData({ occurDate: e.detail.value });
    },
    onRemarkInput: function(e) {
        this.setData({ remark: e.detail.value });
    },
    onExpenseTypeChange: function(e) {
        const index = e.detail.value;
        this.setData({
            expenseTypeIndex: index,
            expenseType: this.data.expenseTypeList[index].code,
        });
    },
    onAddExpenseItem: function() {
        const items = this.data.expenseItems;
        items.push({ amount: '', subject: '', object: '' });
        this.setData({ expenseItems: items });
    },
    onRemoveExpenseItem: function(e) {
        const index = e.currentTarget.dataset.index;
        const items = this.data.expenseItems;
        if (items.length > 1) {
            items.splice(index, 1);
            this.setData({ expenseItems: items });
            this.calculateTotal();
        }
    },
    onExpenseAmountChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const amount = e.detail.value;
        const items = this.data.expenseItems;
        items[index].amount = amount;
        this.setData({ expenseItems: items });
        this.calculateTotal();
    },
    onExpenseSubjectChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const subject = e.detail.value;
        const items = this.data.expenseItems;
        items[index].subject = subject;
        this.setData({ expenseItems: items });
    },
    onExpenseObjectChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const object = e.detail.value;
        const items = this.data.expenseItems;
        items[index].object = object;
        this.setData({ expenseItems: items });
    },
    calculateTotal: function() {
        const items = this.data.expenseItems;
        let total = 0;
        items.forEach(function(item) {
            total += parseFloat(item.amount || 0);
        });
        this.setData({ totalAmount: total.toFixed(2) });
    },
    onBankAccountChange: function(e) {
        const index = e.detail.value;
        const list = this.data.bankAccountList;
        const acc = list[index];
        if (!acc) return;
        this.setData({
            bankAccountIndex: index,
            bankAccountId: acc.id,
        });
    },
    onAddAttachment: function() {
        const that = this;
        wx.chooseImage({
            count: 10 - this.data.attachments.length,
            sizeType: ['compressed'],
            sourceType: ['album', 'camera'],
            success: function(res) {
                that.setData({
                    attachments: that.data.attachments.concat(res.tempFilePaths)
                });
            }
        });
    },
    onRemoveAttachment: function(e) {
        const index = e.currentTarget.dataset.index;
        const attachments = this.data.attachments;
        attachments.splice(index, 1);
        this.setData({ attachments: attachments });
    },
    onCancel: function() {
        wx.navigateBack();
    },
    validate: function() {
        if (!this.data.occurDate) {
            wx.showToast({ title: '请选择发生时间', icon: 'none' });
            return false;
        }
        if (!this.data.remark) {
            wx.showToast({ title: '请输入事由说明', icon: 'none' });
            return false;
        }
        const items = this.data.expenseItems;
        let hasValidItem = false;
        for (let item of items) {
            if (item.amount || item.subject || item.object) {
                hasValidItem = true;
                break;
            }
        }
        if (!hasValidItem) {
            wx.showToast({ title: '请至少添加一笔费用明细', icon: 'none' });
            return false;
        }
        return true;
    },
    buildPayload: function() {
        const total = parseFloat(this.data.totalAmount) || 0;
        return {
            expenseType: this.data.expenseType,
            amount: total,
            reason: this.data.remark,
            bankAccountId: this.data.bankAccountId,
            remark: this.data.remark,
        };
    },
    doSave: function(submitAfterSave) {
        const self = this;
        if (!this.validate()) return;
        if (submitAfterSave && !this.data.bankAccountId) {
            wx.showToast({ title: '请选择支出账户', icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        api_1.createExpense(this.buildPayload()).then(function(res) {
            const id = (res && res.id) || res;
            if (submitAfterSave) {
                return api_1.submitExpense(id);
            }
            return id;
        }).then(function() {
            wx.hideLoading();
            self.setData({ submitting: false });
            wx.showToast({ title: submitAfterSave ? '提交成功' : '保存成功', icon: 'success' });
            setTimeout(function() { wx.navigateBack(); }, 1200);
        }).catch(function(err) {
            wx.hideLoading();
            self.setData({ submitting: false });
            console.error('保存报销单失败', err);
            wx.showToast({ title: (err && err.message) || '保存失败', icon: 'none' });
        });
    },
    onSave: function() {
        if (this.data.submitting) return;
        this.doSave(false);
    },
    onSaveAndSubmit: function() {
        if (this.data.submitting) return;
        this.doSave(true);
    },
});
