"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        totalUnread: 0,
        approvalUnread: 3,
        inventoryUnread: 2,
        completeUnread: 1,
        systemList: [
            { id: 1, title: '系统通知', desc: '知枢系统将于今晚22:00进行维护升级', time: '昨天', read: false },
            { id: 2, title: '系统通知', desc: '知枢v2.0版本已发布，新增多项功能', time: '3天前', read: true },
        ],
    },
    onLoad: function() {
        this.calculateTotalUnread();
    },
    onShow: function() {
        // 从审批中心返回后刷新待审批数量
        this.calculateTotalUnread();
    },
    calculateTotalUnread: function() {
        const approval = this.data.approvalUnread;
        const inventory = this.data.inventoryUnread;
        const complete = this.data.completeUnread;
        const systemUnread = this.data.systemList.filter(item => !item.read).length;
        const total = approval + inventory + complete + systemUnread;
        this.setData({
            totalUnread: total,
            approvalUnread: approval,
            inventoryUnread: inventory,
            completeUnread: complete,
        });
    },
    onApprovalTap: function() {
        wx.navigateTo({ url: '/pages/approval/list' });
    },
    onInventoryTap: function() {
        // 跳转库存查询页面
        wx.switchTab({ url: '/pages/inventory/index' });
    },
    onCompleteTap: function() {
        // 跳转已完成订单列表
        wx.navigateTo({ url: '/pages/approval/list?tab=approved' });
    },
    onSystemTap: function(e) {
        const id = e.currentTarget.dataset.id;
        // 标记已读
        const list = this.data.systemList;
        const index = list.findIndex(item => item.id === id);
        if (index > -1 && !list[index].read) {
            list[index].read = true;
            this.setData({ systemList: list });
            this.calculateTotalUnread();
        }
        wx.showToast({ title: '系统通知详情', icon: 'none' });
    },
});
