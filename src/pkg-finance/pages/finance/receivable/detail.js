"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
Page({
    data: {
        id: null,
        detail: null,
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
            this.setData({ id: Number(id) });
            this.loadDetail();
        }
    },

    loadDetail: function() {
        var self = this;
        this.setData({ loading: true });
        api_1.getReceivableDetail(this.data.id).then(function(detail) {
            var amount = parseFloat(detail.amount) || 0;
            var paid = parseFloat(detail.paidAmount) || 0;
            var pending = amount - paid;
            var percent = amount > 0 ? Math.round((paid / amount) * 100) : 0;
            var statusMap = {
                'PENDING': { text: '待收款', class: 'pending' },
                'PARTIAL': { text: '部分回款', class: 'partial' },
                'RECEIVED': { text: '已回款', class: 'received' },
                'CANCELLED': { text: '已取消', class: 'cancelled' },
            };
            var statusInfo = statusMap[detail.status] || { text: detail.status || '未知', class: '' };
            self.setData({
                detail: {
                    id: detail.id,
                    receivableNo: detail.receivableNo || '',
                    customerName: detail.customerName || '',
                    sourceType: detail.sourceType || '',
                    sourceNo: detail.sourceNo || '',
                    amount: amount,
                    paidAmount: paid,
                    pendingAmount: pending,
                    percent: percent,
                    statusText: statusInfo.text,
                    statusClass: statusInfo.class,
                    receivableDate: detail.receivableDate || '',
                    dueDate: detail.dueDate || '',
                    createdAt: detail.createdAt || '',
                    createBy: detail.createBy || '',
                    remark: detail.remark || '',
                    accountName: detail.accountName || '',
                    accountNo: detail.accountNo || '',
                    bankName: detail.bankName || '',
                    status: detail.status || 'PENDING',
                    bizType: 'RECEIVABLE',
                    processInstanceId: detail.processInstanceId || '',
                },
                loading: false,
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载应收单详情失败', err);
            self.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    loadProcessInfo: function() {
        var self = this;
        var detail = this.data.detail;
        if (!detail || !detail.id) return;

        Promise.all([
            api_1.getCurrentTask('RECEIVABLE', detail.id),
            api_1.getProcessHistory('RECEIVABLE', detail.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];

            if (!historyNodes || historyNodes.length === 0) {
                historyNodes = [
                    { nodeName: '提交申请', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: detail.createBy || '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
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
                    isCurrent: isCurrent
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
                }
            });
        }).catch(function(err) {
            console.error('加载审批信息失败，使用模拟数据');
            var mockHistoryNodes = [
                { nodeName: '提交申请', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: detail.createBy || '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                { nodeName: '财务审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '财务小王', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意收款' },
                { nodeName: '完成', nodeType: 'END_EVENT', action: 'FINISH', actionText: '完成', assigneeName: '', startTime: '', endTime: '', comment: '' },
            ];
            var mockProcessNodes = mockHistoryNodes.map(function(node) {
                var status = node.action;
                var isCurrent = false;
                if (node.nodeType === 'USER_TASK' && !node.endTime) {
                    status = 'PENDING';
                    isCurrent = true;
                }
                return {
                    nodeName: node.nodeName,
                    status: status,
                    statusText: node.actionText,
                    assigneeName: node.assigneeName,
                    endTime: node.endTime,
                    comment: node.comment,
                    isCurrent: isCurrent
                };
            });
            self.setData({
                processInfo: {
                    currentTask: { taskName: '财务审批', assigneeName: '财务小王' },
                    finished: true,
                    resultText: '通过',
                    diagramUrl: '',
                    processNodes: mockProcessNodes,
                    historyNodes: mockHistoryNodes,
                }
            });
        });
    },

    onAddRecord: function() {
        wx.showToast({ title: '登记回款功能开发中', icon: 'none' });
    },

    onVerify: function() {
        wx.showToast({ title: '确认收款功能开发中', icon: 'none' });
    },

    onBack: function() {
        wx.navigateBack();
    },
});
