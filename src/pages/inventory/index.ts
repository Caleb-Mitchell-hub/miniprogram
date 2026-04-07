/**
 * 库存查询页面
 */
// import { getAllWarehouses, getInventoryList } from '../../services/api';

Page({
    data: {
        // 仓库列表
        warehouses: [
            { id: 1, warehouseName: '深圳仓库', address: '深圳市南山区科技园' },
            { id: 2, warehouseName: '广州仓库', address: '广州市天河区珠江新城' },
            { id: 3, warehouseName: '东莞仓库', address: '东莞市松山湖高新区' },
        ] as any[],
        selectedWarehouse: null as any,
        showWarehousePicker: false,
        // 列表数据
        list: [
            { id: 1, skuCode: 'SKU001', productName: '商品A', warehouseName: '深圳仓库', quantity: 100, availableQuantity: 95, lockedQuantity: 5, avgCost: 25.50 },
            { id: 2, skuCode: 'SKU002', productName: '商品B', warehouseName: '深圳仓库', quantity: 200, availableQuantity: 180, lockedQuantity: 20, avgCost: 18.00 },
            { id: 3, skuCode: 'SKU003', productName: '商品C', warehouseName: '广州仓库', quantity: 150, availableQuantity: 150, lockedQuantity: 0, avgCost: 32.00 },
            { id: 4, skuCode: 'SKU004', productName: '商品D', warehouseName: '东莞仓库', quantity: 80, availableQuantity: 80, lockedQuantity: 0, avgCost: 45.00 },
            { id: 5, skuCode: 'SKU005', productName: '商品E', warehouseName: '深圳仓库', quantity: 60, availableQuantity: 55, lockedQuantity: 5, avgCost: 22.00 },
        ] as any[],
        total: 5,
        page: 1,
        pageSize: 20,
        loading: false,
        refreshing: false,
        // 筛选
        keyword: '',
        skuId: null as number | null,
    },

    onLoad() {
        // 使用模拟数据
    },

    onShow() {
        // 刷新数据
    },

    onPullDownRefresh() {
        this.setData({ refreshing: true });
        setTimeout(() => {
            this.setData({ refreshing: false });
            wx.stopPullDownRefresh();
        }, 500);
    },

    // 点击仓库选择器
    onWarehouseTap() {
        this.setData({ showWarehousePicker: true });
    },

    // 选择仓库
    onWarehouseSelect(e: any) {
        const { id } = e.currentTarget.dataset;
        if (!id) {
            // 选择了"全部仓库"
            this.setData({
                selectedWarehouse: null,
                showWarehousePicker: false,
            });
        } else {
            const warehouse = this.data.warehouses.find((w: any) => w.id === id);
            this.setData({
                selectedWarehouse: warehouse,
                showWarehousePicker: false,
            });
        }
        // 重新加载数据
        this.loadData();
    },

    // 关闭选择器
    onPickerClose() {
        this.setData({ showWarehousePicker: false });
    },

    // 阻止冒泡
    noop() {},

    // 搜索输入
    onSearchInput(e: any) {
        this.setData({ keyword: e.detail.value });
    },

    // 执行搜索
    onSearch() {
        this.setData({ page: 1, list: [] });
        this.loadData();
    },

    // 清除搜索
    onClearSearch() {
        this.setData({ keyword: '', page: 1, list: [] });
        this.loadData();
    },

    // 加载数据
    loadData() {
        this.setData({ loading: true });
        setTimeout(() => {
            this.setData({ loading: false });
        }, 500);
    },

    // 列表项点击
    onItemTap(e: any) {
        const { id } = e.currentTarget.dataset;
        wx.showToast({ title: '商品详情开发中', icon: 'none' });
    },

    // 扫码添加
    onScan() {
        wx.scanCode({
            success: (res) => {
                wx.showToast({ title: '扫码功能开发中', icon: 'none' });
            }
        });
    },
});
