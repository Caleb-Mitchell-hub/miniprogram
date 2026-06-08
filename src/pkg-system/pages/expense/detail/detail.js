"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
Page({
    data: {
        orderId: null,
        order: {},
        loading: true,
        showWithdraw: false,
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
        api_1.getExpenseDetail(orderId).then(function(order) {
            var statusMap = {
                'DRAFT': '草稿',
                'SUBMITTED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已驳回',
                'PAID': '已付款',
            };
            var expenseTypeMap = {
                'TRAVEL': '差旅费',
                'MEAL': '餐饮费',
                'TRANSPORT': '交通费',
                'ACCOMMODATION': '住宿费',
                'COMMUNICATION': '通讯费',
                'ENTERTAINMENT': '招待费',
                'OTHER': '其他',
            };
            self.setData({
                order: {
                    id: order.id,
                    reimbursementNo: order.reimbursementNo,
                    expenseType: order.expenseType,
                    expenseTypeName: expenseTypeMap[order.expenseType] || order.expenseType || '其他',
                    applicantName: order.applicantName,
                    departmentName: order.departmentName,
                    totalAmount: order.amount || 0,
                    remark: order.remark || '',
                    status: order.status,
                    statusName: statusMap[order.status] || order.status || '未知',
                    createdAt: order.createdAt || '',
                    processInstanceId: order.processInstanceId || '',
                    items: order.items || [],
                },
                showWithdraw: order.status === 'CONFIRMED',
                loading: false,
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载报销单详情失败', err);
            var mockItems = [
                { id: 1, expenseTypeName: '差旅费', expenseDate: '2026-04-20', amount: 3000, description: '深圳出差往返机票' },
                { id: 2, expenseTypeName: '交通费', expenseDate: '2026-04-20', amount: 200, description: '深圳市区交通' },
                { id: 3, expenseTypeName: '住宿费', expenseDate: '2026-04-20', amount: 800, description: '深圳酒店住宿1晚' },
            ];
            self.setData({
                order: {
                    id: 1,
                    reimbursementNo: 'EXP20260422001',
                    expenseType: 'TRAVEL',
                    expenseTypeName: '差旅费',
                    applicantName: '张三',
                    departmentName: '销售部',
                    totalAmount: 4000,
                    remark: '深圳客户拜访',
                    status: 'SUBMITTED',
                    statusName: '已提交',
                    createdAt: '2026-04-22 10:30',
                    processInstanceId: '',
                    items: mockItems,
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
            api_1.getCurrentTask('EXPENSE', order.id),
            api_1.getProcessHistory('EXPENSE', order.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];
            if (!historyNodes || historyNodes.length === 0) {
                historyNodes = [
                    { nodeName: '提交申请', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                    { nodeName: '部门领导审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意报销' },
                    { nodeName: '财务审批', nodeType: 'USER_TASK', action: 'PENDING', actionText: '待审批', assigneeName: '财务小王', startTime: '2026-04-22 14:01', endTime: '', comment: '' },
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
                { nodeName: '部门领导审批', status: 'APPROVE', statusText: '通过', assigneeName: '李经理', endTime: '2026-04-22 14:00', comment: '同意报销', isCurrent: false },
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
        wx.navigateTo({ url: '/pkg-system/pages/expense/create?id=' + this.data.orderId });
    },
    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔报销单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showToast({ title: '删除功能开发中', icon: 'none' });
                }
            },
        });
    },
    onSubmit: function() {
        var self = this;
        wx.showModal({
            title: '确认提交',
            content: '确定要提交这笔报销单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '提交中...' });
                    api_1.submitExpense(self.data.orderId).then(function() {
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
    onWithdraw: function() {
        var self = this;
        wx.showModal({
            title: '确认收回',
            content: '确定要收回此报销单吗？收回后将重新变为草稿状态',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '收回中...' });
                    api_1.cancelExpense(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '已收回', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '收回失败', icon: 'none' });
                    });
                }
            },
        });
    },
});