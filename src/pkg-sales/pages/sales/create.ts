/**
 * 创建/编辑销售订单页
 */
import { getCustomerList, getAllWarehouses, getAllAccounts, getProductSkuList, createSalesOrder, getSalesOrderDetail, getSalesOrderItems, updateSalesOrder } from '../../../services/api';

interface GoodsItem {
  id: number;
  skuCode: string;
  productName: string;
  unit: string;
  price: number;
  quantity: number;
}

Page({
    data: {
        isEdit: false,
        orderId: null as number | null,
        // 基本信息
        currentUser: '',
        currentDate: '',
        orderNo: '',
        statusName: '',
        // 客户
        customers: [] as any[],
        selectedCustomer: null as any,
        showCustomerPicker: false,
        customerIndex: 0,
        // 仓库
        warehouses: [] as any[],
        selectedWarehouse: null as any,
        showWarehousePicker: false,
        warehouseIndex: 0,
        // 账户
        accounts: [] as any[],
        selectedAccount: null as any,
        showAccountPicker: false,
        accountIndex: 0,
        // 日期
        orderDate: '',
        showDatePicker: false,
        // 商品
        goodsList: [] as GoodsItem[],
        showGoodsPicker: false,
        availableGoods: [] as any[],
        remark: '',
        totalAmount: 0,
        submitting: false,
    },

    onLoad(options: any) {
        const { id } = options;
        // 获取当前用户信息
        const app = getApp();
        const userInfo = app.globalData.userInfo;
        this.setData({
            currentUser: userInfo?.realName || userInfo?.username || '未知',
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
        ]).then(() => {
            if (id) {
                this.loadOrderDetail(Number(id));
            }
        });
    },

    loadOrderDetail(id: number) {
        wx.showLoading({ title: '加载中...' });
        Promise.all([
            getSalesOrderDetail(id),
            getSalesOrderItems(id),
        ]).then(([order, items]: [any, any]) => {
            wx.hideLoading();
            // 解析商品明细
            const goodsList = (items || []).map((item: any) => ({
                id: item.skuId,
                skuCode: item.skuCode,
                productName: item.productName,
                unit: item.unit,
                price: item.unitPrice,
                quantity: item.quantity,
            }));
            this.setData({
                goodsList,
                remark: order.remark || '',
                totalAmount: order.totalAmount || 0,
            });
            // 设置客户
            if (order.customerId) {
                const customers = this.data.customers;
                const idx = customers.findIndex((c: any) => c.id === order.customerId);
                if (idx >= 0) {
                    this.setData({
                        customerIndex: idx,
                        selectedCustomer: customers[idx],
                    });
                }
            }
            // 设置仓库
            if (order.warehouseId) {
                const warehouses = this.data.warehouses;
                const idx = warehouses.findIndex((w: any) => w.id === order.warehouseId);
                if (idx >= 0) {
                    this.setData({
                        warehouseIndex: idx,
                        selectedWarehouse: warehouses[idx],
                    });
                }
            }
            // 设置日期
            if (order.orderDate) {
                this.setData({ orderDate: order.orderDate });
            }
        }).catch((err: any) => {
            wx.hideLoading();
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    loadCustomers() {
        getCustomerList({ page: 1, pageSize: 100 }).then((res: any) => {
            this.setData({ customers: res.records || [] });
        }).catch((err: any) => {
            console.error('加载客户失败', err);
        });
    },

    loadWarehouses() {
        getAllWarehouses().then((res: any) => {
            this.setData({ warehouses: res || [] });
        }).catch((err: any) => {
            console.error('加载仓库失败', err);
        });
    },

    loadAccounts() {
        getAllAccounts().then((res: any) => {
            this.setData({ accounts: (res && res.records) || res || [] });
        }).catch((err: any) => {
            console.error('加载账户失败', err);
        });
    },

    loadGoods() {
        getProductSkuList({ page: 1, pageSize: 100 }).then((res: any) => {
            console.log('商品列表响应:', res);
            // 标准化数据，确保有 productName 字段
            const records = (res?.records || []).map((item: any) => ({
                ...item,
                productName: item.skuName || item.productName || '',
                price: item.salePrice || item.price || 0,
            }));
            this.setData({ availableGoods: records });
        }).catch((err: any) => {
            console.error('加载商品失败', err);
        });
    },

    onSelectCustomer() {
        this.setData({ showCustomerPicker: true });
    },

    onCloseCustomerPicker() {
        this.setData({ showCustomerPicker: false });
    },

    onCustomerChange(e: any) {
        const index = e.detail.value[0];
        const customers = this.data.customers;
        this.setData({
            customerIndex: index,
            selectedCustomer: customers[index] || null,
        });
    },

    onCustomerConfirm() {
        const index = this.data.customerIndex;
        const customers = this.data.customers;
        if (customers[index]) {
            this.setData({
                selectedCustomer: customers[index],
                showCustomerPicker: false,
            });
        }
    },

    onCustomerCancel() {
        this.setData({ showCustomerPicker: false });
    },

    onSelectWarehouse() {
        this.setData({ showWarehousePicker: true });
    },

    onCloseWarehousePicker() {
        this.setData({ showWarehousePicker: false });
    },

    onWarehouseChange(e: any) {
        const index = e.detail.value[0];
        const warehouses = this.data.warehouses;
        this.setData({
            warehouseIndex: index,
            selectedWarehouse: warehouses[index] || null,
        });
    },

    onWarehouseConfirm() {
        const index = this.data.warehouseIndex;
        const warehouses = this.data.warehouses;
        if (warehouses[index]) {
            this.setData({
                selectedWarehouse: warehouses[index],
                showWarehousePicker: false,
            });
        }
    },

    onWarehouseCancel() {
        this.setData({ showWarehousePicker: false });
    },

    onAccountTap() {
        this.setData({ showAccountPicker: true });
    },

    onCloseAccountPicker() {
        this.setData({ showAccountPicker: false });
    },

    onAccountChange(e: any) {
        const index = e.detail.value[0];
        const accounts = this.data.accounts;
        this.setData({
            accountIndex: index,
            selectedAccount: accounts[index] || null,
        });
    },

    onAccountConfirm() {
        const index = this.data.accountIndex;
        const accounts = this.data.accounts;
        if (accounts[index]) {
            this.setData({
                selectedAccount: accounts[index],
                showAccountPicker: false,
            });
        }
    },

    onAccountCancel() {
        this.setData({ showAccountPicker: false });
    },

    onDateChange(e: any) {
        this.setData({ orderDate: e.detail.value });
    },

    onAddGoods() {
        if (this.data.availableGoods.length === 0) {
            this.loadGoods();
        }
        this.setData({ showGoodsPicker: true });
    },

    onGoodsSelect(e: any) {
        const item = e.currentTarget.dataset.item;
        const existing = this.data.goodsList.find((g: GoodsItem) => g.id === item.id);
        if (existing) {
            wx.showToast({ title: '商品已添加', icon: 'none' });
            return;
        }
        this.setData({
            goodsList: [...this.data.goodsList, { ...item, quantity: 1 }],
            showGoodsPicker: false,
        });
        this.calculateTotal();
    },

    onGoodsPickerClose() {
        this.setData({ showGoodsPicker: false });
    },

    onCloseGoodsPicker() {
        this.setData({ showGoodsPicker: false });
    },

    onGoodsPriceChange(e: any) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goodsList = this.data.goodsList;
        goodsList[index].price = parseFloat(value) || 0;
        this.setData({ goodsList });
        this.calculateTotal();
    },

    onGoodsQtyChange(e: any) {
        const index = e.currentTarget.dataset.index;
        const value = e.detail.value;
        const goodsList = this.data.goodsList;
        goodsList[index].quantity = parseInt(value) || 0;
        this.setData({ goodsList });
        this.calculateTotal();
    },

    onRemoveGoods(e: any) {
        const index = e.currentTarget.dataset.index;
        const goodsList = this.data.goodsList.filter((_: any, i: number) => i !== index);
        this.setData({ goodsList });
        this.calculateTotal();
    },

    onRemarkInput(e: any) {
        this.setData({ remark: e.detail.value });
    },

    calculateTotal() {
        const total = this.data.goodsList.reduce((sum: number, item: GoodsItem) => sum + (item.price || 0) * (item.quantity || 0), 0);
        this.setData({ totalAmount: total });
    },

    onSubmit() {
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

        const data: any = {
            customerId: this.data.selectedCustomer.id,
            warehouseId: this.data.selectedWarehouse.id,
            orderDate: this.data.orderDate,
            totalAmount: this.data.totalAmount,
            remark: this.data.remark,
            items: this.data.goodsList.map((g: GoodsItem) => ({
                skuId: g.id,
                unitPrice: g.price,
                quantity: g.quantity,
            })),
        };

        if (this.data.selectedAccount) {
            data.accountId = this.data.selectedAccount.id;
        }

        this.setData({ submitting: true });
        wx.showLoading({ title: '提交中...' });

        const promise = this.data.isEdit
            ? updateSalesOrder(this.data.orderId!, data)
            : createSalesOrder(data);

        promise.then(() => {
            wx.hideLoading();
            wx.showToast({ title: '提交成功', icon: 'success' });
            // 通知列表页刷新
            const pages = getCurrentPages();
            if (pages.length > 1) {
                const prevPage = pages[pages.length - 2] as any;
                if (prevPage) prevPage.data.needRefresh = true;
            }
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }).catch((err: any) => {
            wx.hideLoading();
            this.setData({ submitting: false });
            wx.showToast({ title: err.message || '提交失败', icon: 'none' });
        });
    },

    onCancel() {
        wx.navigateBack();
    },

    onSave() {
        const { selectedCustomer, selectedWarehouse, goodsList } = this.data;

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

        const data: any = {
            customerId: selectedCustomer.id,
            warehouseId: selectedWarehouse.id,
            orderDate: this.data.orderDate,
            totalAmount: this.data.totalAmount,
            remark: this.data.remark,
            items: goodsList.map((g: GoodsItem) => ({
                skuId: g.id,
                unitPrice: g.price,
                quantity: g.quantity,
            })),
        };

        if (this.data.selectedAccount) {
            data.accountId = this.data.selectedAccount.id;
        }

        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });

        const promise = this.data.isEdit
            ? updateSalesOrder(this.data.orderId!, data)
            : createSalesOrder(data);

        promise.then(() => {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }).catch((err: any) => {
            wx.hideLoading();
            this.setData({ submitting: false });
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        });
    },

    onSaveAndSubmit() {
        this.onSubmit();
    },
});