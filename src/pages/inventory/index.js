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

    // 多选相关
    showWarehousePicker: false,
    selectedWarehouseIds: [],
    selectedWarehouses: [],

    // 筛选
    filterStatus: 'all',
    filterBrand: '',
    filterSpec: '',
    filterModel: '',
    filterBatch: '',

    // 状态选择器
    showStatusPicker: false,
    statusColumns: [
      { values: ['all', 'normal', 'warning', 'out_of_stock'], labels: ['全部', '正常', '预警', '缺货'] }
    ],

    // 状态标签
    statusLabels: {
      'all': '全部状态',
      'normal': '正常',
      'warning': '预警',
      'out_of_stock': '缺货'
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

    // 直接使用 app.ts 已加载的权限缓存
    const permissions = app.globalData.permissions || [];
    const hasPermission = permissions.includes('INVENTORY_VIEW');

    self.setData({ hasPermission, permissionLoading: false });
    if (hasPermission) {
      self.loadWarehouses();
      self.loadInventory();
    } else {
      wx.showToast({ title: '您没有库存查看权限', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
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
      console.log('仓库数据:', res);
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

    const { selectedWarehouseIds, keyword, filterStatus, filterBrand, filterSpec, filterModel, filterBatch } = self.data;
    const params = { page: 1, pageSize: 1000 };

    // 多选仓库
    if (selectedWarehouseIds.length > 0) {
      params.warehouseIds = selectedWarehouseIds.join(',');
    }

    api.getInventoryList(params).then(res => {
      console.log('API返回数据:', JSON.stringify(res));
      // 兼容后端返回结构：可能是 { records: [...] } 或直接是数组
      let records = res.records || (Array.isArray(res) ? res : []);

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

      // 品牌筛选（模糊匹配）
      if (filterBrand) {
        const kw = filterBrand.toLowerCase();
        records = records.filter(item => (item.brand || '').toLowerCase().includes(kw));
      }

      // 规格筛选（模糊匹配）
      if (filterSpec) {
        const kw = filterSpec.toLowerCase();
        records = records.filter(item => (item.spec || '').toLowerCase().includes(kw));
      }

      // 型号筛选（模糊匹配）
      if (filterModel) {
        const kw = filterModel.toLowerCase();
        records = records.filter(item => (item.model || '').toLowerCase().includes(kw));
      }

      // 批次号筛选（模糊匹配）
      if (filterBatch) {
        const kw = filterBatch.toLowerCase();
        records = records.filter(item => (item.batchNo || '').toLowerCase().includes(kw));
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

  // ========== 弹窗控制 ==========

  toggleWarehousePicker() {
    this.setData({ showWarehousePicker: true });
  },

  closeWarehousePicker() {
    this.setData({ showWarehousePicker: false });
  },

  confirmWarehousePicker() {
    const { selectedWarehouseIds, allWarehouses } = this.data;
    const selected = allWarehouses.filter(w => selectedWarehouseIds.includes(w.id));
    this.setData({
      showWarehousePicker: false,
      selectedWarehouses: selected
    });
    this.loadInventory();
  },

  toggleWarehouseItem(e) {
    const id = e.currentTarget.dataset.id;
    const { selectedWarehouseIds } = this.data;
    const index = selectedWarehouseIds.indexOf(id);
    if (index === -1) {
      selectedWarehouseIds.push(id);
    } else {
      selectedWarehouseIds.splice(index, 1);
    }
    this.setData({ selectedWarehouseIds });
  },

  toggleStatusPicker() {
    this.setData({ showStatusPicker: true });
  },

  closeStatusPicker() {
    this.setData({ showStatusPicker: false });
  },

  onStatusChange(e) {
    const status = e.detail.values[0];
    this.setData({
      filterStatus: status,
      showStatusPicker: false
    });
    this.loadInventory();
  },

  // ========== 输入框筛选 ==========

  onBrandInput(e) {
    this.setData({ filterBrand: e.detail.value });
    this.loadInventory();
  },

  onSpecInput(e) {
    this.setData({ filterSpec: e.detail.value });
    this.loadInventory();
  },

  onModelInput(e) {
    this.setData({ filterModel: e.detail.value });
    this.loadInventory();
  },

  onBatchInput(e) {
    this.setData({ filterBatch: e.detail.value });
    this.loadInventory();
  },

  // ========== 搜索 ==========

  onSearch(e) {
    this.setData({ keyword: e.detail.value });
    this.loadInventory();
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