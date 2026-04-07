"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// 引入状态常量
var constants = require('../../utils/constants');

/**
 * 销售订单详情页
 */
Page({
    data: {
        orderId: null,
        // 视图模式：view-查看模式, edit-编辑模式
        viewMode: 'view',
        // 订单状态常量（用于模板显示）
        statusMap: {
            'DRAFT': '草稿',
            'SUBMITTED': '已提交',
            'APPROVED': '已审核',
            'REJECTED': '已驳回',
            'CANCELLED': '已取消'
        },
        order: {
            id: 0, orderNo: '', customerName: '', customerId: 0, orderDate: '',
            totalAmount: 0, discountAmount: 0, status: 'DRAFT', statusName: '草稿',
            deliveryDate: '', paymentMethod: '', contactName: '', contactPhone: '',
            shippingAddress: '', accountName: '', remark: '',
        },
        items: [],
        loading: true,
        actionLoading: false,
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

        // TODO: 后端对接后替换为真实 API 调用
        // GET /api/sales/order/{id}
        // wx.request({
        //     url: '/api/sales/order/' + orderId,
        //     success: function(res) {
        //         if (res.data.code === 0) {
        //             var order = res.data.data;
        //             order.statusName = self.data.statusMap[order.status] || order.status;
        //             var viewMode = order.status === 'DRAFT' ? 'edit' : 'view';
        //             self.setData({
        //                 order: order,
        //                 items: order.items || [],
        //                 viewMode: viewMode,
        //                 loading: false
        //             });
        //         }
        //     }
        // });

        // 模拟数据
        setTimeout(function() {
            // 根据ID判断审批状态
            var status = 'DRAFT';
            if (orderId === 2) {
                status = 'SUBMITTED';
            } else if (orderId >= 3) {
                status = 'APPROVED';
            }

            var statusMap = self.data.statusMap;
            var mockOrder = {
                id: orderId,
                orderNo: 'SO20260330001',
                customerId: 1,
                customerName: '某某商贸公司',
                orderDate: '2026-03-30',
                totalAmount: 29999,
                discountAmount: 0,
                status: status,
                statusName: statusMap[status] || status,
                deliveryDate: '2026-04-05',
                paymentMethod: '月结30天',
                contactName: '王总',
                contactPhone: '13900139000',
                shippingAddress: '北京市朝阳区',
                accountName: '销售收款户(中国银行)',
                remark: '',
            };

            var mockItems = [
                { id: 1, skuId: 1, skuCode: 'SKU001', productName: 'iPhone 15 Pro', unit: '台', unitPrice: 7999, quantity: 3, amount: 23997 },
                { id: 2, skuId: 2, skuCode: 'SKU002', productName: 'AirPods Pro', unit: '个', unitPrice: 1999, quantity: 3, amount: 5997 },
            ];

            // 根据状态判断视图模式
            var viewMode = mockOrder.status === 'DRAFT' ? 'edit' : 'view';

            self.setData({
                order: mockOrder,
                items: mockItems,
                viewMode: viewMode,
                loading: false
            });
        }, 500);
    },

    // 判断是否可编辑
    isEditable: function() {
        return this.data.order.status === 'DRAFT';
    },

    // 判断是否可提交
    isSubmittable: function() {
        return this.data.order.status === 'DRAFT';
    },

    // 判断是否可取消
    isCancellable: function() {
        return ['DRAFT', 'SUBMITTED'].indexOf(this.data.order.status) !== -1;
    },

    onBack: function() {
        wx.navigateBack();
    },

    // 提交审批
    onSubmit: function() {
        var self = this;
        if (!this.isSubmittable()) {
            wx.showToast({ title: '只有草稿状态才能提交', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '提交审批',
            content: '确定要提交这笔订单进行审批吗？提交后将进入审批流程。',
            success: function(res) {
                if (res.confirm) {
                    // TODO: 后端对接后调用真实 API
                    // POST /api/sales/order/{id}/submit
                    var order = self.data.order;
                    order.status = 'SUBMITTED';
                    order.statusName = '已提交';
                    self.setData({
                        order: order,
                        viewMode: 'view'
                    });
                    wx.showToast({ title: '提交成功，进入审批流程', icon: 'success' });
                }
            }
        });
    },

    // 审批通过（如果当前用户有审批权限）
    onApprove: function() {
        wx.showToast({ title: '审批功能需在审批中心操作', icon: 'none' });
    },

    // 审批拒绝（如果当前用户有审批权限）
    onReject: function() {
        wx.showToast({ title: '审批功能需在审批中心操作', icon: 'none' });
    },

    // 取消订单
    onCancel: function() {
        var self = this;
        if (!this.isCancellable()) {
            wx.showToast({ title: '当前状态无法取消', icon: 'none' });
            return;
        }
        wx.showModal({
            title: '取消订单',
            content: '确定要取消这笔订单吗？',
            success: function(res) {
                if (res.confirm) {
                    // TODO: 后端对接后调用真实 API
                    // POST /api/sales/order/{id}/cancel
                    var order = self.data.order;
                    order.status = 'CANCELLED';
                    order.statusName = '已取消';
                    self.setData({ order: order });
                    wx.showToast({ title: '已取消', icon: 'success' });
                }
            }
        });
    },

    // 编辑订单
    onEdit: function() {
        if (!this.isEditable()) {
            wx.showToast({ title: '只有草稿状态才能编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({
            url: '/pages/sales/create?id=' + this.data.orderId
        });
    },
});
