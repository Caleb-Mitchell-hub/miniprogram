"use strict";
var constants = require('../../utils/constants');
var api = require('../../services/api');

Page({
    data: {
        activeTab: 'pending',
        pendingList: [],
        approvedList: [],
        pendingCount: 0,
        loading: false,
        refreshing: false,
        actionLoading: false,
        actionId: null,
    },

    onLoad: function() {
        // 检查审批权限
        var app = getApp();
        var hasApprovalPerm = app.globalData.isTenantAdmin ||
            app.globalData.permissions.includes('APPROVAL_ALL') ||
            app.globalData.permissions.includes('APPROVAL_PENDING');
        if (!hasApprovalPerm) {
            wx.showToast({ title: '您没有审批权限', icon: 'none' });
            setTimeout(function() { wx.navigateBack(); }, 1500);
            return;
        }
        this.loadData();
    },

    onShow: function() {
        this.loadData();
    },

    onPullDownRefresh: function() {
        this.loadData().then(function() {
            wx.stopPullDownRefresh();
        }).catch(function() {
            wx.stopPullDownRefresh();
        });
    },

    // 切换Tab
    onTabChange: function(e) {
        var key = e.currentTarget.dataset.key;
        this.setData({ activeTab: key });
    },

    // 加载数据
    loadData: function() {
        var self = this;
        this.setData({ loading: true });

        return Promise.all([
            api.getPendingApprovals({ page: 1, pageSize: 100 }),
            api.getApprovedApprovals({ page: 1, pageSize: 100 })
        ]).then(function(res) {
            var pendingData = res[0] || {};
            var approvedData = res[1] || {};
            self.setData({
                pendingList: pendingData.records || [],
                approvedList: approvedData.records || [],
                pendingCount: pendingData.total || 0,
                loading: false
            });
        }).catch(function(err) {
            console.error('加载审批列表失败', err);
            self.setData({ loading: false });
        });
    },

    // 点击审批项 - 跳转详情
    onItemTap: function(e) {
        var id = e.currentTarget.dataset.id;
        var type = e.currentTarget.dataset.type;
        var bizType = e.currentTarget.dataset.biztype;

        if (bizType === constants.BIZ_TYPE.PURCHASE) {
            wx.navigateTo({ url: '/pages/purchase/detail?id=' + id });
        } else {
            wx.navigateTo({ url: '/pages/sales/detail?id=' + id });
        }
    },

    // 审批通过
    onApprove: function(e) {
        var id = e.currentTarget.dataset.id;
        var self = this;

        wx.showModal({
            title: '确认审批',
            content: '确定通过此审批单吗？审批通过后将自动生成应付/应收单。',
            success: function(res) {
                if (res.confirm) {
                    self.doApprove(id, 'APPROVE');
                }
            }
        });
    },

    // 审批拒绝
    onReject: function(e) {
        var id = e.currentTarget.dataset.id;
        var self = this;

        wx.showModal({
            title: '确认拒绝',
            content: '确定要拒绝此审批单吗？',
            inputType: 'text',
            placeholderText: '请输入拒绝原因（选填）',
            success: function(res) {
                if (res.confirm) {
                    var reason = res.content || '';
                    self.doApprove(id, 'REJECT', reason);
                }
            }
        });
    },

    // 执行审批操作
    doApprove: function(id, action, reason) {
        var self = this;
        this.setData({ actionLoading: true, actionId: id });

        // 根据审批单类型找到对应的记录
        var item = this.data.pendingList.find(function(item) { return item.id === id; });
        if (!item) {
            wx.showToast({ title: '审批单不存在', icon: 'none' });
            this.setData({ actionLoading: false, actionId: null });
            return;
        }

        // 根据业务类型调用不同的审批API
        var approvePromise;
        var bizType = item.bizType;

        if (bizType === 'PURCHASE') {
            approvePromise = api.approvePurchaseOrder(id, { approved: action === 'APPROVE', remark: reason || '' });
        } else if (bizType === 'SALES') {
            approvePromise = api.approveSalesOrder(id, { approved: action === 'APPROVE', remark: reason || '' });
        } else {
            wx.showToast({ title: '不支持的审批类型', icon: 'none' });
            this.setData({ actionLoading: false, actionId: null });
            return;
        }

        approvePromise.then(function() {
            wx.showToast({
                title: action === 'APPROVE' ? '审批已通过' : '已拒绝',
                icon: 'success',
                duration: 1500
            });
            self.loadData();
        }).catch(function(err) {
            console.error('审批操作失败', err);
            wx.showToast({ title: '审批操作失败', icon: 'none' });
        }).finally(function() {
            self.setData({ actionLoading: false, actionId: null });
        });
    },

    // 预览附件
    onPreviewAttachment: function(e) {
        var id = e.currentTarget.dataset.id;
        var index = e.currentTarget.dataset.index;

        // 查找对应的订单
        var list = this.data.pendingList;
        var order = list.find(function(item) { return item.id === id; });

        if (order && order.attachments && order.attachments.length > 0) {
            if (order.attachments.length === 1) {
                wx.showToast({ title: '预览功能开发中', icon: 'none' });
            } else {
                var names = order.attachments.map(function(a) { return a.name; });
                wx.showActionSheet({
                    itemList: names,
                    success: function(res) {
                        wx.showToast({ title: '预览: ' + names[res.tapIndex], icon: 'none' });
                    }
                });
            }
        }
    },
});
