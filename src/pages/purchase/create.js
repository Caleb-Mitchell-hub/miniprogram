"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        isEdit: false,
        orderNo: '',
        statusName: '',
        currentUser: '张三',
        currentDate: '',
        // 基本信息
        orderDate: '',
        // 供应商
        suppliers: [
            { id: 1, name: '苹果供应商' },
            { id: 2, name: '小米供应商' },
            { id: 3, name: '华为供应商' },
            { id: 4, name: 'OPPO供应商' },
            { id: 5, name: 'vivo供应商' },
        ],
        supplierIndex: 0,
        selectedSupplier: null,
        // 仓库
        warehouses: [
            { id: 1, warehouseName: '深圳仓库' },
            { id: 2, warehouseName: '广州仓库' },
            { id: 3, warehouseName: '东莞仓库' },
        ],
        warehouseIndex: 0,
        selectedWarehouse: null,
        // 账户
        accounts: [
            { id: 1, accountName: '基本户', accountNo: '6222 **** **** 1234' },
            { id: 2, accountName: '一般户', accountNo: '6228 **** **** 5678' },
            { id: 3, accountName: '采购专户', accountNo: '6217 **** **** 9012' },
            { id: 4, accountName: '费用户', accountNo: '6226 **** **** 3456' },
        ],
        accountIndex: 0,
        selectedAccount: null,
        // 商品明细（Excel格式）
        goodsList: [
            { id: 1, productName: '', skuCode: '', quantity: '', price: '', amount: 0 }
        ],
        totalAmount: '0.00',
        // 商品选项
        showGoodsPicker: false,
        selectGoodsIndex: -1,
        tempSelectedIds: [],
        goodsOptions: [
            { id: 1, productName: 'iPhone 15 Pro 屏幕总成', skuCode: 'SKU001', price: 899 },
            { id: 2, productName: 'iPhone 15 电池', skuCode: 'SKU002', price: 199 },
            { id: 3, productName: '三星 OLED 屏幕', skuCode: 'SKU003', price: 699 },
            { id: 4, productName: '华为 Mate 60 电池', skuCode: 'SKU004', price: 299 },
            { id: 5, productName: '小米 14 屏幕总成', skuCode: 'SKU005', price: 499 },
            { id: 6, productName: 'OPPO Find X7 电池', skuCode: 'SKU006', price: 189 },
        ],
        // 备注
        remark: '',
        // 附件
        attachments: [],
    },
    onLoad: function(options) {
        const now = new Date();
        const dateStr = now.getFullYear() + '-' + 
            String(now.getMonth() + 1).padStart(2, '0') + '-' + 
            String(now.getDate()).padStart(2, '0');
        this.setData({ 
            currentDate: dateStr,
            orderDate: dateStr
        });
        if (options.id) {
            this.setData({ 
                isEdit: true, 
                orderNo: 'PO20260401001', 
                statusName: '已提交',
                supplierIndex: 0,
                selectedSupplier: { id: 1, name: '苹果供应商' },
                warehouseIndex: 0,
                selectedWarehouse: { id: 1, warehouseName: '深圳仓库' },
                accountIndex: 0,
                selectedAccount: { id: 1, accountName: '基本户', accountNo: '6222 **** **** 1234' },
                goodsList: [
                    { id: 1, productName: 'iPhone 15 Pro 屏幕总成', skuCode: 'SKU001', quantity: '10', price: '899', amount: 8990 },
                    { id: 2, productName: 'iPhone 15 电池', skuCode: 'SKU002', quantity: '20', price: '199', amount: 3980 },
                ],
                totalAmount: '12970.00',
                remark: '紧急采购订单',
            });
        }
    },
    // 供应商选择
    onSupplierChange: function(e) {
        const index = e.detail.value;
        this.setData({
            supplierIndex: index,
            selectedSupplier: this.data.suppliers[index]
        });
    },
    // 仓库选择
    onWarehouseChange: function(e) {
        const index = e.detail.value;
        this.setData({
            warehouseIndex: index,
            selectedWarehouse: this.data.warehouses[index]
        });
    },
    // 账户选择
    onAccountChange: function(e) {
        const index = e.detail.value;
        this.setData({
            accountIndex: index,
            selectedAccount: this.data.accounts[index]
        });
    },
    // 日期选择
    onDateChange: function(e) {
        this.setData({ orderDate: e.detail.value });
    },
    // 备注输入
    onRemarkInput: function(e) {
        this.setData({ remark: e.detail.value });
    },
    // 添加商品行
    onAddGoods: function() {
        const goods = this.data.goodsList;
        const newId = goods.length > 0 ? Math.max(...goods.map(g => g.id)) + 1 : 1;
        goods.push({ id: newId, productName: '', skuCode: '', quantity: '', price: '', amount: 0 });
        this.setData({ goodsList: goods });
    },
    // 选择商品
    onSelectGoods: function(e) {
        const index = e.currentTarget.dataset.index;
        // 重置所有选中状态
        const options = this.data.goodsOptions.map(item => {
            item.selected = false;
            return item;
        });
        this.setData({
            showGoodsPicker: true,
            selectGoodsIndex: index,
            goodsOptions: options,
            tempSelectedIds: []
        });
    },
    // 商品选项选中/取消
    onGoodsOptionSelect: function(e) {
        const id = e.currentTarget.dataset.id;
        const { goodsOptions, tempSelectedIds } = this.data;
        let newSelectedIds = [...tempSelectedIds];
        if (newSelectedIds.includes(id)) {
            newSelectedIds = newSelectedIds.filter(i => i !== id);
        } else {
            newSelectedIds.push(id);
        }
        goodsOptions.forEach(item => {
            item.selected = newSelectedIds.includes(item.id);
        });
        this.setData({ 
            goodsOptions: goodsOptions,
            tempSelectedIds: newSelectedIds 
        });
    },
    // 确认商品选择（支持多选）
    onGoodsConfirm: function() {
        const { selectGoodsIndex, goodsList, goodsOptions } = this.data;
        const selectedItems = goodsOptions.filter(item => item.selected);
        
        if (selectedItems.length > 0) {
            // 如果没有数量，默认数量为1
            let currentQty = parseFloat(goodsList[selectGoodsIndex].quantity) || 0;
            if (currentQty === 0) {
                currentQty = 1;
            }
            
            // 更新第一行
            const firstSelected = selectedItems[0];
            const firstPrice = parseFloat(firstSelected.price) || 0;
            const newAmount = currentQty * firstPrice;
            
            // 构建新数组
            let newList = goodsList.map((item, idx) => {
                if (idx === selectGoodsIndex) {
                    return {
                        ...item,
                        productName: firstSelected.productName,
                        skuCode: firstSelected.skuCode,
                        price: firstPrice,
                        quantity: String(currentQty),
                        amount: newAmount
                    };
                }
                return item;
            });
            
            // 如果选择了多个商品，添加新行
            for (let i = 1; i < selectedItems.length; i++) {
                const item = selectedItems[i];
                const price = parseFloat(item.price) || 0;
                newList.push({
                    id: Date.now() + i,
                    productName: item.productName,
                    skuCode: item.skuCode,
                    quantity: '1',
                    price: price,
                    amount: price
                });
            }
            
            this.setData({ 
                goodsList: newList,
                showGoodsPicker: false,
                tempSelectedIds: []
            });
            this.calculateTotal();
        } else {
            this.setData({ 
                showGoodsPicker: false,
                tempSelectedIds: []
            });
        }
    },
    // 关闭商品选择器
    onCloseGoodsPicker: function() {
        this.setData({ showGoodsPicker: false });
    },
    // 删除商品行
    onRemoveGoods: function(e) {
        const index = e.currentTarget.dataset.index;
        const goods = this.data.goodsList;
        if (goods.length > 1) {
            goods.splice(index, 1);
            this.setData({ goodsList: goods });
            this.calculateTotal();
        }
    },
    // 商品名称输入
    onGoodsNameChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goods = this.data.goodsList;
        goods[index].productName = value;
        this.setData({ goodsList: goods });
    },
    // SKU输入
    onGoodsSkuChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goods = this.data.goodsList;
        goods[index].skuCode = value;
        this.setData({ goodsList: goods });
    },
    // 数量输入
    onGoodsQtyChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goods = this.data.goodsList;
        const qty = parseFloat(value) || 0;
        const price = parseFloat(goods[index].price) || 0;
        goods[index].quantity = value;
        goods[index].amount = qty * price;
        this.setData({ goodsList: goods });
        this.calculateTotal();
    },
    // 单价输入
    onGoodsPriceChange: function(e) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goods = this.data.goodsList;
        const qty = parseFloat(goods[index].quantity) || 0;
        const price = parseFloat(value) || 0;
        goods[index].price = price;
        goods[index].amount = qty * price;
        this.setData({ goodsList: goods });
        this.calculateTotal();
    },
    // 计算合计
    calculateTotal: function() {
        const goods = this.data.goodsList;
        let total = 0;
        goods.forEach(item => {
            total += parseFloat(item.amount) || 0;
        });
        this.setData({ totalAmount: total.toFixed(2) });
    },
    // 添加附件
    onAddAttachment: function() {
        const that = this;
        wx.chooseImage({
            count: 10 - this.data.attachments.length,
            sizeType: ['compressed'],
            sourceType: ['album', 'camera'],
            success: function(res) {
                that.setData({
                    attachments: that.data.attachments.concat(res.tempFilePaths)
                });
            }
        });
    },
    // 删除附件
    onRemoveAttachment: function(e) {
        const index = e.currentTarget.dataset.index;
        const attachments = this.data.attachments;
        attachments.splice(index, 1);
        this.setData({ attachments: attachments });
    },
    // 取消
    onCancel: function() {
        wx.navigateBack();
    },
    // 保存
    onSave: function() {
        if (!this.validateOrder()) return;

        // TODO: 后端对接后调用真实 API
        // POST /api/purchase/order
        // const data = this.buildOrderData();
        // wx.request({ url: '/api/purchase/order', method: 'POST', data: data, ... });

        wx.showToast({ title: '保存成功', icon: 'success' });
        setTimeout(() => {
            wx.navigateBack();
        }, 1500);
    },
    // 保存并提交
    onSaveAndSubmit: function() {
        if (!this.validateOrder()) return;

        // 检查是否选择了付款账户（提交审批时必须）
        if (!this.data.selectedAccount) {
            wx.showToast({ title: '请选择付款账户', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认提交',
            content: '确定要保存并提交这笔采购订单吗？提交后将进入审批流程。',
            success: (res) => {
                if (res.confirm) {
                    // TODO: 后端对接后调用真实 API
                    // 1. 先保存订单
                    // POST /api/purchase/order
                    // 2. 再提交审批
                    // POST /api/purchase/order/{id}/submit

                    wx.showToast({ title: '提交成功，进入审批流程', icon: 'success' });
                    setTimeout(() => {
                        wx.navigateBack();
                    }, 1500);
                }
            }
        });
    },

    // 统一的订单校验
    validateOrder: function() {
        // 校验供应商
        if (!this.data.selectedSupplier) {
            wx.showToast({ title: '请选择供应商', icon: 'none' });
            return false;
        }
        // 校验仓库
        if (!this.data.selectedWarehouse) {
            wx.showToast({ title: '请选择入库仓库', icon: 'none' });
            return false;
        }
        // 校验商品明细
        const goods = this.data.goodsList;
        if (!goods || goods.length === 0) {
            wx.showToast({ title: '请添加商品明细', icon: 'none' });
            return false;
        }

        let hasValidItem = false;
        let errorMsg = '';

        for (let i = 0; i < goods.length; i++) {
            const item = goods[i];
            // 跳过空行
            if (!item.productName && !item.quantity && !item.price) {
                continue;
            }

            // 如果填写了商品名称，则必须填写数量和单价
            if (item.productName) {
                if (!item.quantity || parseFloat(item.quantity) <= 0) {
                    errorMsg = '第' + (i + 1) + '行商品数量必须大于0';
                    break;
                }
                if (!item.price || parseFloat(item.price) <= 0) {
                    errorMsg = '第' + (i + 1) + '行商品单价必须大于0';
                    break;
                }
                hasValidItem = true;
            }

            // 如果填写了数量或单价，则必须填写商品名称
            if ((item.quantity && parseFloat(item.quantity) > 0) || (item.price && parseFloat(item.price) > 0)) {
                if (!item.productName) {
                    errorMsg = '第' + (i + 1) + '行请先选择商品';
                    break;
                }
                hasValidItem = true;
            }
        }

        if (errorMsg) {
            wx.showToast({ title: errorMsg, icon: 'none' });
            return false;
        }

        if (!hasValidItem) {
            wx.showToast({ title: '请至少添加一笔有效的商品明细', icon: 'none' });
            return false;
        }

        return true;
    },

    // 构建订单数据
    buildOrderData: function() {
        const { selectedSupplier, selectedWarehouse, selectedAccount, orderDate, remark, goodsList } = this.data;
        const items = goodsList.filter(item => item.productName && item.quantity && item.price).map(item => ({
            productName: item.productName,
            skuCode: item.skuCode,
            quantity: parseFloat(item.quantity),
            price: parseFloat(item.price),
            amount: parseFloat(item.amount)
        }));

        return {
            supplierId: selectedSupplier.id,
            supplierName: selectedSupplier.name,
            warehouseId: selectedWarehouse.id,
            warehouseName: selectedWarehouse.warehouseName,
            accountId: selectedAccount.id,
            accountName: selectedAccount.accountName,
            orderDate: orderDate,
            remark: remark,
            items: items
        };
    },
});
