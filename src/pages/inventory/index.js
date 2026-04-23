"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const api_1 = require("../../services/api");
Page({
    data: {
        // 当前用户角色：admin-管理员/老板, warehouse_keeper-库管员
        userRole: 'admin',
        userWarehouseId: null,  // 库管员专属仓库ID

        // 仓库列表（根据角色显示）
        warehouses: [],
        allWarehouses: [],
        selectedWarehouse: null,

        // 筛选
        filterStatus: 'all',  // all, normal, warning, out_of_stock
        statusLabel: '全部状态',
        warehouseFilter: 'all',  // all 或仓库ID
        warehouseFilterLabel: '全部仓库',

        // 统计
        stats: {
            totalQuantity: 0,
            totalAmount: '0',
            lowStockCount: 0,
            outOfStockCount: 0,
            totalProductCount: 0
        },

        // 搜索
        keyword: '',

        // 库存列表
        inventoryList: [],
        loading: false,
        // 权限
        hasPermission: false,
        permissionLoading: true,
    },

    onLoad: function() {
        this.checkPermission();
    },

    checkPermission: function() {
        const self = this;
        api_1.getCurrentUserPermissions().then(function(permissions) {
            console.log('用户权限列表:', permissions);
            const hasPermission = permissions && permissions.includes('INVENTORY_VIEW');
            self.setData({
                hasPermission: hasPermission,
                permissionLoading: false,
            });
            if (hasPermission) {
                self.loadWarehouses();
                self.loadInventory();
            } else {
                wx.showToast({ title: '您没有库存查看权限', icon: 'none' });
            }
        }).catch(function(err) {
            console.error('获取权限失败', err);
            self.setData({
                hasPermission: false,
                permissionLoading: false,
            });
            wx.showToast({ title: '获取权限失败', icon: 'none' });
        });
    },

    onShow: function() {
        if (this.data.hasPermission) {
            this.loadWarehouses();
            this.loadInventory();
        }
    },

    // 根据角色加载仓库列表
    loadWarehouses: function() {
        const self = this;
        (0, api_1.getAllWarehouses)().then(res => {
            const { userRole, userWarehouseId } = self.data;
            const warehouses = res || [];
            if (userRole === 'warehouse_keeper') {
                // 库管员只能看到自己的仓库
                const myWarehouse = warehouses.find(w => w.id === userWarehouseId);
                self.setData({
                    warehouses: myWarehouse ? [myWarehouse] : [],
                    allWarehouses: warehouses,
                    selectedWarehouse: myWarehouse ? myWarehouse.id : null
                });
            } else {
                // 管理员可以看到所有仓库
                self.setData({
                    warehouses: warehouses,
                    allWarehouses: warehouses,
                    selectedWarehouse: null
                });
            }
        }).catch(err => {
            console.error('加载仓库失败', err);
        });
    },

    // 加载库存数据
    loadInventory: function() {
        const self = this;
        self.setData({ loading: true });
        const { selectedWarehouse, keyword, filterStatus } = self.data;

        const params = {
            page: 1,
            pageSize: 1000
        };
        if (selectedWarehouse) {
            params.warehouseId = selectedWarehouse;
        }

        (0, api_1.getInventoryList)(params).then(res => {
            let records = res.records || [];

            // 按关键词筛选
            if (keyword) {
                records = records.filter(item =>
                    item.productName.includes(keyword) ||
                    item.skuCode.includes(keyword)
                );
            }

            // 按状态筛选
            if (filterStatus !== 'all') {
                records = records.filter(item => item.status === filterStatus);
            }

            // 计算库存金额和状态
            records = records.map(item => {
                item.stockAmount = (item.quantity * item.avgCost).toFixed(2);

                // 计算状态（根据实际库存和可用库存判断）
                if (item.quantity === 0) {
                    item.status = 'out_of_stock';
                    item.statusText = '缺货';
                } else if (item.availableQuantity <= 10) {
                    item.status = 'warning';
                    item.statusText = '预警';
                } else {
                    item.status = 'normal';
                    item.statusText = '正常';
                }

                return item;
            });

            // 计算统计
            const totalQuantity = records.reduce((sum, item) => sum + item.quantity, 0);
            const totalAmount = records.reduce((sum, item) => sum + parseFloat(item.stockAmount), 0);
            const lowStockCount = records.filter(item => item.status === 'warning').length;
            const outOfStockCount = records.filter(item => item.status === 'out_of_stock').length;

            self.setData({
                inventoryList: records,
                loading: false,
                stats: {
                    totalQuantity: totalQuantity.toLocaleString(),
                    totalAmount: totalAmount.toLocaleString('0.00'),
                    lowStockCount: lowStockCount,
                    outOfStockCount: outOfStockCount,
                    totalProductCount: records.length
                }
            });
        }).catch(err => {
            console.error('加载库存失败', err);
            self.setData({ loading: false });
        });
    },

    // 仓库选择
    onWarehouseChange: function(e) {
        const id = e.currentTarget.dataset.id;
        if (id === this.data.selectedWarehouse) return;
        this.setData({ selectedWarehouse: id });
        this.loadInventory();
    },

    // 关键词搜索
    onSearch: function(e) {
        this.setData({ keyword: e.detail.value });
        this.loadInventory();
    },

    // 状态筛选
    onStatusTap: function() {
        const self = this;
        wx.showActionSheet({
            itemList: ['全部状态', '正常', '预警', '缺货'],
            success: function(res) {
                const statuses = ['all', 'normal', 'warning', 'out_of_stock'];
                const labels = ['全部状态', '正常', '预警', '缺货'];
                self.setData({ 
                    filterStatus: statuses[res.tapIndex],
                    statusLabel: labels[res.tapIndex]
                });
                self.loadInventory();
            }
        });
    },

    // 仓库筛选
    onWarehouseFilterTap: function() {
        const self = this;
        const { allWarehouses, userRole, userWarehouseId } = this.data;
        let items = ['全部仓库'];
        let ids = ['all'];
        
        if (userRole === 'admin') {
            allWarehouses.forEach(w => {
                items.push(w.warehouseName);
                ids.push(w.id);
            });
        } else if (userRole === 'warehouse_keeper' && userWarehouseId) {
            const myWarehouse = allWarehouses.find(w => w.id === userWarehouseId);
            if (myWarehouse) {
                items.push(myWarehouse.warehouseName);
                ids.push(myWarehouse.id);
            }
        }

        wx.showActionSheet({
            itemList: items,
            success: function(res) {
                self.setData({ 
                    warehouseFilter: ids[res.tapIndex],
                    warehouseFilterLabel: items[res.tapIndex]
                });
                // 如果选择了具体仓库，更新selectedWarehouse
                if (ids[res.tapIndex] !== 'all') {
                    self.setData({ selectedWarehouse: ids[res.tapIndex] });
                } else {
                    self.setData({ selectedWarehouse: null });
                }
                self.loadInventory();
            }
        });
    },

    // 点击统计卡片
    onStatsTap: function(e) {
        const type = e.currentTarget.dataset.type;
        if (type === 'warning') {
            this.setData({ filterStatus: 'warning', statusLabel: '预警' });
            this.loadInventory();
        }
    },

    // 点击商品查看详情
    onItemTap: function(e) {
        const { id } = e.currentTarget.dataset;
        wx.navigateTo({ url: '/pages/product/detail?id=' + id });
    },

    // 下拉刷新
    onPullDownRefresh: function() {
        this.loadInventory();
        setTimeout(() => { wx.stopPullDownRefresh(); }, 500);
    },
});