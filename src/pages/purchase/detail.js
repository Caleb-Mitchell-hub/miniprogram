"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// 引入状态常量
var constants = require('../../utils/constants');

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
            id: 0,
            orderNo: 'PO20260401001',
            orderDate: '2026-04-01',
            supplierName: '苹果供应商',
            supplierId: 0,
            deliveryDate: '2026-04-15',
            paymentMethod: '月结30天',
            accountName: '采购专户 - 招商银行 尾号8888',
            remark: '批量采购iPhone零件',
            // 状态字段：统一使用 DRAFT/SUBMITTED/APPROVED/REJECTED/CANCELLED
            status: 'DRAFT',
            statusName: '草稿',
            totalAmount: 15000,
            discountAmount: 0,
            attachments: [
                { id: 1, name: '采购合同.pdf', size: '2.3MB', url: 'https://example.com/contract.pdf' },
                { id: 2, name: '报价单.jpg', size: '1.5MB', url: 'https://example.com/quote.jpg' },
            ],
            goods: [
                { id: 1, productName: 'iPhone 15 Pro 屏幕总成', skuCode: 'SKU001', qty: 100, unit: '件', price: 80, amount: 8000 },
                { id: 2, productName: 'iPhone 15 电池', skuCode: 'SKU002', qty: 200, unit: '件', price: 35, amount: 7000 },
            ],
            approvalRecords: [],
        },
    },

    onLoad: function(options) {
        var id = options.id || 1;
        var status = options.status || 'DRAFT';
        this.setData({ orderId: id });
        this.loadOrderDetail(id, status);
    },

    loadOrderDetail: function(id, status) {
        var self = this;

        // TODO: 后端对接后替换为真实 API 调用
        // GET /api/purchase/order/{id}
        // wx.request({
        //     url: '/api/purchase/order/' + id,
        //     success: function(res) {
        //         if (res.data.code === 0) {
        //             var order = res.data.data;
        //             order.statusName = self.data.statusMap[order.status] || order.status;
        //             var viewMode = order.status === 'DRAFT' ? 'edit' : 'view';
        //             self.setData({
        //                 order: order,
        //                 viewMode: viewMode
        //             });
        //         }
        //     }
        // });

        // 模拟数据
        var mockOrder = {
            id: id,
            orderNo: 'PO20260401001',
            orderDate: '2026-04-01',
            supplierName: '苹果供应商',
            supplierId: 1,
            deliveryDate: '2026-04-15',
            paymentMethod: '月结30天',
            accountName: '采购专户 - 招商银行 尾号8888',
            remark: '批量采购iPhone零件',
            status: status || 'DRAFT',
            totalAmount: 15000,
            discountAmount: 0,
            attachments: [
                { id: 1, name: '采购合同.pdf', size: '2.3MB', url: 'https://example.com/contract.pdf' },
                { id: 2, name: '报价单.jpg', size: '1.5MB', url: 'https://example.com/quote.jpg' },
            ],
            goods: [
                { id: 1, productName: 'iPhone 15 Pro 屏幕总成', skuCode: 'SKU001', qty: 100, unit: '件', price: 80, amount: 8000 },
                { id: 2, productName: 'iPhone 15 电池', skuCode: 'SKU002', qty: 200, unit: '件', price: 35, amount: 7000 },
            ],
            approvalRecords: [],
        };

        // 根据状态判断视图模式
        // 只有 DRAFT（草稿）状态才能编辑
        var viewMode = mockOrder.status === 'DRAFT' ? 'edit' : 'view';
        mockOrder.statusName = this.data.statusMap[mockOrder.status] || mockOrder.status;

        this.setData({
            order: mockOrder,
            viewMode: viewMode,
        });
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

    onAddAttachment: function() {
        var self = this;
        if (this.data.order.status !== 'DRAFT') {
            wx.showToast({ title: '当前状态无法添加附件', icon: 'none' });
            return;
        }
        wx.showActionSheet({
            itemList: ['拍照', '从相册选择', '选择文件'],
            success: function(res) {
                if (res.tapIndex === 0) {
                    wx.chooseImage({
                        count: 1,
                        sourceType: ['camera'],
                        success: function(res2) {
                            var tempFile = res2.tempFilePaths[0];
                            var newAttachment = {
                                id: Date.now(),
                                name: '图片_' + new Date().getTime() + '.jpg',
                                size: '未知',
                                url: tempFile,
                            };
                            var order = self.data.order;
                            order.attachments.push(newAttachment);
                            self.setData({ order: order });
                            wx.showToast({ title: '添加成功', icon: 'success' });
                        },
                    });
                } else if (res.tapIndex === 1) {
                    wx.chooseImage({
                        count: 9,
                        sourceType: ['album'],
                        success: function(res2) {
                            var order = self.data.order;
                            res2.tempFilePaths.forEach(function(path, index) {
                                order.attachments.push({
                                    id: Date.now() + index,
                                    name: '图片_' + index + '.jpg',
                                    size: '未知',
                                    url: path,
                                });
                            });
                            self.setData({ order: order });
                            wx.showToast({ title: '添加成功', icon: 'success' });
                        },
                    });
                } else if (res.tapIndex === 2) {
                    wx.chooseMessageFile({
                        count: 1,
                        success: function(res2) {
                            var tempFile = res2.tempFiles[0];
                            var newAttachment = {
                                id: Date.now(),
                                name: tempFile.name,
                                size: (tempFile.size / 1024 / 1024).toFixed(2) + 'MB',
                                url: tempFile.path,
                            };
                            var order = self.data.order;
                            order.attachments.push(newAttachment);
                            self.setData({ order: order });
                            wx.showToast({ title: '添加成功', icon: 'success' });
                        },
                    });
                }
            },
        });
    },

    onPreviewAttachment: function(e) {
        var url = e.currentTarget.dataset.url;
        if (url.startsWith('http')) {
            wx.showToast({ title: '预览功能开发中', icon: 'none' });
        } else {
            wx.previewImage({
                urls: [url],
            });
        }
    },

    onDeleteAttachment: function(e) {
        var self = this;
        if (this.data.order.status !== 'DRAFT') {
            wx.showToast({ title: '当前状态无法删除附件', icon: 'none' });
            return;
        }
        var id = e.currentTarget.dataset.id;
        wx.showModal({
            title: '删除附件',
            content: '确定要删除这个附件吗？',
            success: function(res) {
                if (res.confirm) {
                    var order = self.data.order;
                    var index = order.attachments.findIndex(function(item) { return item.id === id; });
                    if (index > -1) {
                        order.attachments.splice(index, 1);
                        self.setData({ order: order });
                        wx.showToast({ title: '已删除', icon: 'success' });
                    }
                }
            },
        });
    },

    // 编辑订单
    onEdit: function() {
        if (!this.isEditable()) {
            wx.showToast({ title: '只有草稿状态才能编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({
            url: '/pages/purchase/create?id=' + this.data.orderId
        });
    },

    // 删除订单
    onDelete: function() {
        var self = this;
        wx.showModal({
            title: '删除订单',
            content: '确定要删除这笔采购订单吗？删除后不可恢复。',
            success: function(res) {
                if (res.confirm) {
                    // TODO: 后端对接后调用真实 API
                    // DELETE /api/purchase/order/{id}
                    wx.showToast({ title: '删除成功', icon: 'success' });
                    setTimeout(function() {
                        wx.navigateBack();
                    }, 1500);
                }
            },
        });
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
                    // POST /api/purchase/order/{id}/submit
                    var order = self.data.order;
                    order.status = 'SUBMITTED';
                    order.statusName = '已提交';
                    self.setData({
                        order: order,
                        viewMode: 'view'  // 提交后切换为查看模式
                    });
                    wx.showToast({ title: '提交成功，进入审批流程', icon: 'success' });
                }
            },
        });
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
                    // POST /api/purchase/order/{id}/cancel
                    var order = self.data.order;
                    order.status = 'CANCELLED';
                    order.statusName = '已取消';
                    self.setData({ order: order });
                    wx.showToast({ title: '已取消', icon: 'success' });
                }
            },
        });
    },
});
