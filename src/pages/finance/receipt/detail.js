"use strict";
Page({
    data: {
        // 视图模式：create-创建, edit-编辑, view-查看
        viewMode: 'view',
        isCreate: false,
        id: null,
        isView: true,
        // 账户信息
        accountBalance: '680,000',
        // 表单数据
        formData: {
            receivableId: '',
            receivableBillNo: '',
            customerName: '',
            totalAmount: '',
            receivedAmount: '',
            remainAmount: '',
            receiptAmount: '',
            accountId: '',
            accountName: '',
            receiptDate: '',
            remark: ''
        },
        // 可选择的应收单列表
        receivableList: [],
        // 可选择的账户列表
        accountList: [
            { id: 1, name: '基本户', balance: '680,000' },
            { id: 2, name: '销售收款户', balance: '350,000' }
        ],
        // 关联的收款记录
        receiptRecords: []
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
            wx.setNavigationBarTitle({ title: '新建收款单' });
        } else if (options.id) {
            this.setData({ id: options.id, isCreate: false, viewMode: 'view' });
            wx.setNavigationBarTitle({ title: '收款单详情' });
            this.loadDetail(options.id);
        }

        // 如果有带入的应收单ID
        if (options.receivableId) {
            this.setData({ 'formData.receivableId': options.receivableId });
        }
    },

    loadDetail: function(id) {
        // TODO: 调用后端 API 获取收款单详情
        // GET /api/finance/receipt/{id}
        const mockData = {
            id: 1,
            billNo: 'RCT20260403001',
            receivableId: 1,
            receivableBillNo: 'AR20260401001',
            customerName: '华润商贸',
            totalAmount: '200,000',
            receivedAmount: '80,000',
            remainAmount: '120,000',
            receiptAmount: '30,000',
            accountId: 1,
            accountName: '基本户',
            accountBalance: '680,000',
            status: 'partial',
            receiptDate: '2026-04-20',
            createDate: '2026-04-03',
            createBy: '李四',
            remark: '部分收款',
            // 关联的收款记录
            receiptRecords: [
                { id: 201, amount: '50,000', receiptDate: '2026-04-05', status: '已完成' },
                { id: 202, amount: '30,000', receiptDate: '', status: '待确认' }
            ]
        };

        this.setData({
            formData: {
                receivableId: mockData.receivableId,
                receivableBillNo: mockData.receivableBillNo,
                customerName: mockData.customerName,
                totalAmount: mockData.totalAmount,
                receivedAmount: mockData.receivedAmount,
                remainAmount: mockData.remainAmount,
                receiptAmount: mockData.receiptAmount,
                accountId: mockData.accountId,
                accountName: mockData.accountName,
                receiptDate: mockData.receiptDate,
                remark: mockData.remark
            },
            accountBalance: mockData.accountBalance,
            receiptRecords: mockData.receiptRecords || []
        });
    },

    // 选择应收单
    onSelectReceivable: function() {
        if (this.data.isView) return;
        // TODO: 调用后端 API 获取可收款的应收单列表
        // GET /api/finance/receivable/unreceived
        const mockReceivableList = [
            { id: 1, billNo: 'AR20260401001', customerName: '华润商贸', totalAmount: '200,000', remainAmount: '120,000' },
            { id: 2, billNo: 'AR20260401002', customerName: '深圳科技公司', totalAmount: '150,000', remainAmount: '150,000' },
            { id: 3, billNo: 'AR20260401004', customerName: '上海贸易', totalAmount: '80,000', remainAmount: '45,000' }
        ];
        this.setData({ receivableList: mockReceivableList });
        this.showReceivablePicker();
    },

    showReceivablePicker: function() {
        const list = this.data.receivableList;
        if (list.length === 0) {
            wx.showToast({ title: '暂无可收款的应收单', icon: 'none' });
            return;
        }
        const items = list.map(item => `${item.billNo} - ${item.customerName} (可收¥${item.remainAmount})`);
        wx.showActionSheet({
            itemList: items,
            success: (res) => {
                const selected = list[res.tapIndex];
                this.setData({
                    'formData.receivableId': selected.id,
                    'formData.receivableBillNo': selected.billNo,
                    'formData.customerName': selected.customerName,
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

    // 输入收款金额
    onReceiptAmountInput: function(e) {
        const amount = e.detail.value;
        // 验证金额不能超过可收金额
        if (parseFloat(amount) > parseFloat(this.data.formData.remainAmount)) {
            wx.showToast({ title: '收款金额不能超过可收金额', icon: 'none' });
            return;
        }
        this.setData({ 'formData.receiptAmount': amount });
    },

    // 选择收款日期
    onDateChange: function(e) {
        this.setData({ 'formData.receiptDate': e.detail.value });
    },

    // 输入备注
    onRemarkInput: function(e) {
        this.setData({ 'formData.remark': e.detail.value });
    },

    // 提交保存
    onSubmit: function() {
        const { formData } = this.data;
        // 表单验证
        if (!formData.receivableId) {
            wx.showToast({ title: '请选择应收单', icon: 'none' }); return;
        }
        if (!formData.receiptAmount || parseFloat(formData.receiptAmount) <= 0) {
            wx.showToast({ title: '请输入收款金额', icon: 'none' }); return;
        }
        if (parseFloat(formData.receiptAmount) > parseFloat(formData.remainAmount)) {
            wx.showToast({ title: '收款金额不能超过可收金额', icon: 'none' }); return;
        }
        if (!formData.accountId) {
            wx.showToast({ title: '请选择收款账户', icon: 'none' }); return;
        }

        // TODO: 调用后端 API 创建收款单
        // POST /api/finance/receipt
        // body: { receivableId, receiptAmount, accountId, receiptDate, remark }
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
        wx.setNavigationBarTitle({ title: '编辑收款单' });
    },

    // 查看关联应收单详情
    onViewReceivable: function() {
        const receivableId = this.data.formData.receivableId;
        if (receivableId) {
            wx.navigateTo({
                url: `/pages/finance/receivable/detail?id=${receivableId}`
            });
        }
    }
});
