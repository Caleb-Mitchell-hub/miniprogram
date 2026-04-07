"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        form: {
            supplierId: null,
            supplierName: '',
            amount: '',
            creditTerm: '30',
            dueDate: '',
            orderId: null,
            orderNo: '',
            remark: ''
        },
        suppliers: [
            { id: 1, name: '苹果供应商' },
            { id: 2, name: '三星配件商' },
            { id: 3, name: '华为供应商' },
            { id: 4, name: '小米配件厂' },
        ],
        orders: [
            { id: 1, orderNo: 'PO20260401001', amount: '180,000' },
            { id: 2, orderNo: 'PO20260401002', amount: '95,000' },
        ]
    },
    onLoad: function() {
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);
        const dueDateStr = `${dueDate.getFullYear()}-${String(dueDate.getMonth()+1).padStart(2,'0')}-${String(dueDate.getDate()).padStart(2,'0')}`;
        this.setData({ 'form.dueDate': dueDateStr });
    },
    onSupplierTap: function() {
        const self = this;
        wx.showActionSheet({
            itemList: this.data.suppliers.map(s => s.name),
            success: function(res) {
                const supplier = self.data.suppliers[res.tapIndex];
                self.setData({ 'form.supplierId': supplier.id, 'form.supplierName': supplier.name });
            }
        });
    },
    onAmountInput: function(e) { this.setData({ 'form.amount': e.detail.value }); },
    onCreditTermInput: function(e) {
        this.setData({ 'form.creditTerm': e.detail.value });
        const term = parseInt(e.detail.value) || 0;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + term);
        const dueDateStr = `${dueDate.getFullYear()}-${String(dueDate.getMonth()+1).padStart(2,'0')}-${String(dueDate.getDate()).padStart(2,'0')}`;
        this.setData({ 'form.dueDate': dueDateStr });
    },
    onDueDateChange: function(e) { this.setData({ 'form.dueDate': e.detail.value }); },
    onOrderTap: function() {
        const self = this;
        wx.showActionSheet({
            itemList: this.data.orders.map(o => o.orderNo + ' ¥' + o.amount),
            success: function(res) {
                const order = self.data.orders[res.tapIndex];
                self.setData({ 'form.orderId': order.id, 'form.orderNo': order.orderNo });
            }
        });
    },
    onRemarkInput: function(e) { this.setData({ 'form.remark': e.detail.value }); },
    onSave: function() { this.validateAndSubmit('save'); },
    onSubmit: function() { this.validateAndSubmit('submit'); },
    validateAndSubmit: function(action) {
        const { form } = this.data;
        if (!form.supplierId) { wx.showToast({ title: '请选择供应商', icon: 'none' }); return; }
        if (!form.amount || parseFloat(form.amount) <= 0) { wx.showToast({ title: '请输入有效金额', icon: 'none' }); return; }
        wx.showLoading({ title: action === 'submit' ? '提交中...' : '保存中...' });
        setTimeout(() => {
            wx.hideLoading();
            wx.showToast({ title: action === 'submit' ? '提交成功' : '保存成功', icon: 'success' });
            setTimeout(() => { wx.navigateBack(); }, 1500);
        }, 1000);
    },
    onCancel: function() {
        wx.showModal({
            title: '确认取消',
            content: '确定要取消此次操作吗？',
            success: (res) => { if (res.confirm) wx.navigateBack(); }
        });
    },
});