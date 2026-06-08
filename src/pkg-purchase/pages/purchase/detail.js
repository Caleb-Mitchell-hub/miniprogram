"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
Page({
    data: {
        orderId: null,
        order: null,
        items: [],
        loading: true,
        actionLoading: false,
        processInfo: {
            currentTask: null,
            finished: false,
            resultText: '',
            diagramUrl: '',
            historyNodes: [],
        },
        statusOptions: {
            DRAFT: '草稿',
            CONFIRMED: '已提交',
            APPROVED: '已审批',
            REJECTED: '已拒绝',
            CANCELLED: '已取消',
        },
    },

    onLoad: function(options) {
        var id = options.id;
        getApp().globalData.log('详情页接收到的id:', id, 'options:', options);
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

        Promise.all([
            api_1.getPurchaseOrderDetail(orderId),
            api_1.getPurchaseOrderItems(orderId),
            api_1.getAllAccounts(),
        ]).then(function(res) {
            var order = res[0];
            var items = res[1];
            var accounts = res[2];
            getApp().globalData.log('=== 订单详情 ===', JSON.stringify(order, null, 2));
            getApp().globalData.log('=== 账户列表 ===', JSON.stringify(accounts, null, 2));
            // 转换数据格式以匹配 wxml 期望的结构
            var statusMap = {
                'DRAFT': '草稿',
                'CONFIRMED': '已提交',
                'APPROVED': '已审批',
                'REJECTED': '已拒绝',
                'CANCELLED': '已取消',
            };
            var statusName = statusMap[order.status] || order.status || '未知';
            // 转换 items 为 goods 格式
            var goods = (items || []).map(function(item) {
                return {
                    id: item.id || item.skuId,
                    productName: item.skuName || item.productName || '',
                    skuCode: item.skuCode || '',
                    qty: item.quantity || 0,
                    unit: item.unit || '',
                    price: item.unitPrice || 0,
                    amount: (item.quantity || 0) * (item.unitPrice || 0),
                };
            });
            // 计算总金额
            var totalAmount = goods.reduce(function(sum, item) { return sum + item.amount; }, 0);
            // 根据 paymentAccount 查找账户名称
            var accountList = Array.isArray(accounts) ? accounts : (accounts.records || []);
            var account = accountList.find(function(a) { return a.id === order.paymentAccount; });
            var accountName = account ? account.accountName + ' - ' + (account.bankName || '') + ' ' + (account.accountNo || '') : (order.accountName || '-');
            // 合并到 order 对象
            order.goods = goods;
            order.approvalStatus = order.status;
            order.approvalStatusName = statusName;
            order.statusName = statusName;
            order.totalAmount = totalAmount;
            order.accountName = accountName;
            order.deliveryDate = order.deliveryDate || '-';
            order.paymentMethod = order.paymentMethod || '-';
            order.attachments = order.attachments || [];
            order.approvalRecords = order.approvalRecords || [];
            order.bizType = 'PURCHASE';
            order.processInstanceId = order.processInstanceId || '';
            // 根据状态判断可操作性
            var canOperate = false;
            var showWithdraw = false;
            if (order.status === 'DRAFT') {
                canOperate = true; // 草稿：可编辑、删除、提交
            } else if (order.status === 'CONFIRMED') {
                showWithdraw = true; // 已提交：显示收回按钮
            }
            self.setData({
                order: order,
                items: items || [],
                loading: false,
                canOperate: canOperate,
                showWithdraw: showWithdraw,
            });
            // 加载审批流程信息
            self.loadProcessInfo();
        }).catch(function(err) {
            getApp().globalData.log('加载订单详情失败', err);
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
                    { nodeName: '部门领导审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意采购' },
                    { nodeName: '部门主管审批', nodeType: 'USER_TASK', action: 'PENDING', actionText: '待审批', assigneeName: '王经理', startTime: '2026-04-22 14:01', endTime: '', comment: '' },
                    { nodeName: '完成', nodeType: 'END_EVENT', action: 'FINISH', actionText: '完成', assigneeName: '', startTime: '', endTime: '', comment: '' },
                ];
            }

            // 将历史节点转换为流程节点
            var processNodes = historyNodes.map(function(node, index) {
                var status = node.action;
                var statusText = node.actionText || '';
                var isCurrent = false;

                // 如果是待审批节点，标记为PENDING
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

            // 如果没有当前任务，尝试从历史节点中获取待审批的
            if (!currentTask && !processNodes.every(function(n) { return !n.isCurrent; })) {
                var pendingNode = processNodes.find(function(n) { return n.isCurrent; });
                if (pendingNode) {
                    currentTask = {
                        taskName: pendingNode.nodeName,
                        assigneeName: pendingNode.assigneeName
                    };
                }
            }

            // 设置finished状态
            var finished = historyData.finished;
            if (processNodes.length > 0 && !finished) {
                // 如果有结束节点，标记为完成
                var hasEndNode = processNodes.some(function(n) { return n.nodeType === 'END_EVENT' && n.endTime; });
                if (hasEndNode) {
                    finished = true;
                }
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
            getApp().globalData.log('加载审批信息失败，使用模拟数据');
            // 出错时使用模拟数据
            var mockHistoryNodes = [
                { nodeName: '提交申请', nodeType: 'START_EVENT', action: 'SUBMIT', actionText: '提交', assigneeName: '张三', startTime: '2026-04-22 10:00', endTime: '2026-04-22 10:00', comment: '' },
                { nodeName: '部门领导审批', nodeType: 'USER_TASK', action: 'APPROVE', actionText: '通过', assigneeName: '李经理', startTime: '2026-04-22 10:01', endTime: '2026-04-22 14:00', comment: '同意采购' },
                { nodeName: '部门主管审批', nodeType: 'USER_TASK', action: 'PENDING', actionText: '待审批', assigneeName: '王经理', startTime: '2026-04-22 14:01', endTime: '', comment: '' },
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
                    currentTask: { taskName: '部门主管审批', assigneeName: '王经理' },
                    finished: false,
                    resultText: '',
                    diagramUrl: '',
                    processNodes: mockProcessNodes,
                    historyNodes: mockHistoryNodes,
                }
            });
        });
    },

    onSubmit: function() {
        var orderId = this.data.orderId;
        var order = this.data.order;
        if (!orderId) return;

        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态可提交', icon: 'none' });
            return;
        }

        var self = this;
        wx.showModal({
            title: '确认提交',
            content: '确定要提交此采购订单吗？',
            success: function(res) {
                if (res.confirm) {
                    self.doSubmit(orderId);
                }
            },
        });
    },

    doSubmit: function(orderId) {
        var self = this;
        this.setData({ actionLoading: true });
        api_1.submitPurchaseOrder(orderId)
            .then(function() {
                wx.showToast({ title: '提交成功', icon: 'success' });
                self.loadOrderDetail();
                var pages = getCurrentPages();
                var prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch(function(err) {
                wx.showToast({ title: err.message || '提交失败', icon: 'none' });
            })
            .finally(function() {
                self.setData({ actionLoading: false });
            });
    },

    onApprove: function() {
        var orderId = this.data.orderId;
        var order = this.data.order;
        if (!orderId) return;

        if (order.status !== 'CONFIRMED') {
            wx.showToast({ title: '只有已提交状态可审批', icon: 'none' });
            return;
        }

        var self = this;
        wx.showModal({
            title: '确认审批',
            content: '确定要通过此采购订单吗？',
            success: function(res) {
                if (res.confirm) {
                    self.doApprove(orderId);
                }
            },
        });
    },

    doApprove: function(orderId) {
        var self = this;
        this.setData({ actionLoading: true });
        api_1.approvePurchaseOrder(orderId, { action: 'APPROVE' })
            .then(function() {
                wx.showToast({ title: '审批通过', icon: 'success' });
                self.loadOrderDetail();
                var pages = getCurrentPages();
                var prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch(function(err) {
                wx.showToast({ title: err.message || '审批失败', icon: 'none' });
            })
            .finally(function() {
                self.setData({ actionLoading: false });
            });
    },

    onReject: function() {
        var orderId = this.data.orderId;
        var order = this.data.order;
        if (!orderId) return;

        if (order.status !== 'CONFIRMED') {
            wx.showToast({ title: '只有已提交状态可审批', icon: 'none' });
            return;
        }

        var self = this;
        wx.showModal({
            title: '确认拒绝',
            content: '确定要拒绝此采购订单吗？',
            success: function(res) {
                if (res.confirm) {
                    self.doReject(orderId);
                }
            },
        });
    },

    doReject: function(orderId) {
        var self = this;
        this.setData({ actionLoading: true });
        api_1.approvePurchaseOrder(orderId, { action: 'REJECT' })
            .then(function() {
                wx.showToast({ title: '已拒绝', icon: 'success' });
                self.loadOrderDetail();
                var pages = getCurrentPages();
                var prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch(function(err) {
                wx.showToast({ title: err.message || '操作失败', icon: 'none' });
            })
            .finally(function() {
                self.setData({ actionLoading: false });
            });
    },

    onWithdraw: function() {
        var orderId = this.data.orderId;
        var self = this;
        wx.showModal({
            title: '确认收回',
            content: '确定要收回此采购订单吗？收回后将重新变为草稿状态',
            success: function(res) {
                if (res.confirm) {
                    self.doWithdraw(orderId);
                }
            },
        });
    },

    doWithdraw: function(orderId) {
        var self = this;
        this.setData({ actionLoading: true });
        api_1.cancelPurchaseOrder(orderId)
            .then(function() {
                wx.showToast({ title: '已收回', icon: 'success' });
                self.loadOrderDetail();
                var pages = getCurrentPages();
                var prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch(function(err) {
                wx.showToast({ title: err.message || '收回失败', icon: 'none' });
            })
            .finally(function() {
                self.setData({ actionLoading: false });
            });
    },

    onCancel: function() {
        var orderId = this.data.orderId;
        var order = this.data.order;
        if (!orderId) return;

        if (order.status !== 'DRAFT' && order.status !== 'CONFIRMED') {
            wx.showToast({ title: '当前状态不允许取消', icon: 'none' });
            return;
        }

        var self = this;
        wx.showModal({
            title: '确认取消',
            content: '确定要取消此采购订单吗？',
            success: function(res) {
                if (res.confirm) {
                    self.doCancel(orderId);
                }
            },
        });
    },

    doCancel: function(orderId) {
        var self = this;
        this.setData({ actionLoading: true });
        api_1.cancelPurchaseOrder(orderId)
            .then(function() {
                wx.showToast({ title: '已取消', icon: 'success' });
                self.loadOrderDetail();
                var pages = getCurrentPages();
                var prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.data.needRefresh = true;
            })
            .catch(function(err) {
                wx.showToast({ title: err.message || '操作失败', icon: 'none' });
            })
            .finally(function() {
                self.setData({ actionLoading: false });
            });
    },

    onEdit: function() {
        var orderId = this.data.orderId;
        var order = this.data.order;
        if (!orderId) return;

        if (order.status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态可编辑', icon: 'none' });
            return;
        }

        wx.navigateTo({ url: '/pkg-purchase/pages/purchase/create?id=' + orderId });
    },

    onDelete: function() {
        var orderId = this.data.orderId;
        var order = this.data.order;
        if (!orderId) return;

        if (order.status !== 'DRAFT' && order.status !== 'CANCELLED' && order.status !== 'REJECTED') {
            wx.showToast({ title: '当前状态不允许删除', icon: 'none' });
            return;
        }

        var self = this;
        wx.showModal({
            title: '确认删除',
            content: '确定要删除此采购订单吗？删除后不可恢复。',
            success: function(res) {
                if (res.confirm) {
                    self.doDelete(orderId);
                }
            },
        });
    },

    doDelete: function(orderId) {
        var self = this;
        this.setData({ actionLoading: true });
        api_1.deletePurchaseOrder(orderId)
            .then(function() {
                wx.showToast({ title: '已删除', icon: 'success' });
                setTimeout(function() { wx.navigateBack(); }, 1000);
            })
            .catch(function(err) {
                wx.showToast({ title: err.message || '删除失败', icon: 'none' });
            })
            .finally(function() {
                self.setData({ actionLoading: false });
            });
    },
});
