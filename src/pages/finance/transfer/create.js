"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        orderNo: '',
        isEdit: false,
        statusName: '',
        currentUser: '张三',
        currentDate: '',
        attachments: [],

        form: {
            type: 'transfer',
            transactionDate: '',
            fromAccountId: null,
            fromAccountName: '',
            toAccountId: null,
            toAccountName: '',
            isExternal: false,
            externalName: '',
            externalBank: '',
            amount: '',
            commission: '',
            paymentMethod: null,
            paymentMethodName: '',
            referenceNo: '',
            remark: '',
        },

        accounts: [
            { id: 1, name: '基本户', balance: '1,250,000' },
            { id: 2, name: '一般户', balance: '580,000' },
            { id: 3, name: '微信钱包', balance: '35,200' },
        ],

        toAccounts: [
            { id: 1, name: '基本户', balance: '1,250,000' },
            { id: 2, name: '一般户', balance: '580,000' },
            { id: 3, name: '微信钱包', balance: '35,200' },
        ],

        paymentMethods: ['同行转账', '跨行转账', '电子转账', '支票'],

        fromAccountIndex: 0,
        toAccountIndex: 0,
        paymentMethodIndex: 0,
    },

    onLoad: function(options) {
        // 设置默认日期为今天
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
        this.setData({
            currentDate: dateStr,
            'form.transactionDate': dateStr
        });

        // 编辑模式
        if (options.id) {
            this.setData({
                isEdit: true,
                orderNo: 'ZT' + dateStr.replace(/-/g, '') + '001'
            });
        }
    },

    onTypeChange: function(e) {
        const type = e.currentTarget.dataset.type;
        this.setData({ 'form.type': type });
    },

    onDateChange: function(e) {
        this.setData({ 'form.transactionDate': e.detail.value });
    },

    onFromAccountChange: function(e) {
        const index = e.detail.value;
        const account = this.data.accounts[index];
        this.setData({
            fromAccountIndex: index,
            'form.fromAccountId': account.id,
            'form.fromAccountName': account.name
        });
    },

    onToAccountChange: function(e) {
        const index = e.detail.value;
        const account = this.data.toAccounts[index];
        this.setData({
            toAccountIndex: index,
            'form.toAccountId': account.id,
            'form.toAccountName': account.name
        });
    },

    onExternalToggle: function() {
        this.setData({
            'form.isExternal': !this.data.form.isExternal,
            'form.toAccountId': null,
            'form.toAccountName': ''
        });
    },

    onExternalNameInput: function(e) {
        this.setData({ 'form.externalName': e.detail.value });
    },

    onExternalBankInput: function(e) {
        this.setData({ 'form.externalBank': e.detail.value });
    },

    onAmountInput: function(e) {
        this.setData({ 'form.amount': e.detail.value });
    },

    onCommissionInput: function(e) {
        this.setData({ 'form.commission': e.detail.value });
    },

    onPaymentMethodChange: function(e) {
        const index = e.detail.value;
        this.setData({
            paymentMethodIndex: index,
            'form.paymentMethod': this.data.paymentMethods[index],
            'form.paymentMethodName': this.data.paymentMethods[index]
        });
    },

    onReferenceInput: function(e) {
        this.setData({ 'form.referenceNo': e.detail.value });
    },

    onRemarkInput: function(e) {
        this.setData({ 'form.remark': e.detail.value });
    },

    onAddAttachment: function() {
        wx.chooseImage({
            count: 10 - this.data.attachments.length,
            success: (res) => {
                this.setData({
                    attachments: this.data.attachments.concat(res.tempFilePaths)
                });
            }
        });
    },

    onRemoveAttachment: function(e) {
        const index = e.currentTarget.dataset.index;
        this.data.attachments.splice(index, 1);
        this.setData({ attachments: this.data.attachments });
    },

    onSave: function() {
        this.validateAndSubmit('save');
    },

    onSaveAndSubmit: function() {
        this.validateAndSubmit('submit');
    },

    validateAndSubmit: function(action) {
        const { form } = this.data;

        // 表单验证
        if (!form.transactionDate) {
            wx.showToast({ title: '请选择交易日期', icon: 'none' });
            return;
        }
        if (!form.fromAccountId) {
            wx.showToast({ title: '请选择转出账户', icon: 'none' });
            return;
        }
        if (!form.toAccountId && !form.externalName) {
            wx.showToast({ title: '请选择或输入转入账户', icon: 'none' });
            return;
        }
        if (!form.amount || parseFloat(form.amount) <= 0) {
            wx.showToast({ title: '请输入有效金额', icon: 'none' });
            return;
        }

        const title = action === 'submit' ? '提交中...' : '保存中...';
        wx.showLoading({ title: title });

        setTimeout(() => {
            wx.hideLoading();
            wx.showToast({
                title: action === 'submit' ? '提交成功' : '保存成功',
                icon: 'success'
            });
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }, 1000);
    },

    onCancel: function() {
        wx.showModal({
            title: '确认取消',
            content: '确定要取消此次操作吗？',
            success: (res) => {
                if (res.confirm) {
                    wx.navigateBack();
                }
            }
        });
    },
});