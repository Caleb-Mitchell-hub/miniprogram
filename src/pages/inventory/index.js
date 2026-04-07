"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
Page({
    data: {
        // 当前用户角色：admin-管理员/老板, warehouse_keeper-库管员
        userRole: 'admin',
        userWarehouseId: null,  // 库管员专属仓库ID
        
        // 仓库列表（根据角色显示）
        warehouses: [],
        allWarehouses: [
            { id: 1, name: '深圳仓库', keeperName: '张三' },
            { id: 2, name: '广州仓库', keeperName: '李四' },
            { id: 3, name: '东莞仓库', keeperName: '王五' },
        ],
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
    },

    onLoad: function() {
        this.loadWarehouses();
        this.loadInventory();
    },

    onShow: function() {
        this.loadWarehouses();
        this.loadInventory();
    },

    // 根据角色加载仓库列表
    loadWarehouses: function() {
        const { userRole, allWarehouses, userWarehouseId } = this.data;
        if (userRole === 'warehouse_keeper') {
            // 库管员只能看到自己的仓库
            const myWarehouse = allWarehouses.find(w => w.id === userWarehouseId);
            this.setData({
                warehouses: myWarehouse ? [myWarehouse] : [],
                selectedWarehouse: myWarehouse ? myWarehouse.id : null
            });
        } else {
            // 管理员可以看到所有仓库
            this.setData({
                warehouses: allWarehouses,
                selectedWarehouse: null
            });
        }
    },

    // 加载库存数据
    loadInventory: function() {
        const { selectedWarehouse, keyword, userRole, userWarehouseId, filterStatus } = this.data;
        
        // 模拟库存数据 - 包含所有新字段
        let mockData = [
            { 
                id: 1, 
                skuCode: 'SKU001', 
                productName: 'iPhone 15 Pro 屏幕总成', 
                spec: '6.1英寸/OLED', 
                unit: '个',
                warehouseId: 1, 
                warehouseName: '深圳仓库', 
                quantity: 100, 
                availableQuantity: 95,
                lockedQuantity: 5,
                inTransitQuantity: 20,
                costPrice: 450.00,
                upperLimit: 200,
                lowStockThreshold: 20,
                lastInboundTime: '2026-04-01 10:30',
                lastOutboundTime: '2026-04-01 14:20',
                expiryDate: null
            },
            { 
                id: 2, 
                skuCode: 'SKU002', 
                productName: 'iPhone 15 电池', 
                spec: '容量4500mAh', 
                unit: '块',
                warehouseId: 1, 
                warehouseName: '深圳仓库', 
                quantity: 200, 
                availableQuantity: 180,
                lockedQuantity: 20,
                inTransitQuantity: 50,
                costPrice: 89.00,
                upperLimit: 300,
                lowStockThreshold: 30,
                lastInboundTime: '2026-03-28 09:15',
                lastOutboundTime: '2026-04-01 16:30',
                expiryDate: null
            },
            { 
                id: 3, 
                skuCode: 'SKU003', 
                productName: '三星 OLED 屏幕', 
                spec: '6.7英寸曲面屏', 
                unit: '个',
                warehouseId: 2, 
                warehouseName: '广州仓库', 
                quantity: 50, 
                availableQuantity: 50,
                lockedQuantity: 0,
                inTransitQuantity: 0,
                costPrice: 380.00,
                upperLimit: 100,
                lowStockThreshold: 15,
                lastInboundTime: '2026-03-25 11:00',
                lastOutboundTime: '2026-03-30 15:45',
                expiryDate: null
            },
            { 
                id: 4, 
                skuCode: 'SKU004', 
                productName: '华为 Mate 60 电池', 
                spec: '容量5000mAh', 
                unit: '块',
                warehouseId: 2, 
                warehouseName: '广州仓库', 
                quantity: 8, 
                availableQuantity: 8,
                lockedQuantity: 0,
                inTransitQuantity: 30,
                costPrice: 120.00,
                upperLimit: 100,
                lowStockThreshold: 20,
                lastInboundTime: '2026-03-20 14:00',
                lastOutboundTime: '2026-04-01 10:00',
                expiryDate: null
            },
            { 
                id: 5, 
                skuCode: 'SKU005', 
                productName: '小米 14 屏幕总成', 
                spec: '6.36英寸直面屏', 
                unit: '个',
                warehouseId: 3, 
                warehouseName: '东莞仓库', 
                quantity: 75, 
                availableQuantity: 70,
                lockedQuantity: 5,
                inTransitQuantity: 10,
                costPrice: 280.00,
                upperLimit: 150,
                lowStockThreshold: 25,
                lastInboundTime: '2026-03-30 16:00',
                lastOutboundTime: '2026-04-01 11:30',
                expiryDate: null
            },
            { 
                id: 6, 
                skuCode: 'SKU006', 
                productName: 'OPPO Find X7 电池', 
                spec: '容量5000mAh', 
                unit: '块',
                warehouseId: 3, 
                warehouseName: '东莞仓库', 
                quantity: 0, 
                availableQuantity: 0,
                lockedQuantity: 0,
                inTransitQuantity: 25,
                costPrice: 95.00,
                upperLimit: 80,
                lowStockThreshold: 15,
                lastInboundTime: '2026-03-15 10:00',
                lastOutboundTime: '2026-03-28 09:30',
                expiryDate: null
            },
            { 
                id: 7, 
                skuCode: 'SKU007', 
                productName: 'vivo X100 屏幕总成', 
                spec: '6.78英寸曲面屏', 
                unit: '个',
                warehouseId: 1, 
                warehouseName: '深圳仓库', 
                quantity: 12, 
                availableQuantity: 12,
                lockedQuantity: 0,
                inTransitQuantity: 0,
                costPrice: 320.00,
                upperLimit: 80,
                lowStockThreshold: 18,
                lastInboundTime: '2026-03-10 15:00',
                lastOutboundTime: '2026-04-01 08:00',
                expiryDate: null
            },
            { 
                id: 8, 
                skuCode: 'SKU008', 
                productName: '一加 12 电池', 
                spec: '容量5400mAh', 
                unit: '块',
                warehouseId: 2, 
                warehouseName: '广州仓库', 
                quantity: 45, 
                availableQuantity: 40,
                lockedQuantity: 5,
                inTransitQuantity: 15,
                costPrice: 110.00,
                upperLimit: 100,
                lowStockThreshold: 20,
                lastInboundTime: '2026-03-29 13:00',
                lastOutboundTime: '2026-04-01 17:00',
                expiryDate: null
            },
        ];

        // 计算库存金额和状态
        mockData = mockData.map(item => {
            item.stockAmount = (item.quantity * item.costPrice).toFixed(2);
            
            // 计算状态
            if (item.quantity === 0) {
                item.status = 'out_of_stock';
                item.statusText = '缺货';
            } else if (item.quantity <= item.lowStockThreshold) {
                item.status = 'warning';
                item.statusText = '预警';
            } else {
                item.status = 'normal';
                item.statusText = '正常';
            }
            
            // 保质期警告
            if (item.expiryDate) {
                const expiry = new Date(item.expiryDate);
                const now = new Date();
                const days = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
                item.expiryWarning = days <= 30;
            }
            
            return item;
        });

        // 库管员只能看到自己仓库的数据
        if (userRole === 'warehouse_keeper' && userWarehouseId) {
            mockData = mockData.filter(item => item.warehouseId === userWarehouseId);
        }

        // 按仓库筛选
        if (selectedWarehouse) {
            mockData = mockData.filter(item => item.warehouseId === selectedWarehouse);
        }

        // 按关键词筛选
        if (keyword) {
            mockData = mockData.filter(item => 
                item.productName.includes(keyword) || 
                item.skuCode.includes(keyword) ||
                (item.spec && item.spec.includes(keyword))
            );
        }

        // 按状态筛选
        if (filterStatus !== 'all') {
            mockData = mockData.filter(item => item.status === filterStatus);
        }

        // 计算统计
        const totalQuantity = mockData.reduce((sum, item) => sum + item.quantity, 0);
        const totalAmount = mockData.reduce((sum, item) => sum + parseFloat(item.stockAmount), 0);
        const lowStockCount = mockData.filter(item => item.status === 'warning').length;
        const outOfStockCount = mockData.filter(item => item.status === 'out_of_stock').length;

        this.setData({
            inventoryList: mockData,
            stats: {
                totalQuantity: totalQuantity.toLocaleString(),
                totalAmount: totalAmount.toLocaleString('0.00'),
                lowStockCount: lowStockCount,
                outOfStockCount: outOfStockCount,
                totalProductCount: mockData.length
            }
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
                items.push(w.name);
                ids.push(w.id);
            });
        } else if (userRole === 'warehouse_keeper' && userWarehouseId) {
            const myWarehouse = allWarehouses.find(w => w.id === userWarehouseId);
            if (myWarehouse) {
                items.push(myWarehouse.name);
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