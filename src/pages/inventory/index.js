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

    // 品牌/规格/型号/批次号选项（后端返回或前端构建）
    showBrandPicker: false,
    brandColumns: [],
    showSpecPicker: false,
    specColumns: [],
    showModelPicker: false,
    modelColumns: [],
    showBatchPicker: false,
    batchColumns: [],

    // 状态标签
    statusLabels: {
      'all': '全部状态',
      'normal': '正常',
      'warning': '预警',
      'out_of_stock': '缺货'
    },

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

      // 品牌筛选
      if (filterBrand) {
        records = records.filter(item => (item.brand || '') === filterBrand);
      }

      // 规格筛选
      if (filterSpec) {
        records = records.filter(item => (item.spec || '') === filterSpec);
      }

      // 型号筛选
      if (filterModel) {
        records = records.filter(item => (item.model || '') === filterModel);
      }

      // 批次号筛选
      if (filterBatch) {
        records = records.filter(item => (item.batchNo || '') === filterBatch);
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

      // 更新筛选项可选值（从数据中提取唯一值）
      self._updateFilterOptions(records);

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

  // 从数据中提取筛选项唯一值
  _updateFilterOptions(records) {
    const brands = [...new Set(records.map(item => item.brand).filter(Boolean))];
    const specs = [...new Set(records.map(item => item.spec).filter(Boolean))];
    const models = [...new Set(records.map(item => item.model).filter(Boolean))];
    const batchs = [...new Set(records.map(item => item.batchNo).filter(Boolean))];

    this.setData({
      brandColumns: [{ values: brands }],
      specColumns: [{ values: specs }],
      modelColumns: [{ values: models }],
      batchColumns: [{ values: batchs }]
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

  toggleBrandPicker() {
    this.setData({ showBrandPicker: true });
  },

  closeBrandPicker() {
    this.setData({ showBrandPicker: false });
  },

  onBrandChange(e) {
    this.setData({
      filterBrand: e.detail.values[0] || '',
      showBrandPicker: false
    });
    this.loadInventory();
  },

  toggleSpecPicker() {
    this.setData({ showSpecPicker: true });
  },

  closeSpecPicker() {
    this.setData({ showSpecPicker: false });
  },

  onSpecChange(e) {
    this.setData({
      filterSpec: e.detail.values[0] || '',
      showSpecPicker: false
    });
    this.loadInventory();
  },

  toggleModelPicker() {
    this.setData({ showModelPicker: true });
  },

  closeModelPicker() {
    this.setData({ showModelPicker: false });
  },

  onModelChange(e) {
    this.setData({
      filterModel: e.detail.values[0] || '',
      showModelPicker: false
    });
    this.loadInventory();
  },

  toggleBatchPicker() {
    this.setData({ showBatchPicker: true });
  },

  closeBatchPicker() {
    this.setData({ showBatchPicker: false });
  },

  onBatchChange(e) {
    this.setData({
      filterBatch: e.detail.values[0] || '',
      showBatchPicker: false
    });
    this.loadInventory();
  },

  // ========== 搜索 ==========

  // 搜索
  onSearch(e) {
    this.setData({ keyword: e.detail.value });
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