"use strict";
var api = require('../../../../services/api');

Page({
    data: {
        viewMode: 'view',
        isCreate: false,
        id: null,
        isView: true,
        accountBalance: '0',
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
        receivableList: [],
        accountList: [],
        receiptRecords: [],
        status: '',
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
            wx.setNavigationBarTitle({ title: '新建收款单' });
            this.loadAccounts();
        } else if (options.id) {
            this.setData({ id: options.id, isCreate: false, viewMode: 'view' });
            wx.setNavigationBarTitle({ title: '收款单详情' });
            this.loadDetail(options.id);
        }

        if (options.receivableId) {
            this.setData({ 'formData.receivableId': options.receivableId });
        }
    },

    loadDetail: function(id) {
        var self = this;
        wx.showLoading({ title: '加载中...' });
        Promise.all([
            api.getReceiptOrderDetail(id),
            api.getAllAccounts()
        ]).then(function(res) {
            var detail = res[0] || {};
            var accounts = res[1] || [];
            // 后端 ReceiptOrder → 前端 formData 字段映射
            self.setData({
                formData: {
                    receivableId: detail.relatedAccountReceivableId || '',
                    receivableBillNo: detail.relatedAccountReceivableNo || '',
                    customerName: detail.customerName || '',
                    totalAmount: detail.amount || '',
                    receivedAmount: detail.writeOffAmount || '',
                    remainAmount: '',
                    receiptAmount: detail.amount || '',
                    accountId: detail.accountId || '',
                    accountName: detail.accountName || '',
                    receiptDate: detail.receiptDate || '',
                    remark: detail.remark || ''
                },
                accountBalance: '0',
                receiptRecords: [],
                status: detail.status || '',
                processInstanceId: detail.processInstanceId || '',
                accountList: accounts
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载收款单详情失败', err);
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
            api.getCurrentTask('RECEIPT_ORDER', orderId),
            api.getProcessHistory('RECEIPT_ORDER', orderId),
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
                    isCurrent: isCurrent,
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
                },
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
                    historyNodes: [],
                },
            });
        });
    },

    loadAccounts: function() {
        var self = this;
        api.getAllAccounts().then(function(accounts) {
            self.setData({ accountList: accounts || [] });
        }).catch(function(err) {
            console.error('加载账户列表失败', err);
        });
    },

    onSelectReceivable: function() {
        var self = this;
        if (this.data.isView) return;
        wx.showLoading({ title: '加载中...' });
        api.getUnreceivedReceivables().then(function(list) {
            wx.hideLoading();
            self.setData({ receivableList: list || [] });
            self.showReceivablePicker();
        }).catch(function(err) {
            wx.hideLoading();
            console.error('加载应收单列表失败', err);
            wx.showToast({ title: '加载失败', icon: 'none' });
        });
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

    onReceiptAmountInput: function(e) {
        const amount = e.detail.value;
        if (parseFloat(amount) > parseFloat(this.data.formData.remainAmount)) {
            wx.showToast({ title: '收款金额不能超过可收金额', icon: 'none' });
            return;
        }
        this.setData({ 'formData.receiptAmount': amount });
    },

    onDateChange: function(e) {
        this.setData({ 'formData.receiptDate': e.detail.value });
    },

    onRemarkInput: function(e) {
        this.setData({ 'formData.remark': e.detail.value });
    },

    onSubmit: function() {
        var formData = this.data.formData;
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

        var self = this;
        var app = getApp();
        var applicantId = (app && app.globalData && app.globalData.userInfo && app.globalData.userInfo.id) || 1;
        wx.showLoading({ title: '保存中...' });
        // 后端 ReceiptOrder 实体：customerId/accountId/amount/receiptMethod/receiptDate/relatedAccountReceivableId/writeOffAmount/remark
        api.createReceiptOrder({
            relatedAccountReceivableId: formData.receivableId,
            amount: parseFloat(formData.receiptAmount),
            writeOffAmount: parseFloat(formData.receiptAmount),
            accountId: formData.accountId,
            receiptDate: formData.receiptDate,
            remark: formData.remark
        }, applicantId).then(function() {
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            console.error('创建收款单失败', err);
            wx.showToast({ title: '保存失败', icon: 'none' });
        }).finally(function() {
            wx.hideLoading();
        });
    },

    onEdit: function() {
        this.setData({
            isView: false,
            viewMode: 'edit'
        });
        wx.setNavigationBarTitle({ title: '编辑收款单' });
    },

    onViewReceivable: function() {
        const receivableId = this.data.formData.receivableId;
        if (receivableId) {
            wx.navigateTo({
                url: `/pkg-finance/pages/finance/receivable/detail?id=${receivableId}`
            });
        }
    }
});
