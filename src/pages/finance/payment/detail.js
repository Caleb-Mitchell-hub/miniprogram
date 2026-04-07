"use strict";
Page({
    data: {
        // 视图模式：create-创建, edit-编辑, view-查看
        viewMode: 'view',
        isCreate: false,
        id: null,
        isView: true,
        // 账户信息
        accountBalance: '500,000',
        // 表单数据
        formData: {
            payableId: '',
            payableBillNo: '',
            supplierName: '',
            totalAmount: '',
            remainAmount: '',
            paymentAmount: '',
            accountId: '',
            accountName: '',
            paymentDate: '',
            remark: ''
        },
        // 可选择的应付单列表
        payableList: [],
        // 可选择的账户列表
        accountList: [
            { id: 1, name: '基本户', balance: '500,000' },
            { id: 2, name: '采购专户', balance: '200,000' }
        ],
        // 关联的付款记录
        paymentRecords: []
    },

    onLoad: function(options) {
        // 状态说明：
        // - isCreate: 是否为创建模式
        // - isView: 是否为查看模式（与编辑模式相对）
        // - viewMode: 'create' | 'edit' | 'view'

        if (options.action === 'create') {
            this.setData({
                isCreate: true,
                isView: false,
                viewMode: 'create'
            });
            wx.setNavigationBarTitle({ title: '新建付款单' });
        } else if (options.id) {
            this.setData({ id: options.id, isCreate: false, viewMode: 'view' });
            wx.setNavigationBarTitle({ title: '付款单详情' });
            this.loadDetail(options.id);
        }

        // 如果有带入的应付单ID
        if (options.payableId) {
            this.setData({ 'formData.payableId': options.payableId });
        }
    },

    loadDetail: function(id) {
        // TODO: 调用后端 API 获取付款单详情
        // GET /api/finance/payment/{id}
        const mockData = {
            id: 1,
            billNo: 'PMT20260403001',
            payableId: 1,
            payableBillNo: 'AP20260401001',
            supplierName: '苹果供应商',
            totalAmount: '180,000',
            paidAmount: '100,000',
            remainAmount: '80,000',
            paymentAmount: '50,000',
            accountId: 1,
            accountName: '基本户',
            accountBalance: '500,000',
            status: 'partial',
            paymentDate: '2026-04-15',
            createDate: '2026-04-03',
            createBy: '张三',
            remark: '部分付款',
            // 关联的付款记录
            paymentRecords: [
                { id: 101, amount: '50,000', paymentDate: '2026-04-05', status: '已完成' },
                { id: 102, amount: '50,000', paymentDate: '', status: '待确认' }
            ]
        };

        this.setData({
            formData: {
                payableId: mockData.payableId,
                payableBillNo: mockData.payableBillNo,
                supplierName: mockData.supplierName,
                totalAmount: mockData.totalAmount,
                paidAmount: mockData.paidAmount,
                remainAmount: mockData.remainAmount,
                paymentAmount: mockData.paymentAmount,
                accountId: mockData.accountId,
                accountName: mockData.accountName,
                paymentDate: mockData.paymentDate,
                remark: mockData.remark
            },
            accountBalance: mockData.accountBalance,
            paymentRecords: mockData.paymentRecords || []
        });
    },

    // 选择应付单
    onSelectPayable: function() {
        if (this.data.isView) return;
        // TODO: 调用后端 API 获取可付款的应付单列表
        // GET /api/finance/payable/unpaid
        const mockPayableList = [
            { id: 1, billNo: 'AP20260401001', supplierName: '苹果供应商', totalAmount: '180,000', remainAmount: '80,000' },
            { id: 2, billNo: 'AP20260401002', supplierName: '三星配件商', totalAmount: '95,000', remainAmount: '95,000' },
            { id: 4, billNo: 'AP20260401004', supplierName: '小米配件厂', totalAmount: '68,000', remainAmount: '38,000' }
        ];
        this.setData({ payableList: mockPayableList });
        this.showPayablePicker();
    },

    showPayablePicker: function() {
        const list = this.data.payableList;
        if (list.length === 0) {
            wx.showToast({ title: '暂无可付款的应付单', icon: 'none' });
            return;
        }
        const items = list.map(item => `${item.billNo} - ${item.supplierName} (可付¥${item.remainAmount})`);
        wx.showActionSheet({
            itemList: items,
            success: (res) => {
                const selected = list[res.tapIndex];
                this.setData({
                    'formData.payableId': selected.id,
                    'formData.payableBillNo': selected.billNo,
                    'formData.supplierName': selected.supplierName,
                    'formData.remainAmount': selected.remainAmount
                });
            }
        });
    },

    // 选择账户
    onSelectAccount: function() {
        if (this.data.isView) return;
        const list = this.data.accountList;
        const items = list.map(item => `${item.name} (余额¥${item.balance})`);
        wx.showActionSheet({
            itemList: items,
            success: (res) => {
                const selected = list[res.tapIndex];
                this.setData({
                    'formData.accountId': selected.id,
                    'formData.accountName': selected.name,
                    accountBalance: selected.balance
                });
            }
        });
    },

    // 输入付款金额
    onPaymentAmountInput: function(e) {
        const amount = e.detail.value;
        // 验证金额不能超过可付金额
        if (parseFloat(amount) > parseFloat(this.data.formData.remainAmount)) {
            wx.showToast({ title: '付款金额不能超过可付金额', icon: 'none' });
            return;
        }
        this.setData({ 'formData.paymentAmount': amount });
    },

    // 选择付款日期
    onDateChange: function(e) {
        this.setData({ 'formData.paymentDate': e.detail.value });
    },

    // 输入备注
    onRemarkInput: function(e) {
        this.setData({ 'formData.remark': e.detail.value });
    },

    // 提交保存
    onSubmit: function() {
        const { formData } = this.data;
        // 表单验证
        if (!formData.payableId) {
            wx.showToast({ title: '请选择应付单', icon: 'none' }); return;
        }
        if (!formData.paymentAmount || parseFloat(formData.paymentAmount) <= 0) {
            wx.showToast({ title: '请输入付款金额', icon: 'none' }); return;
        }
        if (parseFloat(formData.paymentAmount) > parseFloat(formData.remainAmount)) {
            wx.showToast({ title: '付款金额不能超过可付金额', icon: 'none' }); return;
        }
        if (!formData.accountId) {
            wx.showToast({ title: '请选择付款账户', icon: 'none' }); return;
        }

        // TODO: 调用后端 API 创建付款单
        // POST /api/finance/payment
        // body: { payableId, paymentAmount, accountId, paymentDate, remark }
        wx.showLoading({ title: '保存中...' });
        setTimeout(() => {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }, 1000);
    },

    // 编辑模式
    onEdit: function() {
        this.setData({
            isView: false,
            viewMode: 'edit'
        });
        wx.setNavigationBarTitle({ title: '编辑付款单' });
    },

    // 查看关联应付单详情
    onViewPayable: function() {
        const payableId = this.data.formData.payableId;
        if (payableId) {
            wx.navigateTo({
                url: `/pages/finance/payable/detail?id=${payableId}`
            });
        }
    }
});
