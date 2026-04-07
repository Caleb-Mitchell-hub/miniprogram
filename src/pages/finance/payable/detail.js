"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        detailId: null,
        detail: {
            id: 1,
            billNo: 'AP20260401001',
            supplierName: '苹果供应商',
            totalAmount: '180,000.00',
            paidAmount: '100,000.00',
            pendingAmount: '80,000.00',
            paidPercent: 55,
            statusClass: 'partial',
            statusText: '部分付款',
            creditTerm: 30,
            dueDate: '2026-05-01',
            overdueDays: 0,
            createDate: '2026-04-01',
            orderNo: 'PO20260401001',
            remark: '',
            // 关联的付款记录
            paymentRecords: [
                { id: 1, paymentDate: '2026-04-05', amount: '100,000.00', paymentMethod: '银行转账', status: '已完成' },
            ]
        },
        // 状态常量
        statusMap: {
            'PENDING': '待付款',
            'PARTIAL': '部分付款',
            'PAID': '已付款'
        }
    },

    onLoad: function(options) {
        const { id } = options;
        this.setData({ detailId: id });
        // TODO: 后端对接后加载真实数据
        // this.loadDetail(id);
    },

    // 加载详情
    loadDetail: function(id) {
        var self = this;
        // TODO: 后端对接后调用真实 API
        // GET /api/finance/payable/{id}
        // wx.request({
        //     url: '/api/finance/payable/' + id,
        //     success: function(res) {
        //         if (res.data.code === 0) {
        //             self.setData({ detail: res.data.data });
        //         }
        //     }
        // });
    },

    // 查看关联的采购订单
    onViewOrder: function() {
        var orderNo = this.data.detail.orderNo;
        if (orderNo) {
            // 跳转到采购订单详情
            // TODO: 后端对接后根据实际ID跳转
            wx.navigateTo({
                url: '/pages/purchase/detail?orderNo=' + orderNo
            });
        }
    },

    // 新建付款单
    onAddPayment: function() {
        // 判断是否还有未付金额
        var pendingAmount = parseFloat(this.data.detail.pendingAmount) || 0;
        if (pendingAmount <= 0) {
            wx.showToast({ title: '此应付单已全部付清', icon: 'none' });
            return;
        }
        // 跳转到付款单创建页面，并带入应付单信息
        wx.navigateTo({
            url: '/pages/finance/payment/detail?action=create&payableId=' + this.data.detailId
        });
    },

    // 查看付款记录
    onViewPayments: function() {
        var records = this.data.detail.paymentRecords || [];
        if (records.length === 0) {
            wx.showToast({ title: '暂无付款记录', icon: 'none' });
            return;
        }
        // TODO: 可以跳转到专门的付款记录页面，或显示在当前页
        wx.showToast({ title: '查看付款记录功能开发中', icon: 'none' });
    },

    // 编辑应付单（只有未付款状态才能编辑）
    onEdit: function() {
        var status = this.data.detail.statusText;
        if (status !== '待付款') {
            wx.showToast({ title: '当前状态无法编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({
            url: '/pages/finance/payable/create?id=' + this.data.detailId
        });
    },
});
