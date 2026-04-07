"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        isEdit: false,
        orderNo: '',
        statusName: '',
        currentUser: '张三',
        currentDate: '',
        occurDate: '',
        remark: '',
        expenseItems: [
            { amount: '', subject: '', object: '' }
        ],
        totalAmount: '0.00',
        bankAccountIndex: 0,
        bankAccount: '',
        bankAccountName: '',
        bankName: '',
        bankAccountNo: '',
        bankAccountList: ['基本户 尾号1234', '一般户 尾号5678', '采购专户 尾号9012', '费用户 尾号3456', '支付宝', '微信支付'],
        attachments: [],
    },
    onLoad: function(options) {
        const now = new Date();
        const dateStr = now.getFullYear() + '-' + 
            String(now.getMonth() + 1).padStart(2, '0') + '-' + 
            String(now.getDate()).padStart(2, '0');
        this.setData({ currentDate: dateStr });
        if (options.id) {
            this.setData({ 
                isEdit: true, 
                orderNo: 'EX20260401001', 
                statusName: '已提交',
                expenseItems: [
                    { amount: '2000', subject: '深圳出差机票', object: '南方航空' },
                    { amount: '800', subject: '客户宴请', object: '华为科技' },
                    { amount: '500', subject: '出租车费', object: '' },
                ],
                occurDate: '2026-04-01',
                remark: '深圳出差拜访客户',
                totalAmount: '3300.00',
            });
        }
    },
    onOccurDateChange: function(e) {
        this.setData({ occurDate: e.detail.value });
    },
    onRemarkInput: function(e) {
        this.setData({ remark: e.detail.value });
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
        items.forEach(item => {
            total += parseFloat(item.amount || 0);
        });
        this.setData({ totalAmount: total.toFixed(2) });
    },
    onBankAccountChange: function(e) {
        const index = e.detail.value;
        const names = ['基本户 尾号1234', '一般户 尾号5678', '采购专户 尾号9012', '费用户 尾号3456', '支付宝', '微信支付'];
        const banks = ['中国工商银行深圳南山支行', '中国农业银行广州天河支行', '中国银行东莞分行', '招商银行深圳福田支行', '', ''];
        const nos = ['6222 **** **** 1234', '6228 **** **** 5678', '6217 **** **** 9012', '6226 **** **** 3456', '', ''];
        this.setData({
            bankAccountIndex: index,
            bankAccountName: names[index],
            bankName: banks[index],
            bankAccountNo: nos[index],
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
    onSave: function() {
        if (!this.data.occurDate) {
            wx.showToast({ title: '请选择发生时间', icon: 'none' });
            return;
        }
        if (!this.data.remark) {
            wx.showToast({ title: '请输入事由说明', icon: 'none' });
            return;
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
            return;
        }
        wx.showToast({ title: '保存成功', icon: 'success' });
        setTimeout(() => {
            wx.navigateBack();
        }, 1500);
    },
    onSaveAndSubmit: function() {
        if (!this.data.occurDate) {
            wx.showToast({ title: '请选择发生时间', icon: 'none' });
            return;
        }
        if (!this.data.remark) {
            wx.showToast({ title: '请输入事由说明', icon: 'none' });
            return;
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
            return;
        }
        if (!this.data.bankAccount) {
            wx.showToast({ title: '请选择支出账户', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '确认提交',
            content: '确定要保存并提交这笔报销单吗？',
            success: (res) => {
                if (res.confirm) {
                    wx.showToast({ title: '提交成功', icon: 'success' });
                    setTimeout(() => {
                        wx.navigateBack();
                    }, 1500);
                }
            }
        });
    },
});
