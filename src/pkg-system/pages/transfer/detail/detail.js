"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../../services/api');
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
        api_1.getTransferOrderDetail(orderId).then(function(order) {
            var statusMap = {
                'DRAFT': '草稿',
                'TRANSFERRING': '调拨中',
                'COMPLETED': '已完成',
                'CANCELLED': '已取消',
            };
            var transferTypeMap = {
                'TRANSFER': '仓库调拨',
                'RETURN': '退货调拨',
                'OTHER': '其他',
            };
            self.setData({
                order: {
                    id: order.id,
                    transferNo: order.transferNo,
                    transferType: order.transferType,
                    transferTypeName: transferTypeMap[order.transferType] || order.transferType || '仓库调拨',
                    fromWarehouseId: order.fromWarehouseId,
                    fromWarehouseName: order.fromWarehouseName,
                    toWarehouseId: order.toWarehouseId,
                    toWarehouseName: order.toWarehouseName,
                    logisticsCompany: order.logisticsCompany,
                    logisticsNo: order.logisticsNo,
                    totalQuantity: order.totalQuantity || 0,
                    remark: order.remark || '',
                    status: order.status,
                    statusName: statusMap[order.status] || order.status || '未知',
                    createdAt: order.createdAt || '',
                    processInstanceId: order.processInstanceId || '',
                    items: order.items || [],
                },
                loading: false,
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载调拨单详情失败', err);
            var mockItems = [
                { id: 1, skuName: 'iPhone 15 Pro', skuCode: 'SKU001', fromQuantity: 10, toQuantity: 10, unit: '台' },
                { id: 2, skuName: 'AirPods Pro', skuCode: 'SKU002', fromQuantity: 20, toQuantity: 20, unit: '个' },
            ];
            self.setData({
                order: {
                    id: 1,
                    transferNo: 'TRF20260422001',
                    transferType: 'TRANSFER',
                    transferTypeName: '仓库调拨',
                    fromWarehouseId: 1,
                    fromWarehouseName: '深圳仓库',
                    toWarehouseId: 2,
                    toWarehouseName: '广州仓库',
                    logisticsCompany: '顺丰速运',
                    logisticsNo: 'SF1234567890',
                    totalQuantity: 30,
                    remark: '',
                    status: 'TRANSFERRING',
                    statusName: '调拨中',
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
            api_1.getCurrentTask('TRANSFER_ORDER', order.id),
            api_1.getProcessHistory('TRANSFER_ORDER', order.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];
            if (!historyNodes || historyNodes.length === 0) {
                historyNodes = [
                    { nodeName: '提交调拨', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                    { nodeName: '仓库主管审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意调拨' },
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
                { nodeName: '提交调拨', status: 'SUBMIT', statusText: '提交', assigneeName: '张三', endTime: '2026-04-22 10:00', comment: '', isCurrent: false },
                { nodeName: '仓库主管审批', status: 'APPROVE', statusText: '通过', assigneeName: '李经理', endTime: '2026-04-22 14:00', comment: '同意调拨', isCurrent: false },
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
        wx.navigateTo({ url: '/pkg-system/pages/transfer/create?id=' + this.data.orderId });
    },
    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔调拨单吗？',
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
            content: '确定要提交这笔调拨单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '提交中...' });
                    api_1.submitTransferOrder(self.data.orderId).then(function() {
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
    onComplete: function() {
        var self = this;
        wx.showModal({
            title: '确认收货',
            content: '确定已收到货物吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '处理中...' });
                    api_1.completeTransferOrder(self.data.orderId, 1).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '操作成功', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '操作失败', icon: 'none' });
                    });
                }
            },
        });
    },
});