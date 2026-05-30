/**
 * 库存查询页面 - 优化版
 * 现代仪表盘风格
 */

const api = require('../../services/api');

Page({
  data: {
    // 当前用户角色：admin-管理员/老板, warehouse_keeper-库管员
    userRole: 'admin',
    userWarehouseId: null,

    // 仓库列表
    warehouses: [],
    allWarehouses: [],
    selectedWarehouse: null,

    // 筛选
    filterStatus: 'all',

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
    hasPermission: false,
    permissionLoading: true,
  },

  onLoad() {
    this.checkPermission();
  },

  checkPermission() {
    const self = this;
    const app = getApp();

    if (app.globalData.isTenantAdmin) {
      this.setData({ hasPermission: true, permissionLoading: false });
      this.loadWarehouses();
      this.loadInventory();
      return;
    }

    api.getCurrentUserPermissions().then(res => {
      const hasPermission = res && res.permissions && res.permissions.includes('INVENTORY_VIEW');
      self.setData({ hasPermission, permissionLoading: false });
      if (hasPermission) {
        self.loadWarehouses();
        self.loadInventory();
      } else {
        wx.showToast({ title: '您没有库存查看权限', icon: 'none' });
        setTimeout(() => wx.navigateBack(), 1500);
      }
    }).catch(() => {
      self.setData({ hasPermission: false, permissionLoading: false });
      wx.showToast({ title: '获取权限失败', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    });
  },

  onShow() {
    if (this.data.hasPermission) {
      this.loadWarehouses();
      this.loadInventory();
    }
  },

  // 加载仓库列表
  loadWarehouses() {
    const self = this;
    api.getAllWarehouses().then(res => {
      self.setData({
        warehouses: res || [],
        allWarehouses: res || []
      });
    }).catch(err => {
      console.error('加载仓库失败', err);
    });
  },

  // 加载库存数据
  loadInventory() {
    const self = this;
    self.setData({ loading: true });

    const { selectedWarehouse, keyword, filterStatus } = self.data;
    const params = { page: 1, pageSize: 1000 };

    if (selectedWarehouse) {
      params.warehouseId = selectedWarehouse;
    }

    api.getInventoryList(params).then(res => {
      let records = res.records || [];

      // 关键词筛选
      if (keyword) {
        const kw = keyword.toLowerCase();
        records = records.filter(item =>
          (item.productName || '').toLowerCase().includes(kw) ||
          (item.skuCode || '').toLowerCase().includes(kw)
        );
      }

      // 状态筛选
      if (filterStatus !== 'all') {
        records = records.filter(item => item.status === filterStatus);
      }

      // 计算库存状态
      records = records.map(item => {
        item.stockAmount = ((item.quantity || 0) * (item.avgCost || 0)).toFixed(2);

        if (item.quantity === 0) {
          item.status = 'out_of_stock';
          item.statusText = '缺货';
        } else if ((item.availableQuantity || 0) <= 10) {
          item.status = 'warning';
          item.statusText = '预警';
        } else {
          item.status = 'normal';
          item.statusText = '正常';
        }

        return item;
      });

      // 统计
      const totalQuantity = records.reduce((sum, item) => sum + (item.quantity || 0), 0);
      const totalAmount = records.reduce((sum, item) => sum + parseFloat(item.stockAmount || 0), 0);
      const lowStockCount = records.filter(item => item.status === 'warning').length;
      const outOfStockCount = records.filter(item => item.status === 'out_of_stock').length;

      self.setData({
        inventoryList: records,
        loading: false,
        stats: {
          totalQuantity: totalQuantity.toLocaleString(),
          totalAmount: totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          lowStockCount,
          outOfStockCount,
          totalProductCount: records.length
        }
      });
    }).catch(err => {
      console.error('加载库存失败', err);
      self.setData({ loading: false });
    });
  },

  // 仓库选择
  onWarehouseChange(e) {
    const id = e.currentTarget.dataset.id;
    if (id === this.data.selectedWarehouse) return;
    this.setData({ selectedWarehouse: id });
    this.loadInventory();
  },

  // 搜索
  onSearch(e) {
    this.setData({ keyword: e.detail.value });
    this.loadInventory();
  },

  // 状态筛选
  onStatusTap(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ filterStatus: status });
    this.loadInventory();
  },

  // 统计卡片点击
  onStatsTap(e) {
    const type = e.currentTarget.dataset.type;
    if (type === 'warning') {
      this.setData({ filterStatus: 'warning' });
      this.loadInventory();
    }
  },

  // 扫码
  onScan() {
    wx.scanCode({
      success: () => {
        wx.showToast({ title: '扫码功能开发中', icon: 'none' });
      }
    });
  },

  // 点击商品
  onItemTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: '/pages/product/detail?id=' + id });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadInventory();
    setTimeout(() => wx.stopPullDownRefresh(), 500);
  },
});