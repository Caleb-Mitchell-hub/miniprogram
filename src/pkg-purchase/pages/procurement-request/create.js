"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
const index_1 = require('../../../utils/index');
Page({
    data: {
        isEdit: false,
        id: null,
        // 基本信息
        currentUser: '',
        currentDate: '',
        // 请购单字段
        title: '',
        priority: '',
        priorityLabel: '',
        expectedDate: '',
        currentDateStamp: Date.now(),
        showDatePicker: false,
        // 申请原因
        reason: '',
        // 联系人
        contactName: '',
        contactPhone: '',
        // 商品
        goodsList: [],
        showGoodsPicker: false,
        availableGoods: [],
        // 备注
        remark: '',
        // 操作状态
        submitting: false,
        loading: false,
    },

    onLoad: function(options) {
        var id = options.id;
        var app = getApp();
        var userInfo = app.globalData.userInfo;
        this.setData({
            currentUser: userInfo ? (userInfo.realName || userInfo.username || '未知') : '未知',
            currentDate: (0, index_1.formatDate)(new Date()),
        });
        if (id) {
            this.setData({ isEdit: true, id: Number(id) });
            wx.setNavigationBarTitle({ title: '编辑请购单' });
            this.loadData(Number(id));
        } else {
            wx.setNavigationBarTitle({ title: '新建请购单' });
            this.loadGoods();
        }
    },

    loadData: function(id) {
        var self = this;
        this.setData({ loading: true });
        api_1.getProcurementRequestDetail(id).then(function(detail) {
            var priorityMap = { URGENT: '紧急', HIGH: '高', NORMAL: '普通', LOW: '低' };
            // items需要单独获取，先设为空
            self.setData({
                title: detail.title || '',
                priority: detail.priority || '',
                priorityLabel: priorityMap[detail.priority] || '普通',
                expectedDate: detail.expectedDate || '',
                reason: detail.reason || '',
                contactName: detail.contactName || '',
                contactPhone: detail.contactPhone || '',
                remark: detail.remark || '',
                goodsList: [],
                loading: false,
            });
        }).catch(function(err) {
            console.error('加载数据失败', err);
            self.setData({ loading: false });
        });
    },

    loadGoods: function() {
        var self = this;
        api_1.getProductSkuList({ page: 1, pageSize: 100 }).then(function(res) {
            var goods = (res.records || []).map(function(item) {
                return {
                    id: item.id,
                    skuId: item.id,
                    skuName: item.productName || item.name || '',
                    skuCode: item.skuCode || '',
                    specs: item.spec || item.specs || '',
                    unit: item.unit || '个',
                    price: item.price || 0,
                };
            });
            self.setData({ availableGoods: goods });
        }).catch(function(err) {
            console.error('加载商品失败', err);
        });
    },

    onSelectDate: function() {
        this.setData({ showDatePicker: true });
    },

    onCloseDatePicker: function() {
        this.setData({ showDatePicker: false });
    },

    onDateConfirm: function(e) {
        var date = (0, index_1.formatDate)(new Date(e.detail), 'YYYY-MM-DD');
        this.setData({
            expectedDate: date,
            showDatePicker: false,
        });
    },

    onTitleFocus: function() {
        var self = this;
        wx.showModal({
            title: '请购标题',
            editable: true,
            placeholderText: '请输入请购标题',
            success: function(res) {
                if (res.confirm && res.content) {
                    self.setData({ title: res.content });
                }
            }
        });
    },

    onSelectPriority: function() {
        var self = this;
        wx.showActionSheet({
            itemList: ['紧急', '高', '普通', '低'],
            success: function(res) {
                var priorities = ['URGENT', 'HIGH', 'NORMAL', 'LOW'];
                var labels = ['紧急', '高', '普通', '低'];
                self.setData({
                    priority: priorities[res.tapIndex],
                    priorityLabel: labels[res.tapIndex],
                });
            }
        });
    },

    onReasonFocus: function() {
        var self = this;
        wx.showModal({
            title: '申请原因',
            editable: true,
            placeholderText: '请输入申请原因',
            success: function(res) {
                if (res.confirm && res.content) {
                    self.setData({ reason: res.content });
                }
            }
        });
    },

    onContactNameInput: function(e) {
        this.setData({ contactName: e.detail.value });
    },

    onContactPhoneInput: function(e) {
        this.setData({ contactPhone: e.detail.value });
    },

    onAddGoods: function() {
        if (this.data.availableGoods.length === 0) {
            this.loadGoods();
        }
        this.setData({ showGoodsPicker: true });
    },

    onCloseGoodsPicker: function() {
        this.setData({ showGoodsPicker: false });
    },

    onGoodsSelect: function(e) {
        var item = e.currentTarget.dataset.item;
        var existing = this.data.goodsList.find(function(g) { return g.skuId === item.skuId; });
        if (existing) {
            wx.showToast({ title: '商品已添加', icon: 'none' });
            return;
        }
        var newItem = {
            id: item.id,
            skuId: item.skuId,
            skuName: item.productName,
            skuCode: item.skuCode,
            specs: '',
            unit: item.unit,
            quantity: 1,
            unitPrice: item.price,
            amount: item.price,
        };
        var newList = this.data.goodsList.concat([newItem]);
        this.setData({
            goodsList: newList,
            showGoodsPicker: false,
        });
    },

    onRemoveGoods: function(e) {
        var index = e.currentTarget.dataset.index;
        var goodsList = this.data.goodsList.filter(function(_, i) { return i !== index; });
        this.setData({ goodsList: goodsList });
    },

    onQuantityChange: function(e) {
        var index = e.currentTarget.dataset.index;
        var value = parseFloat(e.detail.value) || 0;
        var goodsList = this.data.goodsList;
        goodsList[index].quantity = value;
        goodsList[index].amount = value * (goodsList[index].unitPrice || 0);
        this.setData({ goodsList: goodsList });
    },

    onPriceChange: function(e) {
        var index = e.currentTarget.dataset.index;
        var value = parseFloat(e.detail.value) || 0;
        var goodsList = this.data.goodsList;
        goodsList[index].unitPrice = value;
        goodsList[index].amount = (goodsList[index].quantity || 0) * value;
        this.setData({ goodsList: goodsList });
    },

    onRemarkInput: function(e) {
        this.setData({ remark: e.detail.value });
    },

    validateForm: function() {
        if (!this.data.title) {
            wx.showToast({ title: '请输入请购标题', icon: 'none' });
            return false;
        }
        if (!this.data.expectedDate) {
            wx.showToast({ title: '请选择期望到货日期', icon: 'none' });
            return false;
        }
        if (!this.data.reason) {
            wx.showToast({ title: '请输入申请原因', icon: 'none' });
            return false;
        }
        if (this.data.goodsList.length === 0) {
            wx.showToast({ title: '请添加商品', icon: 'none' });
            return false;
        }
        return true;
    },

    onSave: function() {
        var self = this;
        if (!this.data.title) {
            wx.showToast({ title: '请输入请购标题', icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        var data = this.buildRequestData();
        data.status = 'DRAFT';
        api_1.createProcurementRequest(data).then(function() {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            wx.hideLoading();
            self.setData({ submitting: false });
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        });
    },

    onSubmit: function() {
        var self = this;
        if (!this.validateForm()) return;
        wx.showModal({
            title: '确认提交',
            content: '确定要提交审批吗？提交后将不能编辑。',
            success: function(res) {
                if (res.confirm) {
                    self.setData({ submitting: true });
                    wx.showLoading({ title: '提交中...' });
                    var data = self.buildRequestData();
                    data.status = 'CONFIRMED';
                    api_1.createProcurementRequest(data).then(function() {
                        wx.hideLoading();
                        wx.showToast({ title: '提交成功', icon: 'success' });
                        setTimeout(function() {
                            wx.navigateBack();
                        }, 1500);
                    }).catch(function(err) {
                        wx.hideLoading();
                        self.setData({ submitting: false });
                        wx.showToast({ title: err.message || '提交失败', icon: 'none' });
                    });
                }
            }
        });
    },

    buildRequestData: function() {
        var app = getApp();
        var userInfo = app.globalData.userInfo || {};
        var goodsList = this.data.goodsList || [];
        var totalAmount = goodsList.reduce(function(sum, item) { return sum + (item.amount || 0); }, 0);
        return {
            title: this.data.title,
            priority: this.data.priority || 'NORMAL',
            expectedDate: this.data.expectedDate,
            reason: this.data.reason,
            contactName: this.data.contactName || '',
            contactPhone: this.data.contactPhone || '',
            budgetAmount: totalAmount,
            remark: this.data.remark || '',
            applicantId: userInfo.id || 0,
            applicantName: userInfo.realName || userInfo.username || '',
            requireApproval: 1,
            items: goodsList.map(function(item) {
                return {
                    skuId: item.skuId,
                    skuName: item.skuName,
                    specs: item.specs || '',
                    unit: item.unit || '',
                    quantity: item.quantity,
                    unitPrice: item.unitPrice || 0,
                    amount: item.amount || 0,
                };
            }),
        };
    },

    onCancel: function() {
        wx.navigateBack();
    },
});
