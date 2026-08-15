"use strict";
var api = require('../../../../services/api');

// 付款单状态映射
var STATUS_MAP = {
    DRAFT: '草稿',
    PENDING: '待审批',
    APPROVED: '已审批',
    PAID: '已付款',
    CANCELLED: '已取消'
};

Page({
    data: {
        // 视图模式：create-创建, edit-编辑, view-查看
        viewMode: 'view',
        isCreate: false,
        id: null,
        isView: true,
        status: '',
        // 账户信息
        accountBalance: '0',
        // 表单数据（前端字段名，wxml 引用）
        formData: {
            payableId: '',
            payableBillNo: '',
            supplierName: '',
            totalAmount: '',
            paidAmount: '',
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
        accountList: [],
        // 关联的付款记录
        paymentRecords: [],
        // 审批流程信息
        processInfo: {
            currentTask: null,
            finished: false,
            resultText: '',
            diagramUrl: '',
            processNodes: [],
            historyNodes: [],
        },
    },

    onLoad: function(options) {
        if (options.action === 'create') {
            this.setData({
                isCreate: true,
                isView: false,
                viewMode: 'create'
            });
            wx.setNavigationBarTitle({ title: '新建付款单' });
        } else if (options.id) {
            this.setData({ id: Number(options.id), isCreate: false, viewMode: 'view' });
            wx.setNavigationBarTitle({ title: '付款单详情' });
            this.loadDetail(options.id);
        }

        if (options.payableId) {
            this.setData({ 'formData.payableId': options.payableId });
        }
    },

    loadDetail: function(id) {
        var self = this;
        wx.showLoading({ title: '加载中...' });
        Promise.all([
            api.getPaymentOrderDetail(id),
            api.getAllAccounts()
        ]).then(function(res) {
            var detail = res[0] || {};
            var accounts = res[1] || [];
            // 后端 PaymentOrder → 前端 formData 字段映射
            self.setData({
                formData: {
                    payableId: detail.relatedAccountPayableId || '',
                    payableBillNo: detail.relatedAccountPayableNo || '',
                    supplierName: detail.supplierName || '',
                    totalAmount: detail.amount || '',
                    paidAmount: detail.writeOffAmount || '',
                    remainAmount: '',
                    paymentAmount: detail.amount || '',
                    accountId: detail.accountId || '',
                    accountName: detail.accountName || '',
                    paymentDate: detail.paymentDate || '',
                    remark: detail.remark || ''
                },
                accountBalance: '0',
                paymentRecords: [],
                status: detail.status || '',
                processInstanceId: detail.processInstanceId || '',
                accountList: accounts
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载付款单详情失败', err);
            wx.showToast({ title: '加载失败', icon: 'none' });
        }).finally(function() {
            wx.hideLoading();
        });
    },

    loadProcessInfo: function() {
        var self = this;
        var orderId = this.data.id;
        if (!orderId) return;
        Promise.all([
            api.getCurrentTask('PAYMENT_ORDER', orderId),
            api.getProcessHistory('PAYMENT_ORDER', orderId),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];
            var processNodes = historyNodes.map(function(node) {
                var status = node.action;
                var statusText = node.actionText || '';
                var isCurrent = false;
                if (node.nodeType === 'USER_TASK' && !node.endTime) {
                    status = 'PENDING';
                    statusText = '待审批';
                    isCurrent = true;
                }
                return {
                    nodeName: node.nodeName,
                    status: status,
                    statusText: statusText,
                    assigneeName: node.assigneeName || '',
                    endTime: node.endTime || '',
                    comment: node.comment || '',
                    isCurrent: isCurrent
                };
            });
            var activeCurrentTask = currentTask;
            if (!activeCurrentTask && processNodes.length > 0) {
                var pendingNode = processNodes.find(function(n) { return n.isCurrent; });
                if (pendingNode) {
                    activeCurrentTask = { taskName: pendingNode.nodeName, assigneeName: pendingNode.assigneeName };
                }
            }
            var finished = historyData.finished;
            if (processNodes.length > 0 && !finished) {
                var hasEndNode = processNodes.some(function(n) { return n.nodeType === 'END_EVENT' && n.endTime; });
                if (hasEndNode) finished = true;
            }
            self.setData({
                processInfo: {
                    currentTask: activeCurrentTask,
                    finished: finished || false,
                    resultText: historyData.resultText || (finished ? '通过' : ''),
                    diagramUrl: historyData.diagramUrl || '',
                    processNodes: processNodes,
                    historyNodes: historyNodes,
                }
            });
        }).catch(function(err) {
            console.warn('加载审批流失败', err);
            self.setData({
                processInfo: {
                    currentTask: null,
                    finished: false,
                    resultText: '',
                    diagramUrl: '',
                    processNodes: [],
                    historyNodes: []
                }
            });
        });
    },

    // 选择应付单
    onSelectPayable: function() {
        var self = this;
        if (this.data.isView) return;
        wx.showLoading({ title: '加载中...' });
        api.getUnpaidPayables().then(function(list) {
            wx.hideLoading();
            self.setData({ payableList: list || [] });
            self.showPayablePicker();
        }).catch(function(err) {
            wx.hideLoading();
            console.error('加载应付单列表失败', err);
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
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
        var formData = this.data.formData;
        if (!formData.payableId) {
            wx.showToast({ title: '请选择应付单', icon: 'none' }); return;
        }
        if (!formData.paymentAmount || parseFloat(formData.paymentAmount) <= 0) {
            wx.showToast({ title: '请输入付款金额', icon: 'none' }); return;
        }
        if (!formData.accountId) {
            wx.showToast({ title: '请选择付款账户', icon: 'none' }); return;
        }

        var self = this;
        var app = getApp();
        var applicantId = (app && app.globalData && app.globalData.userInfo && app.globalData.userInfo.id) || 1;
        wx.showLoading({ title: '保存中...' });
        // 后端 PaymentOrder 实体：supplierId/accountId/amount/paymentMethod/paymentDate/relatedAccountPayableId/writeOffAmount/remark
        api.createPaymentOrder({
            relatedAccountPayableId: formData.payableId,
            amount: parseFloat(formData.paymentAmount),
            writeOffAmount: parseFloat(formData.paymentAmount),
            accountId: formData.accountId,
            paymentDate: formData.paymentDate,
            remark: formData.remark
        }, applicantId).then(function() {
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            console.error('创建付款单失败', err);
            wx.showToast({ title: '保存失败', icon: 'none' });
        }).finally(function() {
            wx.hideLoading();
        });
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
                url: `/pkg-finance/pages/finance/payable/detail?id=${payableId}`
            });
        }
    }
});
