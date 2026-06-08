"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require('../../../services/api');
Page({
    data: {
        isEdit: false,
        orderId: null,
        // 基本信息
        currentUser: '',
        currentDate: '',
        orderNo: '',
        statusName: '',
        // 客户
        customers: [],
        selectedCustomer: null,
        showCustomerPicker: false,
        customerIndex: 0,
        // 联系信息
        contactName: '',
        contactPhone: '',
        shippingAddress: '',
        // 仓库
        warehouses: [],
        selectedWarehouse: null,
        showWarehousePicker: false,
        warehouseIndex: 0,
        // 账户
        accounts: [],
        selectedAccount: null,
        showAccountPicker: false,
        accountIndex: 0,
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
        // 扫码相关
        scanTipShow: false,
        scanTipText: '',
        // 附件
        attachments: [],
        attachmentUrls: [],
        // 其他
        remark: '',
        totalAmount: 0,
        submitting: false,
    },

    onLoad: function(options) {
        var self = this;
        var id = options.id;
        // 获取当前用户信息
        var app = getApp();
        var userInfo = app.globalData.userInfo;
        this.setData({
            currentUser: userInfo ? (userInfo.realName || userInfo.username || '未知') : '未知',
            currentDate: new Date().toISOString().split('T')[0],
        });
        if (id) {
            this.setData({ isEdit: true, orderId: Number(id) });
        }
        // 先加载下拉数据，再加载订单详情（编辑时）
        Promise.all([
            this.loadCustomers(),
            this.loadWarehouses(),
            this.loadAccounts(),
            this.loadGoods(),
        ]).then(function() {
            if (id) {
                self.loadOrderDetail(Number(id));
            }
        });
    },

    loadOrderDetail: function(id) {
        const self = this;
        wx.showLoading({ title: '加载中...' });
        Promise.all([
            api_1.getSalesOrderDetail(id),
            api_1.getSalesOrderItems(id),
        ]).then(function(res) {
            const order = res[0];
            const items = res[1] || [];
            wx.hideLoading();
            // 解析商品明细
            const goodsList = items.map(function(item) {
                return {
                    id: item.skuId,
                    skuCode: item.skuCode,
                    productName: item.productName,
                    unit: item.unit,
                    price: item.unitPrice,
                    quantity: item.quantity,
                };
            });
            // 付款方式索引
            var paymentMethodIndex = self.data.paymentMethods.indexOf(order.paymentMethod || '');
            if (paymentMethodIndex < 0) paymentMethodIndex = 0;
            self.setData({
                goodsList: goodsList,
                remark: order.remark || '',
                totalAmount: order.totalAmount || 0,
                contactName: order.contactName || '',
                contactPhone: order.contactPhone || '',
                shippingAddress: order.shippingAddress || '',
                deliveryDate: order.deliveryDate || '',
                selectedPaymentMethod: order.paymentMethod || '',
                paymentMethodIndex: paymentMethodIndex,
                attachmentUrls: order.attachmentUrls || [],
            });
            // 设置客户
            if (order.customerId) {
                const customers = self.data.customers;
                const idx = customers.findIndex(function(c) { return c.id === order.customerId; });
                if (idx >= 0) {
                    self.setData({
                        customerIndex: idx,
                        selectedCustomer: customers[idx],
                    });
                }
            }
            // 设置仓库
            if (order.warehouseId) {
                const warehouses = self.data.warehouses;
                const idx = warehouses.findIndex(function(w) { return w.id === order.warehouseId; });
                if (idx >= 0) {
                    self.setData({
                        warehouseIndex: idx,
                        selectedWarehouse: warehouses[idx],
                    });
                }
            }
            // 设置账户
            if (order.accountId) {
                const accounts = self.data.accounts;
                const idx = accounts.findIndex(function(a) { return a.id === order.accountId; });
                if (idx >= 0) {
                    self.setData({
                        accountIndex: idx,
                        selectedAccount: accounts[idx],
                    });
                }
            }
            // 设置日期
            if (order.orderDate) {
                self.setData({ orderDate: order.orderDate });
            }
        }).catch(function(err) {
            wx.hideLoading();
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    loadCustomers: function() {
        const self = this;
        api_1.getCustomerList({ page: 1, pageSize: 100 }).then(function(res) {
            console.log('客户列表响应:', res);
            self.setData({ customers: res.records || [] });
        }).catch(function(err) {
            console.error('加载客户失败', err);
        });
    },

    loadWarehouses: function() {
        const self = this;
        api_1.getAllWarehouses().then(function(res) {
            self.setData({ warehouses: res || [] });
        }).catch(function(err) {
            console.error('加载仓库失败', err);
        });
    },

    loadAccounts: function() {
        const self = this;
        api_1.getAllAccounts().then(function(res) {
            self.setData({ accounts: (res && res.records) || res || [] });
        }).catch(function(err) {
            console.error('加载账户失败', err);
        });
    },

    loadGoods: function() {
        var self = this;
        api_1.getProductSkuList({ page: 1, pageSize: 100 }).then(function(res) {
            console.log('商品列表响应:', res);
            // 标准化数据，确保有 productName 字段
            var records = (res && res.records || []).map(function(item) {
                return Object.assign({}, item, {
                    productName: item.skuName || item.productName || '',
                    price: item.salePrice || item.price || 0,
                });
            });
            self.setData({ availableGoods: records });
        }).catch(function(err) {
            console.error('加载商品失败', err);
        });
    },

    onSelectCustomer: function() {
        this.setData({ showCustomerPicker: true });
    },

    onCloseCustomerPicker: function() {
        this.setData({ showCustomerPicker: false });
    },

    onCustomerChange: function(e) {
        console.log('onCustomerChange原始值:', JSON.stringify(e.detail.value));
        // picker可能返回字符串或数组，统一处理
        var value = e.detail.value;
        var index = typeof value === 'string' ? parseInt(value, 10) : (Array.isArray(value) ? parseInt(value[0], 10) : parseInt(value, 10));
        var customers = this.data.customers;
        console.log('解析后索引:', index, '当前客户列表长度:', customers.length);
        console.log('选择的是:', customers[index] ? customers[index].customerName : 'undefined');
        this.setData({
            customerIndex: index,
            selectedCustomer: customers[index] || null,
        });
        console.log('设置后customerIndex:', this.data.customerIndex, 'selectedCustomer:', this.data.selectedCustomer ? this.data.selectedCustomer.customerName : 'null');
    },

    onCustomerConfirm: function() {
        const index = this.data.customerIndex;
        const customers = this.data.customers;
        if (customers[index]) {
            this.setData({
                selectedCustomer: customers[index],
                showCustomerPicker: false,
            });
        }
    },

    onCustomerCancel: function() {
        this.setData({ showCustomerPicker: false });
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
        const index = this.data.warehouseIndex;
        const warehouses = this.data.warehouses;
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
        const index = this.data.accountIndex;
        const accounts = this.data.accounts;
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

    onContactNameInput: function(e) {
        this.setData({ contactName: e.detail.value });
    },

    onContactPhoneInput: function(e) {
        this.setData({ contactPhone: e.detail.value });
    },

    onShippingAddressInput: function(e) {
        this.setData({ shippingAddress: e.detail.value });
    },

    onAddGoods: function() {
        if (this.data.availableGoods.length === 0) {
            this.loadGoods();
        }
        this.setData({ showGoodsPicker: true });
    },

    onGoodsSelect: function(e) {
        const item = e.currentTarget.dataset.item;
        const existing = this.data.goodsList.find(function(g) { return g.id === item.id; });
        if (existing) {
            wx.showToast({ title: '商品已添加', icon: 'none' });
            return;
        }
        const newList = this.data.goodsList.concat([Object.assign({}, item, { quantity: 1 })]);
        this.setData({
            goodsList: newList,
            showGoodsPicker: false,
        });
        this.calculateTotal();
    },

    onGoodsPickerClose: function() {
        this.setData({ showGoodsPicker: false });
    },

    onCloseGoodsPicker: function() {
        this.setData({ showGoodsPicker: false });
    },

    onGoodsPriceChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goodsList = this.data.goodsList;
        goodsList[index].price = parseFloat(value) || 0;
        this.setData({ goodsList: goodsList });
        this.calculateTotal();
    },

    onGoodsQtyChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goodsList = this.data.goodsList;
        goodsList[index].quantity = parseInt(value) || 0;
        this.setData({ goodsList: goodsList });
        this.calculateTotal();
    },

    onRemoveGoods: function(e) {
        const index = e.currentTarget.dataset.index;
        const goodsList = this.data.goodsList.filter(function(_, i) { return i !== index; });
        this.setData({ goodsList: goodsList });
        this.calculateTotal();
    },

    onRemarkInput: function(e) {
        this.setData({ remark: e.detail.value });
    },

    calculateTotal: function() {
        const total = this.data.goodsList.reduce(function(sum, item) {
            return sum + (item.price || 0) * (item.quantity || 0);
        }, 0);
        this.setData({ totalAmount: total });
    },

    onSubmit: function() {
        if (!this.data.selectedCustomer) {
            wx.showToast({ title: '请选择客户', icon: 'none' });
            return;
        }
        if (!this.data.selectedWarehouse) {
            wx.showToast({ title: '请选择出库仓库', icon: 'none' });
            return;
        }
        if (this.data.goodsList.length === 0) {
            wx.showToast({ title: '请添加商品', icon: 'none' });
            return;
        }

        const data = {
            customerId: this.data.selectedCustomer.id,
            warehouseId: this.data.selectedWarehouse.id,
            orderDate: this.data.orderDate,
            deliveryDate: this.data.deliveryDate,
            paymentMethod: this.data.selectedPaymentMethod,
            totalAmount: this.data.totalAmount,
            remark: this.data.remark,
            contactName: this.data.contactName,
            contactPhone: this.data.contactPhone,
            shippingAddress: this.data.shippingAddress,
            attachmentUrls: this.data.attachmentUrls,
            items: this.data.goodsList.map(function(g) {
                return {
                    skuId: g.id,
                    unitPrice: g.price,
                    quantity: g.quantity,
                };
            }),
        };

        if (this.data.selectedAccount) {
            data.accountId = this.data.selectedAccount.id;
        }

        this.setData({ submitting: true });
        wx.showLoading({ title: '提交中...' });

        const promise = this.data.isEdit
            ? api_1.updateSalesOrder(this.data.orderId, data)
            : api_1.createSalesOrder(data);

        promise.then(function() {
            wx.hideLoading();
            wx.showToast({ title: '提交成功', icon: 'success' });
            // 通知列表页刷新
            const pages = getCurrentPages();
            if (pages.length > 1) {
                const prevPage = pages[pages.length - 2];
                if (prevPage) prevPage.data.needRefresh = true;
            }
            setTimeout(function() {
                wx.navigateBack();
            }, 1500);
        }).catch(function(err) {
            wx.hideLoading();
            this.setData({ submitting: false });
            wx.showToast({ title: err.message || '提交失败', icon: 'none' });
        });
    },

    onCancel: function() {
        wx.navigateBack();
    },

    onSave: function() {
        var selectedCustomer = this.data.selectedCustomer;
        var selectedWarehouse = this.data.selectedWarehouse;
        var goodsList = this.data.goodsList;

        if (!selectedCustomer) {
            wx.showToast({ title: '请选择客户', icon: 'none' });
            return;
        }
        if (!selectedWarehouse) {
            wx.showToast({ title: '请选择出库仓库', icon: 'none' });
            return;
        }
        if (goodsList.length === 0) {
            wx.showToast({ title: '请添加商品', icon: 'none' });
            return;
        }

        var data = {
            customerId: selectedCustomer.id,
            warehouseId: selectedWarehouse.id,
            orderDate: this.data.orderDate,
            deliveryDate: this.data.deliveryDate,
            paymentMethod: this.data.selectedPaymentMethod,
            totalAmount: this.data.totalAmount,
            remark: this.data.remark,
            contactName: this.data.contactName,
            contactPhone: this.data.contactPhone,
            shippingAddress: this.data.shippingAddress,
            attachmentUrls: this.data.attachmentUrls,
            items: goodsList.map(function(g) {
                return {
                    skuId: g.id,
                    unitPrice: g.price,
                    quantity: g.quantity,
                };
            }),
        };

        if (this.data.selectedAccount) {
            data.accountId = this.data.selectedAccount.id;
        }

        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });

        var promise = this.data.isEdit
            ? api_1.updateSalesOrder(this.data.orderId, data)
            : api_1.createSalesOrder(data);

        var self = this;
        promise.then(function() {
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
                var newAttachments = self.data.attachments.concat(tempPaths);
                self.setData({ attachments: newAttachments });
                var uploadPromises = tempPaths.map(function(path) {
                    return api_1.uploadImage(path, 'SALES_ORDER', self.data.orderId).then(function(result) {
                        return result.fileUrl;
                    }).catch(function(err) {
                        console.error('上传附件失败', err);
                        wx.showToast({ title: err.message || '上传失败', icon: 'none' });
                        return null;
                    });
                });
                Promise.all(uploadPromises).then(function(urls) {
                    var validUrls = urls.filter(function(u) { return u !== null; });
                    var oldUrls = self.data.attachmentUrls || [];
                    self.setData({ attachmentUrls: oldUrls.concat(validUrls) });
                    if (validUrls.length === tempPaths.length) {
                        wx.showToast({ title: '上传成功', icon: 'success' });
                    } else if (validUrls.length > 0) {
                        wx.showToast({ title: '部分上传成功', icon: 'none' });
                    }
                });
            }
        });
    },

    onRemoveAttachment: function(e) {
        var index = e.currentTarget.dataset.index;
        var attachments = this.data.attachments.filter(function(_, i) { return i !== index; });
        var attachmentUrls = this.data.attachmentUrls.filter(function(_, i) { return i !== index; });
        this.setData({ attachments: attachments, attachmentUrls: attachmentUrls });
    },

    onPreviewAttachment: function(e) {
        var url = e.currentTarget.dataset.url;
        if (url) {
            wx.previewImage({ urls: [url] });
        }
    },

    // 扫码添加商品
    onScanAddGoods: function() {
        const self = this;
        wx.scanCode({
            success: function(res) {
                console.log('扫码结果:', res);
                const result = res.result;
                if (!result) {
                    wx.showToast({ title: '未识别到商品信息', icon: 'none' });
                    return;
                }
                // 解析扫码结果，假设返回的是 SKU 编码或商品ID
                self.searchGoodsByCode(result);
            },
            fail: function(err) {
                console.error('扫码失败', err);
                wx.showToast({ title: '扫码失败', icon: 'none' });
            }
        });
    },

    // 根据编码搜索商品
    searchGoodsByCode: function(code) {
        const self = this;
        const availableGoods = this.data.availableGoods;
        // 在商品列表中查找匹配的SKU
        const matchedGoods = availableGoods.find(function(item) {
            return item.skuCode === code || item.barCode === code || item.id.toString() === code;
        });
        if (matchedGoods) {
            self.addGoodsWithSerialSupport(matchedGoods);
        } else {
            wx.showToast({ title: '未找到匹配商品', icon: 'none' });
        }
    },

    // 添加商品并检查是否需要序列号
    addGoodsWithSerialSupport: function(goodsItem) {
        const self = this;
        // 检查是否是需要序列号的商品
        const needSerialNo = goodsItem.needSerialNo === true;
        const newItem = Object.assign({}, goodsItem, {
            quantity: 1,
            needSerialNo: needSerialNo,
            serialNumbers: [],
            serialScanCount: 0,
        });
        // 如果是需要序列号的商品，先设置数量为0，等扫描后再更新
        if (needSerialNo) {
            newItem.quantity = 0;
        }
        const newList = this.data.goodsList.concat([newItem]);
        this.setData({ goodsList: newList });
        this.calculateTotal();
        if (needSerialNo) {
            wx.showToast({ title: '请扫描序列号', icon: 'none' });
        }
    },

    // 扫码扫描序列号
    onScanSerial: function(e) {
        const self = this;
        const index = e.currentTarget.dataset.index;
        const goodsItem = this.data.goodsList[index];
        if (!goodsItem.needSerialNo) {
            return;
        }
        wx.scanCode({
            success: function(res) {
                const serialNo = res.result;
                if (!serialNo) {
                    wx.showToast({ title: '未识别到序列号', icon: 'none' });
                    return;
                }
                // 检查序列号是否已存在
                const existingSerials = goodsItem.serialNumbers || [];
                if (existingSerials.includes(serialNo)) {
                    wx.showToast({ title: '序列号已存在', icon: 'none' });
                    return;
                }
                // 更新序列号列表
                const newSerials = existingSerials.concat([serialNo]);
                const newQuantity = newSerials.length;
                const goodsList = self.data.goodsList;
                goodsList[index].serialNumbers = newSerials;
                goodsList[index].quantity = newQuantity;
                self.setData({ goodsList: goodsList });
                self.calculateTotal();
                wx.showToast({ title: '序列号 ' + newSerials.length + ' 个', icon: 'none' });
            },
            fail: function(err) {
                wx.showToast({ title: '扫码失败', icon: 'none' });
            }
        });
    },

    // 扫码提示显示
    showScanTip: function(text) {
        this.setData({ scanTipShow: true, scanTipText: text });
        setTimeout(function() {
            self.setData({ scanTipShow: false });
        }, 3000);
    },
});