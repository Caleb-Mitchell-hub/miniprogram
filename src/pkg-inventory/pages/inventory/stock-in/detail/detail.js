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
        api_1.getStockInDetail(orderId).then(function(order) {
            var statusMap = {
                'DRAFT': '草稿',
                'CONFIRMED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已驳回',
                'CLOSED': '已关闭',
            };
            var inTypeMap = {
                'PURCHASE': '采购入库',
                'RETURN': '退货入库',
                'TRANSFER': '调拨入库',
                'OTHER': '其他',
            };
            self.setData({
                order: {
                    id: order.id,
                    inNo: order.inNo || order.stockInNo,
                    inType: order.inType,
                    inTypeName: inTypeMap[order.inType] || order.inType || '其他',
                    warehouseId: order.warehouseId,
                    warehouseName: order.warehouseName,
                    sourceType: order.sourceType,
                    sourceNo: order.sourceNo,
                    totalQuantity: order.totalQuantity || 0,
                    totalAmount: order.totalAmount || 0,
                    inspectorName: order.inspectorName,
                    qualityResult: order.qualityResult,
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
            console.error('加载入库单详情失败', err);
            // 使用模拟数据
            var mockItems = [
                { id: 1, skuName: 'iPhone 15 Pro', skuCode: 'SKU001', quantity: 10, unit: '台', costPrice: 8000, amount: 80000 },
                { id: 2, skuName: 'AirPods Pro', skuCode: 'SKU002', quantity: 20, unit: '个', costPrice: 1500, amount: 30000 },
            ];
            self.setData({
                order: {
                    id: 1,
                    inNo: 'IN20260422001',
                    inType: 'PURCHASE',
                    inTypeName: '采购入库',
                    warehouseId: 1,
                    warehouseName: '深圳仓库',
                    sourceType: 'PURCHASE',
                    sourceNo: 'PO20260401001',
                    totalQuantity: 30,
                    totalAmount: 110000,
                    inspectorName: '张三',
                    qualityResult: '合格',
                    remark: '',
                    status: 'CONFIRMED',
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
            api_1.getCurrentTask('STOCK_IN', order.id),
            api_1.getProcessHistory('STOCK_IN', order.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];
            if (!historyNodes || historyNodes.length === 0) {
                historyNodes = [
                    { nodeName: '提交入库', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                    { nodeName: '仓库主管审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '验收合格' },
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
                { nodeName: '提交入库', status: 'SUBMIT', statusText: '提交', assigneeName: '张三', endTime: '2026-04-22 10:00', comment: '', isCurrent: false },
                { nodeName: '仓库主管审批', status: 'APPROVE', statusText: '通过', assigneeName: '李经理', endTime: '2026-04-22 14:00', comment: '验收合格', isCurrent: false },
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
    onWithdraw: function() {
        var self = this;
        wx.showModal({
            title: '确认收回',
            content: '确定要收回此入库单吗？收回后将重新变为草稿状态',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '收回中...' });
                    api_1.cancelStockIn(self.data.orderId).then(function() {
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
    onBack: function() {
        wx.navigateBack();
    },
    onEdit: function() {
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/stock-in/create?id=' + this.data.orderId });
    },
    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔入库单吗？',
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
            content: '确定要提交这笔入库单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '提交中...' });
                    api_1.submitStockIn(self.data.orderId).then(function() {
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
});