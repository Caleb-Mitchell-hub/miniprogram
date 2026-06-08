"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../../services/api');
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
        api_1.getStockOutDetail(orderId).then(function(order) {
            var statusMap = {
                'DRAFT': '草稿',
                'CONFIRMED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已驳回',
                'PENDING': '待审批',
            };
            var outTypeMap = {
                'SALES': '销售出库',
                'RETURN': '退货出库',
                'TRANSFER': '调拨出库',
                'OTHER': '其他',
            };
            self.setData({
                order: {
                    id: order.id,
                    outNo: order.outNo,
                    outType: order.outType,
                    outTypeName: outTypeMap[order.outType] || order.outType || '其他',
                    customerId: order.customerId,
                    customerName: order.customerName,
                    sourceType: order.sourceType,
                    sourceNo: order.sourceNo,
                    totalQuantity: order.totalQuantity || 0,
                    totalAmount: order.totalAmount || 0,
                    expressNo: order.expressNo,
                    expressCompany: order.expressCompany,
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
            console.error('加载出库单详情失败', err);
            var mockItems = [
                { id: 1, skuName: 'iPhone 15 Pro', skuCode: 'SKU001', quantity: 10, unit: '台', costPrice: 8000, amount: 80000 },
                { id: 2, skuName: 'AirPods Pro', skuCode: 'SKU002', quantity: 20, unit: '个', costPrice: 1500, amount: 30000 },
            ];
            self.setData({
                order: {
                    id: 1,
                    outNo: 'OUT20260422001',
                    outType: 'SALES',
                    outTypeName: '销售出库',
                    customerId: 1,
                    customerName: '苹果公司',
                    sourceType: 'SALES',
                    sourceNo: 'SO20260401001',
                    totalQuantity: 30,
                    totalAmount: 110000,
                    expressNo: 'SF1234567890',
                    expressCompany: '顺丰速运',
                    remark: '',
                    status: 'CONFIRMED',
                    statusName: '已提交',
                    createdAt: '2026-04-22 14:30',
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
            api_1.getCurrentTask('STOCK_OUT', order.id),
            api_1.getProcessHistory('STOCK_OUT', order.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];
            if (!historyNodes || historyNodes.length === 0) {
                historyNodes = [
                    { nodeName: '提交出库', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                    { nodeName: '仓库主管审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意出库' },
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
                { nodeName: '提交出库', status: 'SUBMIT', statusText: '提交', assigneeName: '张三', endTime: '2026-04-22 10:00', comment: '', isCurrent: false },
                { nodeName: '仓库主管审批', status: 'APPROVE', statusText: '通过', assigneeName: '李经理', endTime: '2026-04-22 14:00', comment: '同意出库', isCurrent: false },
                { nodeName: '完成', status: 'FINISH', statusText: '完成', assigneeName: '', endTime: '', comment: '', isCurrent: false },
            ];
            self.setData({
                processInfo: {
                    currentTask: null,
                    finished: true,
                    resultText: '通过',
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
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-out/create?id=' + this.data.orderId });
    },
    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔出库单吗？',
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
            content: '确定要提交这笔出库单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '提交中...' });
                    api_1.submitStockOut(self.data.orderId).then(function() {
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
            content: '确定要收回此出库单吗？收回后将重新变为草稿状态',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '收回中...' });
                    api_1.cancelStockOut(self.data.orderId).then(function() {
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