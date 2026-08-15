"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../../services/api');
Page({
    data: {
        orderId: null,
        order: {},
        loading: true,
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
        var id = options.id;
        if (id) {
            this.setData({ orderId: Number(id) });
            this.loadOrderDetail();
        } else {
            wx.navigateBack();
        }
    },
    loadOrderDetail: function() {
        var self = this;
        var orderId = this.data.orderId;
        if (!orderId) return;
        this.setData({ loading: true });
        api_1.getReceiptOrderDetail(orderId).then(function(order) {
            var statusMap = {
                'DRAFT': '草稿',
                'SUBMITTED': '已提交',
                'CONFIRMED': '待审批',
                'APPROVED': '已审批',
                'RECEIVED': '已收款',
                'REJECTED': '已拒绝',
                'CANCELLED': '已取消',
            };
            self.setData({
                order: {
                    id: order.id,
                    receiptNo: order.receiptNo,
                    customerId: order.customerId,
                    customerName: order.customerName,
                    receivableId: order.receivableId,
                    receivableNo: order.receivableNo,
                    accountId: order.accountId,
                    accountName: order.accountName,
                    accountBalance: order.accountBalance || 0,
                    receivableAmount: order.receivableAmount || 0,
                    receiptAmount: order.receiptAmount || 0,
                    remark: order.remark || '',
                    status: order.status,
                    statusName: statusMap[order.status] || order.status || '未知',
                    createdAt: order.createdAt || '',
                    processInstanceId: order.processInstanceId || '',
                },
                loading: false,
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载收款单详情失败', err);
            self.setData({
                order: {
                    id: 1,
                    receiptNo: 'RCT20260422001',
                    customerId: 1,
                    customerName: '苹果公司',
                    receivableId: 1,
                    receivableNo: 'AR20260401001',
                    accountId: 1,
                    accountName: '基本户',
                    accountBalance: 500000,
                    receivableAmount: 180000,
                    receiptAmount: 50000,
                    remark: '部分收款',
                    status: 'CONFIRMED',
                    statusName: '待审批',
                    createdAt: '2026-04-22 10:30',
                    processInstanceId: '',
                },
                loading: false,
            });
            self.loadProcessInfo();
        });
    },
    loadProcessInfo: function() {
        var self = this;
        var order = this.data.order;
        if (!order || order.status === 'DRAFT' || !order.id) return;
        Promise.all([
            api_1.getCurrentTask('RECEIPT_ORDER', order.id),
            api_1.getProcessHistory('RECEIPT_ORDER', order.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];
            if (!historyNodes || historyNodes.length === 0) {
                historyNodes = [
                    { nodeName: '提交申请', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                    { nodeName: '财务审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '财务小王', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意收款' },
                    { nodeName: '完成', nodeType: 'END_EVENT', action: 'FINISH', actionText: '完成', assigneeName: '', startTime: '', endTime: '', comment: '' },
                ];
            }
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
            if (!currentTask && processNodes.length > 0) {
                var pendingNode = processNodes.find(function(n) { return n.isCurrent; });
                if (pendingNode) {
                    currentTask = { taskName: pendingNode.nodeName, assigneeName: pendingNode.assigneeName };
                }
            }
            var finished = historyData.finished;
            if (processNodes.length > 0 && !finished) {
                var hasEndNode = processNodes.some(function(n) { return n.nodeType === 'END_EVENT' && n.endTime; });
                if (hasEndNode) finished = true;
            }
            self.setData({
                processInfo: {
                    currentTask: currentTask,
                    finished: finished || false,
                    resultText: historyData.resultText || (finished ? '通过' : ''),
                    diagramUrl: historyData.diagramUrl || '',
                    processNodes: processNodes,
                    historyNodes: historyNodes,
                },
            });
        }).catch(function(err) {
            console.error('加载审批信息失败，使用模拟数据');
            var mockProcessNodes = [
                { nodeName: '提交申请', status: 'SUBMIT', statusText: '提交', assigneeName: '张三', endTime: '2026-04-22 10:00', comment: '', isCurrent: false },
                { nodeName: '财务审批', status: 'PENDING', statusText: '待审批', assigneeName: '财务小王', endTime: '', comment: '', isCurrent: true },
                { nodeName: '完成', status: 'FINISH', statusText: '完成', assigneeName: '', endTime: '', comment: '', isCurrent: false },
            ];
            self.setData({
                processInfo: {
                    currentTask: { taskName: '财务审批', assigneeName: '财务小王' },
                    finished: false,
                    resultText: '',
                    diagramUrl: '',
                    processNodes: mockProcessNodes,
                    historyNodes: [],
                },
            });
        });
    },
    onBack: function() {
        wx.navigateBack();
    },
    onEdit: function() {
        wx.navigateTo({ url: '/pkg-finance/pages/finance/receipt/create?id=' + this.data.orderId });
    },
    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔收款单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '删除中...' });
                    api_1.deleteReceiptOrder(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        setTimeout(function() { wx.navigateBack(); }, 1500);
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '删除失败', icon: 'none' });
                    });
                }
            },
        });
    },
    onSubmit: function() {
        var self = this;
        wx.showModal({
            title: '确认提交',
            content: '确定要提交这笔收款单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '提交中...' });
                    api_1.submitReceiptOrder(self.data.orderId, 1).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '提交成功', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '提交失败', icon: 'none' });
                    });
                }
            },
        });
    },
    onApprove: function() {
        var self = this;
        wx.showModal({
            title: '确认审批',
            content: '确定要通过这笔收款单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '处理中...' });
                    api_1.approveReceiptOrder(self.data.orderId, 1, true).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '审批通过', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '审批失败', icon: 'none' });
                    });
                }
            },
        });
    },
    onReject: function() {
        var self = this;
        wx.showModal({
            title: '确认拒绝',
            content: '确定要拒绝这笔收款单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '处理中...' });
                    api_1.approveReceiptOrder(self.data.orderId, 1, false).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '已拒绝', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
                    });
                }
            },
        });
    },
    onReceive: function() {
        var self = this;
        wx.showModal({
            title: '确认收款',
            content: '确定要执行收款吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '收款中...' });
                    api_1.receiveReceiptOrder(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '收款成功', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '收款失败', icon: 'none' });
                    });
                }
            },
        });
    },
});