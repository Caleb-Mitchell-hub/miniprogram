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
        api_1.getTransferDetail(orderId).then(function(order) {
            var statusMap = {
                'PENDING': '待处理',
                'SUCCESS': '已成功',
                'FAILED': '已失败',
                'CANCELLED': '已取消',
            };
            self.setData({
                order: {
                    id: order.id,
                    transferNo: order.transferNo,
                    fromAccountId: order.fromAccountId,
                    fromAccountName: order.fromAccountName || (order.fromAccount ? order.fromAccount.accountName : '-'),
                    fromAccountBalance: order.fromAccountBalance || 0,
                    toAccountId: order.toAccountId,
                    toAccountName: order.toAccountName || (order.toAccount ? order.toAccount.accountName : '-'),
                    toAccountBalance: order.toAccountBalance || 0,
                    amount: order.amount || 0,
                    fee: order.fee || 0,
                    remark: order.remark || '',
                    status: order.status,
                    statusName: statusMap[order.status] || order.status || '未知',
                    createdAt: order.createdAt || '',
                    transferTime: order.transferTime || '',
                },
                loading: false,
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载转账详情失败', err);
            self.setData({ loading: false, order: {} });
            wx.showToast({ title: (err && err.message) || '加载失败', icon: 'none' });
        });
    },
    loadProcessInfo: function() {
        var self = this;
        var order = this.data.order;
        if (!order || !order.id) return;
        Promise.all([
            api_1.getCurrentTask('TRANSFER', order.id),
            api_1.getProcessHistory('TRANSFER', order.id),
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
    onBack: function() {
        wx.navigateBack();
    },
});
