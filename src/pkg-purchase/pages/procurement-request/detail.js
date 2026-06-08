"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
Page({
    data: {
        id: null,
        order: {
            id: null,
            requestNo: '',
            createdAt: '',
            applicantName: '',
            expectedDate: '',
            reason: '',
            remark: '',
            status: '',
            statusName: '',
            totalAmount: 0,
            items: [],
            purchaseOrderId: null,
            purchaseOrderNo: '',
            convertedAt: '',
            supplierName: '',
            bizType: 'PROCUREMENT_REQUEST',
            processInstanceId: '',
        },
        processInfo: {
            currentTask: null,
            finished: false,
            resultText: '',
            diagramUrl: '',
            historyNodes: [],
        },
        showWithdraw: false,
    },

    onLoad: function(options) {
        var id = options.id;
        if (id) {
            this.setData({ id: Number(id) });
            this.loadData(Number(id));
        }
    },

    loadData: function(id) {
        var self = this;
        // 模拟数据 - 后端完成后替换为真实API
        var mockData = {
            id: id,
            requestNo: 'PR20260422001',
            createdAt: '2026-04-22 10:30',
            applicantName: '张三',
            expectedDate: '2026-04-25',
            reason: '生产急需原材料',
            remark: '',
            status: 'CONFIRMED',
            statusName: '待审批',
            totalAmount: 5000,
            items: [
                { id: 1, skuName: '原材料A', skuCode: 'SKU001', quantity: 100, unit: '个', unitPrice: 30, amount: 3000 },
                { id: 2, skuName: '原材料B', skuCode: 'SKU002', quantity: 50, unit: '个', unitPrice: 40, amount: 2000 },
            ],
            purchaseOrderId: null,
            purchaseOrderNo: '',
            convertedAt: '',
            supplierName: '',
            bizType: 'PROCUREMENT_REQUEST',
            processInstanceId: 'proc-001',
        };

        // 模拟审批信息
        var mockProcessInfo = {
            currentTask: {
                taskId: 'task-001',
                taskName: '部门主管审批',
                assigneeName: '李经理',
            },
            finished: false,
            resultText: '',
            diagramUrl: '',
            historyNodes: [
                { nodeName: '提交申请', nodeType: 'START_EVENT', assigneeName: '张三', action: 'SUBMIT', actionText: '提交', startTime: '2026-04-22 10:00', comment: '' },
                { nodeName: '部门主管审批', nodeType: 'USER_TASK', assigneeName: '李经理', action: 'PENDING', actionText: '待审批', startTime: '2026-04-22 10:05', comment: '' },
                { nodeName: '完成', nodeType: 'END_EVENT', assigneeName: '', action: 'FINISH', actionText: '完成', startTime: '', comment: '' },
            ],
        };

        setTimeout(function() {
            self.setData({
                order: mockData,
                processInfo: mockProcessInfo,
                showWithdraw: mockData.status === 'CONFIRMED'
            });
        }, 300);
    },

    // 加载审批流程信息
    loadProcessInfo: function() {
        var self = this;
        var order = this.data.order;
        if (order.status === 'DRAFT' || !order.bizType || !order.id) return;

        Promise.all([
            api_1.getCurrentTask(order.bizType, order.id),
            api_1.getProcessHistory(order.bizType, order.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1];
            self.setData({
                processInfo: {
                    currentTask: currentTask,
                    finished: historyData.finished,
                    resultText: historyData.resultText || '',
                    diagramUrl: historyData.diagramUrl || '',
                    historyNodes: historyData.historyNodes || [],
                }
            });
        }).catch(function(err) {
            console.error('加载审批信息失败', err);
        });
    },

    onEdit: function() {
        wx.navigateTo({ url: '/pkg-purchase/pages/procurement-request/create?id=' + this.data.id });
    },

    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这条请购单吗？',
            success: function(res) {
                if (res.confirm) {
                    wx.showToast({ title: '删除成功', icon: 'success' });
                    setTimeout(function() {
                        wx.navigateBack();
                    }, 1500);
                }
            }
        });
    },

    onSubmit: function() {
        var self = this;
        wx.showModal({
            title: '确认提交',
            content: '确定要提交审批吗？',
            success: function(res) {
                if (res.confirm) {
                    // 调用提交审批API
                    var order = self.data.order;
                    api_1.submitForApproval(order.bizType, order.id, 'procurement_approval').then(function() {
                        wx.showToast({ title: '提交成功', icon: 'success' });
                        self.loadData(order.id);
                    }).catch(function(err) {
                        wx.showToast({ title: err.message || '提交失败', icon: 'none' });
                    });
                }
            }
        });
    },

    onWithdraw: function() {
        var self = this;
        wx.showModal({
            title: '确认收回',
            content: '确定要收回此请购单吗？收回后将重新变为草稿状态',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '收回中...' });
                    api_1.cancelProcurementRequest(self.data.id).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '已收回', icon: 'success' });
                        self.loadData(self.data.id);
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '收回失败', icon: 'none' });
                    });
                }
            }
        });
    },

    onApprove: function() {
        var self = this;
        wx.showModal({
            title: '审批通过',
            content: '确认审批通过？',
            success: function(res) {
                if (res.confirm) {
                    wx.showToast({ title: '审批通过', icon: 'success' });
                    setTimeout(function() {
                        wx.navigateBack();
                    }, 1500);
                }
            }
        });
    },

    onReject: function() {
        wx.showModal({
            title: '审批拒绝',
            content: '确定要拒绝该申请？',
            success: function(res) {
                if (res.confirm) {
                    wx.showToast({ title: '已拒绝', icon: 'none' });
                    setTimeout(function() {
                        wx.navigateBack();
                    }, 1500);
                }
            }
        });
    },

    onConvert: function() {
        wx.navigateTo({ url: '/pkg-purchase/pages/procurement-request/convert?id=' + this.data.id });
    },

    onViewPurchaseOrder: function(e) {
        var id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/detail?id=' + id });
    },
});