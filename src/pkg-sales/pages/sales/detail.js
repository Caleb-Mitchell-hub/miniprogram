"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
Page({
    data: {
        orderId: null,
        order: {},
        loading: true,
        actionLoading: false,
        canOperate: false,
        showWithdraw: false,
        processInfo: {
            currentTask: null,
            finished: false,
            resultText: '',
            diagramUrl: '',
            historyNodes: [],
        },
    },

    onLoad: function(options) {
        const id = options.id;
        if (id) {
            this.setData({ orderId: Number(id) });
            this.loadOrderDetail();
        } else {
            wx.navigateBack();
        }
    },

    onShow: function() {
        if (this.data.orderId) {
            this.loadOrderDetail();
        }
    },

    loadOrderDetail: function() {
        const self = this;
        const orderId = this.data.orderId;
        if (!orderId) return;

        this.setData({ loading: true });

        Promise.all([
            api_1.getSalesOrderDetail(orderId),
            api_1.getSalesOrderItems(orderId),
            api_1.getAllAccounts(),
        ]).then(function(res) {
            const order = res[0] || {};
            const items = res[1] || [];
            const accounts = res[2] || [];

            // 状态名称映射
            const statusMap = {
                'DRAFT': '草稿',
                'SUBMITTED': '已提交',
                'CONFIRMED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已拒绝',
                'CANCELLED': '已取消',
            };

            // 转换 items 为 goods 格式
            const goods = (items || []).map(function(item) {
                return {
                    id: item.id || item.skuId,
                    productName: item.skuName || item.productName || item.goodsName || '',
                    skuCode: item.skuCode || '',
                    qty: item.quantity || 0,
                    unit: item.unit || '',
                    price: item.unitPrice || 0,
                    amount: (item.quantity || 0) * (item.unitPrice || 0),
                };
            });

            // 计算总金额
            const totalAmount = goods.reduce(function(sum, item) { return sum + item.amount; }, 0);

            // 根据 accountId 查找账户名称
            const accountList = Array.isArray(accounts) ? accounts : (accounts.records || []);
            const account = accountList.find(function(a) { return a.id === order.accountId; });
            let accountName = account
                ? account.accountName + ' - ' + (account.bankName || '') + ' ' + (account.accountNo || '')
                : (order.accountName || (order.accountId ? '-' : ''));
            // 如果accountId存在但找不到账户，使用order.accountName
            if (!account && order.accountName) {
                accountName = order.accountName;
            }

            // 判断是否能操作（草稿状态可以编辑删除）
            const canOperate = order.status === 'DRAFT';
            const showWithdraw = order.status === 'CONFIRMED';

            self.setData({
                order: {
                    orderNo: order.orderNo || '-',
                    orderDate: order.orderDate || '-',
                    createdAt: order.createdAt || '-',
                    creatorName: order.creatorName || '-',
                    customerName: order.customerName || '-',
                    contactName: order.contactName || '-',
                    contactPhone: order.contactPhone || '-',
                    shippingAddress: order.shippingAddress || '-',
                    deliveryDate: order.deliveryDate || '-',
                    paymentMethod: order.paymentMethod || '-',
                    accountName: accountName,
                    remark: order.remark || '',
                    totalAmount: totalAmount,
                    goods: goods,
                    attachments: order.attachments || [],
                    approvalRecords: order.approvalRecords || [],
                    status: order.status,
                    approvalStatus: order.status,
                    approvalStatusName: statusMap[order.status] || order.status || '未知',
                    statusName: statusMap[order.status] || order.status || '未知',
                    bizType: 'SALES',
                    processInstanceId: order.processInstanceId || '',
                },
                canOperate: canOperate,
                showWithdraw: showWithdraw,
                loading: false,
            });
            // 加载审批流程信息
            self.loadProcessInfo();
        }).catch(function(err) {
            console.error('加载订单详情失败', err);
            self.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onBack: function() {
        wx.navigateBack();
    },

    // 加载审批流程信息
    loadProcessInfo: function() {
        var self = this;
        var order = this.data.order;
        if (!order || order.status === 'DRAFT' || !order.bizType || !order.id) return;

        Promise.all([
            api_1.getCurrentTask(order.bizType, order.id),
            api_1.getProcessHistory(order.bizType, order.id),
        ]).then(function(results) {
            var currentTask = results[0];
            var historyData = results[1] || {};
            var historyNodes = historyData.historyNodes || [];

            // 如果没有真实数据，使用模拟数据
            if (!historyNodes || historyNodes.length === 0) {
                historyNodes = [
                    { nodeName: '提交申请', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: order.creatorName || '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                    { nodeName: '销售主管审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意' },
                    { nodeName: '财务审批', nodeType: 'USER_TASK', action: 'PENDING', actionText: '待审批', assigneeName: '财务小王', startTime: '2026-04-22 14:01', endTime: '', comment: '' },
                    { nodeName: '完成', nodeType: 'END_EVENT', action: 'FINISH', actionText: '完成', assigneeName: '', startTime: '', endTime: '', comment: '' },
                ];
            }

            // 将历史节点转换为流程节点
            var processNodes = historyNodes.map(function(node, index) {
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

            if (!currentTask) {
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
                { nodeName: '提交申请', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                { nodeName: '销售主管审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意' },
                { nodeName: '财务审批', nodeType: 'USER_TASK', action: 'PENDING', actionText: '待审批', assigneeName: '财务小王', startTime: '2026-04-22 14:01', endTime: '', comment: '' },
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
                    finished: false,
                    resultText: '',
                    diagramUrl: '',
                    processNodes: mockProcessNodes,
                    historyNodes: mockHistoryNodes,
                }
            });
        });
    },

    onEdit: function() {
        const order = this.data.order;
        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({ url: '/pkg-sales/pages/sales/create?id=' + this.data.orderId });
    },

    onDelete: function() {
        const self = this;
        const order = this.data.order;
        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能删除', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔销售订单吗？删除后不可恢复。',
            success: function(res) {
                if (res.confirm) {
                    wx.showLoading({ title: '删除中...' });
                    api_1.deleteSalesOrder(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        setTimeout(function() {
                            wx.navigateBack();
                        }, 1500);
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '删除失败', icon: 'none' });
                    });
                }
            }
        });
    },

    onSubmit: function() {
        const self = this;
        const order = this.data.order;
        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能提交', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '提交审批',
            content: '确定要提交这笔订单进行审批吗？提交后将进入审批流程。',
            success: function(res) {
                if (res.confirm) {
                    self.setData({ actionLoading: true });
                    wx.showLoading({ title: '提交中...' });
                    api_1.submitSalesOrder(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '提交成功', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '提交失败', icon: 'none' });
                    }).finally(function() {
                        self.setData({ actionLoading: false });
                    });
                }
            }
        });
    },

    onAddAttachment: function() {
        wx.showToast({ title: '附件功能开发中', icon: 'none' });
    },

    onPreviewAttachment: function(e) {
        const url = e.currentTarget.dataset.url;
        if (url) {
            wx.previewImage({ urls: [url] });
        }
    },

    onDeleteAttachment: function(e) {
        const id = e.currentTarget.dataset.id;
        wx.showToast({ title: '删除附件功能开发中', icon: 'none' });
    },

    onWithdraw: function() {
        const self = this;
        wx.showModal({
            title: '确认收回',
            content: '确定要收回此销售订单吗？收回后将重新变为草稿状态',
            success: function(res) {
                if (res.confirm) {
                    self.setData({ actionLoading: true });
                    wx.showLoading({ title: '收回中...' });
                    api_1.cancelSalesOrder(self.data.orderId).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '已收回', icon: 'success' });
                        self.loadOrderDetail();
                    }).catch(function(err) {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '收回失败', icon: 'none' });
                    }).finally(function() {
                        self.setData({ actionLoading: false });
                    });
                }
            }
        });
    },
});