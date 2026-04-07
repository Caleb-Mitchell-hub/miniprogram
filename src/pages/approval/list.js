"use strict";
var constants = require('../../utils/constants');

Page({
    data: {
        activeTab: 'pending',
        pendingList: [
            // TODO: 后端对接后替换为真实 API 数据
            // GET /api/approval/pending
            { id: 1, bizNo: 'PO20260401001', bizType: 'PURCHASE', bizTypeName: '采购订单', amount: 15000, partyName: '苹果供应商', createdAt: '2026-04-01 10:00', attachments: [{ id: 1, name: '采购合同.pdf', size: '2.3MB', url: 'https://example.com/contract.pdf' }] },
            { id: 2, bizNo: 'SO20260401002', bizType: 'SALES', bizTypeName: '销售订单', amount: 28000, partyName: '某某商贸公司', createdAt: '2026-04-01 09:30', attachments: [] },
            { id: 3, bizNo: 'PO20260401003', bizType: 'PURCHASE', bizTypeName: '采购订单', amount: 8500, partyName: '小米供应商', createdAt: '2026-04-01 08:45', attachments: [{ id: 1, name: '报价单.jpg', size: '1.5MB', url: 'https://example.com/quote.jpg' }] },
        ],
        approvedList: [
            // TODO: 后端对接后替换为真实 API 数据
            // GET /api/approval/approved
            { id: 4, bizNo: 'SO20260401004', bizType: 'SALES', bizTypeName: '销售订单', amount: 45000, partyName: '深圳科技公司', createdAt: '2026-03-31 16:00', action: 'APPROVED', actionName: '已通过', approvedAt: '2026-03-31 16:30' },
            { id: 5, bizNo: 'PO20260401005', bizType: 'PURCHASE', bizTypeName: '采购订单', amount: 32000, partyName: '华为供应商', createdAt: '2026-03-31 14:30', action: 'APPROVED', actionName: '已通过', approvedAt: '2026-03-31 15:00' },
            { id: 6, bizNo: 'SO20260401006', bizType: 'SALES', bizTypeName: '销售订单', amount: 18000, partyName: '广州贸易行', createdAt: '2026-03-31 11:00', action: 'REJECTED', actionName: '已驳回', approvedAt: '2026-03-31 11:30', rejectReason: '价格不符合市价' },
        ],
        pendingCount: 3,
        loading: false,
        refreshing: false,
        // 审批操作loading状态
        actionLoading: false,
        actionId: null,  // 当前正在操作的审批项ID
    },

    onLoad: function() {
        // TODO: 后端对接后调用 loadData()
        // this.loadData();
    },

    onShow: function() {
        // TODO: 后端对接后每次显示时刷新
        // this.loadData();
    },

    onPullDownRefresh: function() {
        this.setData({ refreshing: true });
        // TODO: 后端对接后调用真实 API
        // this.loadData().then(() => {
        //     wx.stopPullDownRefresh();
        // });
        setTimeout(() => {
            this.setData({ refreshing: false });
            wx.stopPullDownRefresh();
        }, 500);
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

        // TODO: 后端对接后替换为真实 API 调用
        // Promise.all([
        //     wx.request({ url: '/api/approval/pending' }),
        //     wx.request({ url: '/api/approval/approved' })
        // ]).then(([pendingRes, approvedRes]) => {
        //     self.setData({
        //         pendingList: pendingRes.data.data || [],
        //         approvedList: approvedRes.data.data || [],
        //         pendingCount: (pendingRes.data.data || []).length,
        //         loading: false
        //     });
        // });

        // 模拟数据加载完成
        setTimeout(function() {
            self.setData({ loading: false });
        }, 500);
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

        // TODO: 后端对接后替换为真实 API 调用
        // var apiPath = action === 'APPROVE'
        //     ? '/api/purchase/order/' + id + '/approve'  // 或 /api/sales/order/{id}/approve
        //     : '/api/purchase/order/' + id + '/reject';  // 假设有reject接口

        // wx.request({
        //     url: apiPath,
        //     method: 'PUT',
        //     data: { action: action, reason: reason },
        //     success: function(res) {
        //         if (res.data.code === 0) {
        //             wx.showToast({
        //                 title: action === 'APPROVE' ? '审批已通过' : '已拒绝',
        //                 icon: 'success'
        //             });
        //             // 刷新列表
        //             self.loadData();
        //         } else {
        //             wx.showToast({ title: res.data.message || '操作失败', icon: 'none' });
        //         }
        //     },
        //     fail: function() {
        //         wx.showToast({ title: '网络错误', icon: 'none' });
        //     },
        //     complete: function() {
        //         self.setData({ actionLoading: false, actionId: null });
        //     }
        // });

        // 模拟操作
        setTimeout(function() {
            // 从待办列表移除
            var pendingList = self.data.pendingList.filter(function(item) {
                return item.id !== id;
            });

            // 添加到已审批列表
            var item = self.data.pendingList.find(function(item) { return item.id === id; });
            if (item) {
                var newApproved = {
                    id: item.id,
                    bizNo: item.bizNo,
                    bizType: item.bizType,
                    bizTypeName: item.bizTypeName,
                    amount: item.amount,
                    partyName: item.partyName,
                    createdAt: item.createdAt,
                    action: action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
                    actionName: action === 'APPROVE' ? '已通过' : '已驳回',
                    approvedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
                    rejectReason: reason || ''
                };

                var approvedList = [newApproved].concat(self.data.approvedList);

                self.setData({
                    pendingList: pendingList,
                    approvedList: approvedList,
                    pendingCount: pendingList.length,
                    actionLoading: false,
                    actionId: null
                });

            wx.showToast({
                title: action === 'APPROVE' ? '审批已通过，应付/应收单已生成' : '已拒绝',
                icon: 'success',
                duration: 2000
            });
        }
        }, 800);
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
