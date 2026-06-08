/**
 * 创建采购订单页
 */
import { getSupplierList, getAllWarehouses, getAllAccounts, getProductList, createPurchaseOrder, updatePurchaseOrder, getPurchaseOrderDetail, getPurchaseOrderItems } from '../../../services/api';
import { formatDate } from '../../../utils/index';

interface SupplierItem {
    id: number;
    supplierName: string;
}
interface WarehouseItem {
    id: number;
    warehouseName: string;
}
interface AccountItem {
    id: number;
    accountName: string;
    accountNo: string;
    bankName: string;
}
interface ProductItem {
    id: number;
    skuCode: string;
    productName: string;
    unit: string;
    costPrice: number;
}

Page({
    data: {
        isEdit: false,
        orderId: null as number | null,
        // 基本信息
        currentUser: '',
        currentDate: formatDate(new Date()),
        orderNo: '',
        statusName: '',
        // 供应商
        suppliers: [] as SupplierItem[],
        selectedSupplier: null as SupplierItem | null,
        showSupplierPicker: false,
        supplierIndex: 0,
        // 账户
        accounts: [] as AccountItem[],
        selectedAccount: null as AccountItem | null,
        showAccountPicker: false,
        accountIndex: 0,
        // 仓库
        warehouses: [] as WarehouseItem[],
        selectedWarehouse: null as WarehouseItem | null,
        showWarehousePicker: false,
        warehouseIndex: 0,
        // 日期
        orderDate: formatDate(new Date()),
        showDatePicker: false,
        // 商品
        goodsList: [] as any[],
        showGoodsPicker: false,
        availableGoods: [] as ProductItem[],
        goodsPage: 1,
        goodsPageSize: 20,
        goodsLoading: false,
        goodsHasMore: true,
        // 其他
        remark: '',
        totalAmount: 0,
        loading: false,
        submitting: false,
    },

    onLoad(options: any) {
        const { id } = options;
        // 获取当前用户信息
        const app = getApp();
        const userInfo = app.globalData.userInfo;
        this.setData({
            currentUser: userInfo?.realName || userInfo?.username || '未知',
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

    loadInitData() {
        this.setData({ loading: true });
        const self = this;
        Promise.all([
            getSupplierList({ page: 1, pageSize: 100 }),
            getAllWarehouses(),
            getAllAccounts(),
        ]).then((res: any[]) => {
            const suppliers = res[0];
            const warehouses = res[1];
            const accounts = res[2];
            console.log('供应商数据:', suppliers);
            console.log('仓库数据:', warehouses);
            console.log('账户数据:', accounts);
            self.setData({
                suppliers: suppliers.records || [],
                warehouses: warehouses || [],
                accounts: accounts.records || [],
                loading: false,
            });
        }).catch((err: any) => {
            console.error('加载数据失败', err);
            this.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    loadOrderData(orderId: number) {
        this.setData({ loading: true });
        Promise.all([
            getPurchaseOrderDetail(orderId),
            getPurchaseOrderItems(orderId),
            getSupplierList({ page: 1, pageSize: 100 }),
            getAllWarehouses(),
            getAllAccounts(),
        ]).then(([order, items, suppliers, warehouses, accounts]: [any, any[], any, any, any]) => {
            // 转换items为goodsList格式
            const goodsList = (items || []).map((item: any) => ({
                id: item.skuId,
                skuCode: item.skuCode,
                productName: item.skuName,
                unit: item.unit || '',
                price: item.unitPrice,
                quantity: item.quantity,
            }));

            // 查找选中的供应商、仓库、账户索引
            const supplierIndex = (suppliers.records || []).findIndex((s: any) => s.id === order.supplierId);
            const warehouseIndex = (warehouses || []).findIndex((w: any) => w.id === order.warehouseId);

            this.setData({
                order,
                goodsList,
                suppliers: suppliers.records || [],
                warehouses: warehouses || [],
                accounts: accounts.records || [],
                selectedSupplier: supplierIndex >= 0 ? suppliers.records[supplierIndex] : null,
                supplierIndex: supplierIndex >= 0 ? supplierIndex : 0,
                selectedWarehouse: warehouseIndex >= 0 ? warehouses[warehouseIndex] : null,
                warehouseIndex: warehouseIndex >= 0 ? warehouseIndex : 0,
                orderDate: order.orderDate || formatDate(new Date()),
                remark: order.remark || '',
                totalAmount: order.totalAmount || 0,
                loading: false,
            });
            this.calculateTotal();
        }).catch((err: any) => {
            console.error('加载订单数据失败', err);
            this.setData({ loading: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onSelectSupplier() {
        this.setData({ showSupplierPicker: true });
    },

    onCloseSupplierPicker() {
        this.setData({ showSupplierPicker: false });
    },

    onSupplierChange(e: any) {
        const index = e.detail.value[0];
        const suppliers = this.data.suppliers;
        this.setData({
            supplierIndex: index,
            selectedSupplier: suppliers[index] || null,
        });
    },

    onSupplierConfirm() {
        const index = this.data.supplierIndex;
        const suppliers = this.data.suppliers;
        if (suppliers[index]) {
            this.setData({
                selectedSupplier: suppliers[index],
                showSupplierPicker: false,
            });
        }
    },

    onSupplierCancel() {
        this.setData({ showSupplierPicker: false });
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
        this.setData({ accountIndex: e.detail.value[0] });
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
            this.setData({ showGoodsPicker: true, goodsPage: 1, goodsHasMore: true });
            this.loadGoods();
        } else {
            this.setData({ showGoodsPicker: true });
        }
    },

    loadGoods() {
        const { goodsPage, goodsPageSize, goodsLoading, goodsHasMore } = this.data;
        if (goodsLoading || !goodsHasMore) return;

        this.setData({ goodsLoading: true });
        getProductList({ page: goodsPage, pageSize: goodsPageSize })
            .then((res: any) => {
                const records = res.records || [];
                const availableGoods = goodsPage === 1 ? records : [...this.data.availableGoods, ...records];
                this.setData({
                    availableGoods,
                    goodsPage: goodsPage + 1,
                    goodsLoading: false,
                    goodsHasMore: records.length >= goodsPageSize,
                });
            })
            .catch((err: any) => {
                console.error('加载商品失败', err);
                this.setData({ goodsLoading: false });
            });
    },

    onGoodsPickerScrollBottom() {
        this.loadGoods();
    },

    onGoodsSelect(e: any) {
        const item = e.currentTarget.dataset.item;
        const existing = this.data.goodsList.find((g: any) => g.id === item.id);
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

    onGoodsPriceChange(e: any) {
        const { index, value } = e.currentTarget.dataset;
        const goodsList = this.data.goodsList;
        (goodsList as any)[index].price = parseFloat(value) || 0;
        this.setData({ goodsList });
        this.calculateTotal();
    },

    onGoodsQtyChange(e: any) {
        const { index, value } = e.currentTarget.dataset;
        const goodsList = this.data.goodsList;
        (goodsList as any)[index].quantity = parseInt(value) || 0;
        this.setData({ goodsList });
        this.calculateTotal();
    },

    onRemoveGoods(e: any) {
        const { index } = e.currentTarget.dataset;
        const goodsList = this.data.goodsList.filter((_: any, i: number) => i !== index);
        this.setData({ goodsList });
        this.calculateTotal();
    },

    onRemarkInput(e: any) {
        this.setData({ remark: e.detail.value });
    },

    calculateTotal() {
        const total = this.data.goodsList.reduce((sum: number, item: any) => {
            return sum + (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0);
        }, 0);
        this.setData({ totalAmount: total });
    },

    onSubmit() {
        const { selectedSupplier, selectedWarehouse, goodsList } = this.data;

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

        const data = {
            supplierId: selectedSupplier.id,
            warehouseId: selectedWarehouse.id,
            orderDate: this.data.orderDate,
            totalAmount: this.data.totalAmount,
            discountAmount: 0,
            remark: this.data.remark,
            items: goodsList.map((g: any) => ({
                skuId: g.id,
                unitPrice: parseFloat(g.price) || 0,
                quantity: parseInt(g.quantity) || 0,
            })),
        };

        this.setData({ submitting: true });
        wx.showLoading({ title: '提交中...' });

        const action = this.data.isEdit
            ? updatePurchaseOrder(this.data.orderId!, data)
            : createPurchaseOrder(data);

        action.then(() => {
            wx.hideLoading();
            wx.showToast({ title: '提交成功', icon: 'success' });
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }).catch((err: any) => {
            wx.hideLoading();
            wx.showToast({ title: err.message || '提交失败', icon: 'none' });
        }).finally(() => {
            this.setData({ submitting: false });
        });
    },

    onCancel() {
        wx.navigateBack();
    },

    onSave() {
        const { selectedSupplier, selectedWarehouse, goodsList } = this.data;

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

        const data = {
            supplierId: selectedSupplier.id,
            warehouseId: selectedWarehouse.id,
            orderDate: this.data.orderDate,
            totalAmount: this.data.totalAmount,
            discountAmount: 0,
            remark: this.data.remark,
            items: goodsList.map((g: any) => ({
                skuId: g.id,
                unitPrice: parseFloat(g.price) || 0,
                quantity: parseInt(g.quantity) || 0,
            })),
        };

        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });

        const action = this.data.isEdit
            ? updatePurchaseOrder(this.data.orderId!, data)
            : createPurchaseOrder(data);

        action.then(() => {
            wx.hideLoading();
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(() => {
                wx.navigateBack();
            }, 1500);
        }).catch((err: any) => {
            wx.hideLoading();
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        }).finally(() => {
            this.setData({ submitting: false });
        });
    },

    onSaveAndSubmit() {
        this.onSubmit();
    },
});
