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
            bizType: 'PURCHASE_REQUISITION',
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
        if (!id) return;

        var statusMap = {
            'DRAFT': '草稿',
            'CONFIRMED': '已提交',
            'APPROVED': '已审批',
            'REJECTED': '已驳回',
            'CANCELLED': '已取消',
        };

        api_1.getProcurementRequestDetail(id).then(function(order) {
            var items = order.items || [];
            var totalAmount = items.reduce(function(sum, it) {
                return sum + (it.amount || (it.quantity || 0) * (it.unitPrice || 0));
            }, 0);

            var orderData = {
                id: order.id,
                requestNo: order.requestNo || order.requisitionNo || '',
                createdAt: order.createdAt || '',
                applicantName: order.applicantName || '',
                expectedDate: order.expectedDate || '',
                reason: order.reason || order.title || '',
                remark: order.remark || '',
                status: order.status,
                statusName: statusMap[order.status] || order.status || '未知',
                totalAmount: totalAmount,
                items: items,
                purchaseOrderId: order.purchaseOrderId || null,
                purchaseOrderNo: order.purchaseOrderNo || '',
                convertedAt: order.convertedAt || '',
                supplierName: order.supplierName || '',
                bizType: 'PURCHASE_REQUISITION',
                processInstanceId: order.processInstanceId || '',
            };

            self.setData({
                order: orderData,
                showWithdraw: order.status === 'CONFIRMED',
            });
            self.loadProcessInfo();
        }).catch(function(err) {
            console.warn('加载请购单详情失败', err);
            wx.showToast({ title: (err && err.message) || '加载失败', icon: 'none' });
        });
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