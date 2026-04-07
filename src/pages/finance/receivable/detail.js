"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        detail: {
            id: 1,
            billNo: 'AR20260401001',
            customerName: '深圳科技有限公司',
            totalAmount: '128,000.00',
            receivedAmount: '80,000.00',
            pendingAmount: '48,000.00',
            receivedPercent: 62,
            statusClass: 'partial',
            statusText: '部分回款',
            creditTerm: 30,
            dueDate: '2026-05-01',
            overdueDays: 0,
            createDate: '2026-04-01',
            orderNo: 'SO20260401001',
            remark: '感谢合作，期待下次交易',
            paymentRecords: [
                { id: 1, paymentDate: '2026-04-05', amount: '50,000.00', paymentMethod: '银行转账' },
                { id: 2, paymentDate: '2026-04-10', amount: '30,000.00', paymentMethod: '支付宝' },
            ]
        }
    },

    onLoad: function(options) {
        const { id } = options;
        this.setData({ detailId: id });
        // 实际项目中加载数据
    },

    onAddRecord: function() {
        wx.showToast({ title: '登记回款功能开发中', icon: 'none' });
    },

    onVerify: function() {
        wx.showToast({ title: '确认收款功能开发中', icon: 'none' });
    },
});