"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
const index_1 = require('../../../utils/index');
Page({
    data: {
        isEdit: false,
        orderId: null,
        // 基本信息
        currentUser: '',
        currentDate: '',
        orderNo: '',
        statusName: '',
        // 供应商
        suppliers: [],
        selectedSupplier: null,
        showSupplierPicker: false,
        supplierIndex: 0,
        // 账户
        accounts: [],
        selectedAccount: null,
        showAccountPicker: false,
        accountIndex: 0,
        // 仓库
        warehouses: [],
        selectedWarehouse: null,
        showWarehousePicker: false,
        warehouseIndex: 0,
        // 日期
        orderDate: '',
        deliveryDate: '',
        showDatePicker: false,
        // 付款方式
        paymentMethods: ['款到发货', '货到付款', '月结30天', '月结60天', '其他'],
        selectedPaymentMethod: '',
        paymentMethodIndex: 0,
        // 商品
        goodsList: [],
        showGoodsPicker: false,
        availableGoods: [],
        goodsPage: 1,
        goodsPageSize: 20,
        goodsLoading: false,
        goodsHasMore: true,
        // 附件
        attachments: [],
        attachmentUrls: [],
        // 联系人信息
        contactName: '',
        contactPhone: '',
        contactAddress: '',
        // 其他
        remark: '',
        totalAmount: 0,
        loading: false,
        submitting: false,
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
            this.setData({ isEdit: true, orderId: Number(id) });
            wx.setNavigationBarTitle({ title: '编辑采购订单' });
            this.loadOrderData(Number(id));
        } else {
            wx.setNavigationBarTitle({ title: '新建采购订单' });
            this.loadInitData();
        }
    },

    loadInitData: function() {
        var self = this;
        this.setData({ loading: true });
        Promise.all([
            api_1.getSupplierList({ page: 1, pageSize: 100 }),
            api_1.getAllWarehouses(),
            api_1.getAllAccounts(),
        ]).then(function(res) {
            self.setData({
                suppliers: res[0].records || [],
                warehouses: res[1] || [],
                accounts: res[2].records || [],
                loading: false,
            });
        }).catch(function(err) {
            console.error('加载数据失败', err);
            self.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    loadOrderData: function(orderId) {
        var self = this;
        this.setData({ loading: true });
        Promise.all([
            api_1.getPurchaseOrderDetail(orderId),
            api_1.getPurchaseOrderItems(orderId),
            api_1.getSupplierList({ page: 1, pageSize: 100 }),
            api_1.getAllWarehouses(),
            api_1.getAllAccounts(),
        ]).then(function(res) {
            var order = res[0], items = res[1], suppliers = res[2], warehouses = res[3], accounts = res[4];
            // 转换items为goodsList格式
            var goodsList = (items || []).map(function(item) {
                return {
                    id: item.skuId,
                    skuCode: item.skuCode,
                    productName: item.skuName,
                    unit: item.unit || '',
                    price: item.unitPrice,
                    quantity: item.quantity,
                };
            });
            // 查找选中的供应商、仓库、账户索引
            var supplierIndex = (suppliers.records || []).findIndex(function(s) { return s.id === order.supplierId; });
            var warehouseIndex = (warehouses || []).findIndex(function(w) { return w.id === order.warehouseId; });
            var accountIndex = (accounts.records || []).findIndex(function(a) { return a.id === order.accountId; });
            // 付款方式索引
            var paymentMethodIndex = self.data.paymentMethods.indexOf(order.paymentMethod || '');
            if (paymentMethodIndex < 0) paymentMethodIndex = 0;
            self.setData({
                order: order,
                goodsList: goodsList,
                suppliers: suppliers.records || [],
                warehouses: warehouses || [],
                accounts: accounts.records || [],
                selectedSupplier: supplierIndex >= 0 ? suppliers.records[supplierIndex] : null,
                supplierIndex: supplierIndex >= 0 ? supplierIndex : 0,
                selectedWarehouse: warehouseIndex >= 0 ? warehouses[warehouseIndex] : null,
                warehouseIndex: warehouseIndex >= 0 ? warehouseIndex : 0,
                selectedAccount: accountIndex >= 0 ? accounts.records[accountIndex] : null,
                accountIndex: accountIndex >= 0 ? accountIndex : 0,
                orderDate: order.orderDate || (0, index_1.formatDate)(new Date()),
                deliveryDate: order.deliveryDate || '',
                selectedPaymentMethod: order.paymentMethod || '',
                paymentMethodIndex: paymentMethodIndex,
                attachmentUrls: order.attachmentUrls || [],
                remark: order.remark || '',
                totalAmount: order.totalAmount || 0,
                statusName: order.statusName || (order.status === 'DRAFT' ? '草稿' : order.status === 'SUBMITTED' ? '已提交' : order.status || '草稿'),
                loading: false,
            });
            self.calculateTotal();
        }).catch(function(err) {
            console.error('加载订单数据失败', err);
            self.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onSelectSupplier: function() {
        this.setData({ showSupplierPicker: true });
    },

    onCloseSupplierPicker: function() {
        this.setData({ showSupplierPicker: false });
    },

    onSupplierChange: function(e) {
        var index = e.detail.value[0];
        var suppliers = this.data.suppliers;
        this.setData({
            supplierIndex: index,
            selectedSupplier: suppliers[index] || null,
        });
    },

    onSupplierConfirm: function() {
        var index = this.data.supplierIndex;
        var suppliers = this.data.suppliers;
        if (suppliers[index]) {
            this.setData({
                selectedSupplier: suppliers[index],
                showSupplierPicker: false,
            });
        }
    },

    onSupplierCancel: function() {
        this.setData({ showSupplierPicker: false });
    },

    onSelectWarehouse: function() {
        this.setData({ showWarehousePicker: true });
    },

    onCloseWarehousePicker: function() {
        this.setData({ showWarehousePicker: false });
    },

    onWarehouseChange: function(e) {
        var index = e.detail.value[0];
        var warehouses = this.data.warehouses;
        this.setData({
            warehouseIndex: index,
            selectedWarehouse: warehouses[index] || null,
        });
    },

    onWarehouseConfirm: function() {
        var index = this.data.warehouseIndex;
        var warehouses = this.data.warehouses;
        if (warehouses[index]) {
            this.setData({
                selectedWarehouse: warehouses[index],
                showWarehousePicker: false,
            });
        }
    },

    onWarehouseCancel: function() {
        this.setData({ showWarehousePicker: false });
    },

    onAccountTap: function() {
        this.setData({ showAccountPicker: true });
    },

    onCloseAccountPicker: function() {
        this.setData({ showAccountPicker: false });
    },

    onAccountChange: function(e) {
        var index = e.detail.value[0];
        var accounts = this.data.accounts;
        this.setData({
            accountIndex: index,
            selectedAccount: accounts[index] || null,
        });
    },

    onAccountConfirm: function() {
        var index = this.data.accountIndex;
        var accounts = this.data.accounts;
        if (accounts[index]) {
            this.setData({
                selectedAccount: accounts[index],
                showAccountPicker: false,
            });
        }
    },

    onAccountCancel: function() {
        this.setData({ showAccountPicker: false });
    },

    onDateChange: function(e) {
        this.setData({ orderDate: e.detail.value });
    },

    onDeliveryDateChange: function(e) {
        this.setData({ deliveryDate: e.detail.value });
    },

    onPaymentMethodChange: function(e) {
        var index = e.detail.value;
        this.setData({
            paymentMethodIndex: index,
            selectedPaymentMethod: this.data.paymentMethods[index] || '',
        });
    },

    onAddGoods: function() {
        if (this.data.availableGoods.length === 0) {
            this.setData({ showGoodsPicker: true, goodsPage: 1, goodsHasMore: true });
            this.loadGoods();
        } else {
            this.setData({ showGoodsPicker: true });
        }
    },

    loadGoods: function() {
        var self = this;
        var data = this.data;
        if (data.goodsLoading || !data.goodsHasMore) return;
        this.setData({ goodsLoading: true });
        api_1.getProductList({ page: data.goodsPage, pageSize: data.goodsPageSize })
            .then(function(res) {
                var records = res.records || [];
                var availableGoods = data.goodsPage === 1 ? records : [].concat(self.data.availableGoods, records);
                self.setData({
                    availableGoods: availableGoods,
                    goodsPage: data.goodsPage + 1,
                    goodsLoading: false,
                    goodsHasMore: records.length >= data.goodsPageSize,
                });
            })
            .catch(function(err) {
                console.error('加载商品失败', err);
                self.setData({ goodsLoading: false });
            });
    },

    onGoodsPickerScrollBottom: function() {
        this.loadGoods();
    },

    onGoodsSelect: function(e) {
        var item = e.currentTarget.dataset.item;
        var existing = this.data.goodsList.find(function(g) { return g.id === item.id; });
        if (existing) {
            wx.showToast({ title: '商品已添加', icon: 'none' });
            return;
        }
        var newList = this.data.goodsList.concat([Object.assign({}, item, { quantity: 1 })]);
        this.setData({
            goodsList: newList,
            showGoodsPicker: false,
        });
        this.calculateTotal();
    },

    onGoodsPickerClose: function() {
        this.setData({ showGoodsPicker: false });
    },

    onGoodsPriceChange: function(e) {
        var index = e.currentTarget.dataset.index;
        var value = e.detail.value;
        var goodsList = this.data.goodsList;
        goodsList[index].price = parseFloat(value) || 0;
        this.setData({ goodsList: goodsList });
        this.calculateTotal();
    },

    onGoodsQtyChange: function(e) {
        var index = e.currentTarget.dataset.index;
        var value = e.detail.value;
        var goodsList = this.data.goodsList;
        goodsList[index].quantity = parseInt(value) || 0;
        this.setData({ goodsList: goodsList });
        this.calculateTotal();
    },

    onRemoveGoods: function(e) {
        var index = e.currentTarget.dataset.index;
        var goodsList = this.data.goodsList.filter(function(_, i) { return i !== index; });
        this.setData({ goodsList: goodsList });
        this.calculateTotal();
    },

    onRemarkInput: function(e) {
        this.setData({ remark: e.detail.value });
    },

    onContactNameInput: function(e) {
        this.setData({ contactName: e.detail.value });
    },

    onContactPhoneInput: function(e) {
        this.setData({ contactPhone: e.detail.value });
    },

    onContactAddressInput: function(e) {
        this.setData({ contactAddress: e.detail.value });
    },

    calculateTotal: function() {
        var total = this.data.goodsList.reduce(function(sum, item) {
            return sum + (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0);
        }, 0);
        this.setData({ totalAmount: total });
    },

    onSubmit: function() {
        var selectedSupplier = this.data.selectedSupplier;
        var selectedWarehouse = this.data.selectedWarehouse;
        var goodsList = this.data.goodsList;
        if (!selectedSupplier) {
            wx.showToast({ title: '请选择供应商', icon: 'none' });
            return;
        }
        if (!selectedWarehouse) {
            wx.showToast({ title: '请选择入库仓库', icon: 'none' });
            return;
        }
        if (goodsList.length === 0) {
            wx.showToast({ title: '请添加商品', icon: 'none' });
            return;
        }
        var data = {
            supplierId: selectedSupplier.id,
            warehouseId: selectedWarehouse.id,
            orderDate: this.data.orderDate,
            deliveryDate: this.data.deliveryDate,
            paymentMethod: this.data.selectedPaymentMethod,
            paymentAccount: this.data.selectedAccount ? this.data.selectedAccount.id : null,
            totalAmount: this.data.totalAmount,
            discountAmount: 0,
            payAmount: this.data.totalAmount,
            contactName: this.data.contactName || '',
            contactPhone: this.data.contactPhone || '',
            contactAddress: this.data.contactAddress || '',
            remark: this.data.remark,
            items: goodsList.map(function(g) {
                return {
                    skuId: g.id,
                    unitPrice: parseFloat(g.price) || 0,
                    quantity: parseInt(g.quantity) || 0,
                };
            }),
        };
        var self = this;
        this.setData({ submitting: true });
        wx.showLoading({ title: '提交中...' });
        var action = this.data.isEdit
            ? api_1.updatePurchaseOrder(this.data.orderId, data)
            : api_1.createPurchaseOrder(data);
        action.then(function() {
            wx.hideLoading();
            wx.showToast({ title: '提交成功', icon: 'success' });
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            wx.hideLoading();
            wx.showToast({ title: err.message || '提交失败', icon: 'none' });
        }).finally(function() {
            self.setData({ submitting: false });
        });
    },

    onCancel: function() {
        wx.navigateBack();
    },

    onSave: function() {
        var selectedSupplier = this.data.selectedSupplier;
        var selectedWarehouse = this.data.selectedWarehouse;
        var goodsList = this.data.goodsList;

        if (!selectedSupplier) {
            wx.showToast({ title: '请选择供应商', icon: 'none' });
            return;
        }
        if (!selectedWarehouse) {
            wx.showToast({ title: '请选择入库仓库', icon: 'none' });
            return;
        }
        if (goodsList.length === 0) {
            wx.showToast({ title: '请添加商品', icon: 'none' });
            return;
        }

        var data = {
            supplierId: selectedSupplier.id,
            warehouseId: selectedWarehouse.id,
            orderDate: this.data.orderDate,
            deliveryDate: this.data.deliveryDate,
            paymentMethod: this.data.selectedPaymentMethod,
            paymentAccount: this.data.selectedAccount ? this.data.selectedAccount.id : null,
            totalAmount: this.data.totalAmount,
            discountAmount: 0,
            payAmount: this.data.totalAmount,
            contactName: this.data.contactName || '',
            contactPhone: this.data.contactPhone || '',
            contactAddress: this.data.contactAddress || '',
            remark: this.data.remark,
            items: goodsList.map(function(g) {
                return {
                    skuId: g.id,
                    unitPrice: parseFloat(g.price) || 0,
                    quantity: parseInt(g.quantity) || 0,
                };
            }),
        };

        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });

        var action = this.data.isEdit
            ? api_1.updatePurchaseOrder(this.data.orderId, data)
            : api_1.createPurchaseOrder(data);

        var self = this;
        action.then(function() {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            wx.hideLoading();
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        }).finally(function() {
            self.setData({ submitting: false });
        });
    },

    onSaveAndSubmit: function() {
        this.onSubmit();
    },

    onAddAttachment: function() {
        var self = this;
        var currentCount = this.data.attachments.length;
        var remaining = 10 - currentCount;
        if (remaining <= 0) {
            wx.showToast({ title: '最多上传10张附件', icon: 'none' });
            return;
        }
        wx.chooseImage({
            count: remaining,
            sizeType: ['compressed'],
            sourceType: ['album', 'camera'],
            success: function(res) {
                var tempFiles = res.tempFiles;
                var tempPaths = res.tempFilePaths;
                // 显示本地预览
                var newAttachments = self.data.attachments.concat(tempPaths);
                self.setData({ attachments: newAttachments });
                // 上传到服务器
                var uploadPromises = tempPaths.map(function(path) {
                    return api_1.uploadImage(path, 'PURCHASE_ORDER', self.data.orderId).then(function(result) {
                        return result.fileUrl;
                    }).catch(function(err) {
                        console.error('上传附件失败', err);
                        return null;
                    });
                });
                Promise.all(uploadPromises).then(function(urls) {
                    var validUrls = urls.filter(function(u) { return u !== null; });
                    var oldUrls = self.data.attachmentUrls || [];
                    self.setData({ attachmentUrls: oldUrls.concat(validUrls) });
                    wx.showToast({ title: '上传成功', icon: 'success' });
                });
            }
        });
    },

    onRemoveAttachment: function(e) {
        var index = e.currentTarget.dataset.index;
        var attachments = this.data.attachments.filter(function(_, i) { return i !== index; });
        this.setData({ attachments: attachments });
    },
});