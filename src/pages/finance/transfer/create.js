"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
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
        
        paymentMethods: [
            { id: 'internal', name: '同行转账' },
            { id: 'cross_bank', name: '跨行转账' },
            { id: 'electronic', name: '电子转账' },
            { id: 'cheque', name: '支票' },
        ]
    },

    onLoad: function() {
        // 设置默认日期为今天
        const now = new Date();
        const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
        this.setData({
            'form.transactionDate': dateStr
        });
    },

    onTypeChange: function(e) {
        const type = e.currentTarget.dataset.type;
        this.setData({ 'form.type': type });
    },

    onDateChange: function(e) {
        this.setData({ 'form.transactionDate': e.detail.value });
    },

    onFromAccountTap: function() {
        const self = this;
        wx.showActionSheet({
            itemList: this.data.accounts.map(a => a.name),
            success: function(res) {
                const account = self.data.accounts[res.tapIndex];
                self.setData({
                    'form.fromAccountId': account.id,
                    'form.fromAccountName': account.name
                });
            }
        });
    },

    onToAccountTap: function() {
        const self = this;
        wx.showActionSheet({
            itemList: this.data.toAccounts.map(a => a.name),
            success: function(res) {
                const account = self.data.toAccounts[res.tapIndex];
                self.setData({
                    'form.toAccountId': account.id,
                    'form.toAccountName': account.name
                });
            }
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
        const method = this.data.paymentMethods[e.detail.value];
        this.setData({
            'form.paymentMethod': method.id,
            'form.paymentMethodName': method.name
        });
    },

    onReferenceInput: function(e) {
        this.setData({ 'form.referenceNo': e.detail.value });
    },

    onRemarkInput: function(e) {
        this.setData({ 'form.remark': e.detail.value });
    },

    onAttachmentTap: function() {
        wx.chooseMessageFile({
            count: 1,
            success: function(res) {
                // 上传附件
                wx.showToast({ title: '附件上传成功', icon: 'success' });
            }
        });
    },

    onSave: function() {
        this.validateAndSubmit('save');
    },

    onSubmit: function() {
        this.validateAndSubmit('submit');
    },

    validateAndSubmit: function(action) {
        const { form } = this.data;
        
        // 表单验证
        if (!form.transactionDate) {
            wx.showToast({ title: '请选择交易日期', icon: 'none' });
            return;
        }
        if (!form.fromAccountId && !form.isExternal) {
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