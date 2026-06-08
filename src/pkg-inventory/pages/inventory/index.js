/**
 * 库存查询页面 - 优化版
 * 现代仪表盘风格 + 防抖 + 分页 + 服务端筛选
 */

const api = require('../../../services/api');

// 防抖工具函数
function debounce(fn, delay) {
  var timer = null;
  return function () {
    var context = this;
    var args = arguments;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () {
      fn.apply(context, args);
    }, delay);
  };
}

Page({
  data: {
    // 用户权限
    userRole: 'admin',
    userWarehouseId: null,

    // 仓库（单选，匹配后端接口）
    warehouses: [],
    selectedWarehouseId: null,
    selectedWarehouseName: '全部仓库',
    showWarehousePicker: false,

    // 筛选条件
    keyword: '',
    lowStockOnly: false,           // 仅看低库存（可用量 < 10），对应后端 lowStock=1
    filterBrand: '',
    filterSpec: '',
    filterModel: '',
    filterBatch: '',

    // 高级筛选面板
    showAdvancedFilter: false,
    hasActiveAdvancedFilter: false, // 是否有高级筛选条件生效

    // 分页
    page: 1,
    pageSize: 20,
    total: 0,
    hasMore: false,

    // 原始数据与展示数据（原始数据用于客户端二次筛选）
    rawList: [],
    inventoryList: [],
    loading: false,
    loadingMore: false,

    // 权限
    hasPermission: false,
    permissionLoading: true,
  },

  onLoad() {
    this.checkPermission();
    // 创建防抖函数
    this._debouncedSearch = debounce(this._doSearch, 500);
    this._debouncedClientFilter = debounce(this._doClientFilter, 200);
  },

  checkPermission() {
    var self = this;
    var app = getApp();

    if (app.globalData.isTenantAdmin) {
      this.setData({ hasPermission: true, permissionLoading: false });
      this.loadWarehouses();
      this.fetchInventory();
      return;
    }

    var permissions = app.globalData.permissions || [];
    var hasPermission = permissions.indexOf('INVENTORY_VIEW') !== -1;

    self.setData({ hasPermission: hasPermission, permissionLoading: false });
    if (hasPermission) {
      self.loadWarehouses();
      self.fetchInventory();
    } else {
      wx.showToast({ title: '您没有库存查看权限', icon: 'none' });
      setTimeout(function () { wx.navigateBack(); }, 1500);
    }
  },

  onShow() {
    if (this.data.hasPermission) {
      this.loadWarehouses();
      this.fetchInventory();
    }
  },

  // ==================== 数据加载 ====================

  loadWarehouses() {
    var self = this;
    api.getAllWarehouses().then(function (res) {
      self.setData({ warehouses: res || [] });
    }).catch(function (err) {
      console.error('加载仓库失败', err);
    });
  },

  /**
   * 从后端获取库存数据（仅使用后端支持的参数）
   * 品牌/规格/型号/批次号在客户端二次过滤
   */
  fetchInventory(page) {
    var self = this;
    var p = page || 1;
    var isFirstPage = p === 1;

    if (isFirstPage) {
      self.setData({ loading: true });
    } else {
      self.setData({ loadingMore: true });
    }

    var params = {
      page: p,
      pageSize: self.data.pageSize
    };

    // 仓库（单选）
    if (self.data.selectedWarehouseId) {
      params.warehouseId = self.data.selectedWarehouseId;
    }

    // 低库存筛选（后端支持）
    if (self.data.lowStockOnly) {
      params.lowStock = '1';
    }

    // 关键词搜索 → 后端目前不支持直接的关键词搜索，
    // 前端尝试用 skuId 参数做精确匹配，模糊搜索在客户端完成
    // 这里传到后端，后端如果不支持会被忽略
    if (self.data.keyword) {
      params.keyword = self.data.keyword;
    }

    api.getInventoryList(params).then(function (res) {
      var records = res.records || (Array.isArray(res) ? res : []);
      var total = res.total || records.length;

      // 关键词模糊筛选（客户端，后端可能不支持 keyword 参数）
      if (self.data.keyword) {
        var kw = self.data.keyword.toLowerCase();
        records = records.filter(function (item) {
          return (item.productName || '').toLowerCase().indexOf(kw) !== -1
            || (item.skuCode || '').toLowerCase().indexOf(kw) !== -1;
        });
      }

      // 计算库存状态与金额
      records = records.map(function (item) {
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

      // 合并或替换列表
      var rawList = isFirstPage ? records : self.data.rawList.concat(records);
      var hasMore = rawList.length < (res.total || 0);

      self.setData({
        rawList: rawList,
        page: p,
        total: res.total || rawList.length,
        hasMore: hasMore,
        loading: false,
        loadingMore: false,
      });

      // 应用客户端二次筛选（品牌/规格/型号/批次）
      self.applyClientFilters();
    }).catch(function (err) {
      console.error('加载库存失败', err);
      self.setData({ loading: false, loadingMore: false });
    });
  },

  /**
   * 客户端二次筛选：品牌/规格/型号/批次号
   */
  applyClientFilters() {
    var self = this;
    var records = self.data.rawList.slice();
    var brand = self.data.filterBrand;
    var spec = self.data.filterSpec;
    var model = self.data.filterModel;
    var batch = self.data.filterBatch;

    if (brand) {
      var kw = brand.toLowerCase();
      records = records.filter(function (item) {
        return (item.brand || '').toLowerCase().indexOf(kw) !== -1;
      });
    }
    if (spec) {
      var kw2 = spec.toLowerCase();
      records = records.filter(function (item) {
        return (item.spec || '').toLowerCase().indexOf(kw2) !== -1;
      });
    }
    if (model) {
      var kw3 = model.toLowerCase();
      records = records.filter(function (item) {
        return (item.model || '').toLowerCase().indexOf(kw3) !== -1;
      });
    }
    if (batch) {
      var kw4 = batch.toLowerCase();
      records = records.filter(function (item) {
        return (item.batchNo || '').toLowerCase().indexOf(kw4) !== -1;
      });
    }

    // 统计
    var totalQuantity = records.reduce(function (sum, item) { return sum + (item.quantity || 0); }, 0);
    var totalAmount = records.reduce(function (sum, item) { return sum + parseFloat(item.stockAmount || 0); }, 0);
    var lowStockCount = records.filter(function (item) { return item.status === 'warning'; }).length;
    var outOfStockCount = records.filter(function (item) { return item.status === 'out_of_stock'; }).length;

    self.setData({
      inventoryList: records,
      stats: {
        totalQuantity: totalQuantity.toLocaleString(),
        totalAmount: totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        lowStockCount: lowStockCount,
        outOfStockCount: outOfStockCount,
        totalProductCount: records.length
      }
    });
  },

  // ==================== 搜索 ====================

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value });
    // 防抖后执行搜索（重新拉取后端数据）
    this._debouncedSearch();
  },

  _doSearch() {
    this.setData({ page: 1, rawList: [] });
    this.fetchInventory(1);
  },

  onClearSearch() {
    this.setData({ keyword: '' });
    this.setData({ page: 1, rawList: [] });
    this.fetchInventory(1);
  },

  // ==================== 仓库选择（单选） ====================

  toggleWarehousePicker() {
    this.setData({ showWarehousePicker: true });
  },

  closeWarehousePicker() {
    this.setData({ showWarehousePicker: false });
  },

  onWarehouseSelect(e) {
    var id = e.currentTarget.dataset.id;
    var name = e.currentTarget.dataset.name;
    if (id) {
      this.setData({
        selectedWarehouseId: id,
        selectedWarehouseName: name
      });
    } else {
      // 全部仓库
      this.setData({
        selectedWarehouseId: null,
        selectedWarehouseName: '全部仓库'
      });
    }
    this.setData({ showWarehousePicker: false });
    // 切换仓库后重新拉取
    this.setData({ page: 1, rawList: [] });
    this.fetchInventory(1);
  },

  // ==================== 低库存开关 ====================

  toggleLowStock() {
    this.setData({ lowStockOnly: !this.data.lowStockOnly });
    this.setData({ page: 1, rawList: [] });
    this.fetchInventory(1);
  },

  // ==================== 高级筛选（品牌/规格/型号/批次号） ====================

  toggleAdvancedFilter() {
    this.setData({ showAdvancedFilter: !this.data.showAdvancedFilter });
  },

  onBrandInput(e) {
    this.setData({ filterBrand: e.detail.value });
    this._updateAdvancedFilterActive();
    this._debouncedClientFilter();
  },

  onSpecInput(e) {
    this.setData({ filterSpec: e.detail.value });
    this._updateAdvancedFilterActive();
    this._debouncedClientFilter();
  },

  onModelInput(e) {
    this.setData({ filterModel: e.detail.value });
    this._updateAdvancedFilterActive();
    this._debouncedClientFilter();
  },

  onBatchInput(e) {
    this.setData({ filterBatch: e.detail.value });
    this._updateAdvancedFilterActive();
    this._debouncedClientFilter();
  },

  _doClientFilter() {
    this.applyClientFilters();
  },

  _updateAdvancedFilterActive() {
    var has = !!(this.data.filterBrand || this.data.filterSpec || this.data.filterModel || this.data.filterBatch);
    this.setData({ hasActiveAdvancedFilter: has });
  },

  // ==================== 重置筛选 ====================

  resetFilters() {
    this.setData({
      keyword: '',
      lowStockOnly: false,
      filterBrand: '',
      filterSpec: '',
      filterModel: '',
      filterBatch: '',
      selectedWarehouseId: null,
      selectedWarehouseName: '全部仓库',
      showAdvancedFilter: false,
      hasActiveAdvancedFilter: false,
      page: 1,
      rawList: []
    });
    this.fetchInventory(1);
  },

  // ==================== 分页 ====================

  loadMore() {
    if (!this.data.hasMore || this.data.loadingMore) return;
    this.fetchInventory(this.data.page + 1);
  },

  // ==================== 下拉刷新 ====================

  onPullDownRefresh() {
    this.setData({ page: 1, rawList: [] });
    this.fetchInventory(1);
    setTimeout(function () { wx.stopPullDownRefresh(); }, 500);
  },

  // ==================== 其他 ====================

  onScan() {
    wx.scanCode({
      success: function () {
        wx.showToast({ title: '扫码功能开发中', icon: 'none' });
      }
    });
  },

  onItemTap(e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: '/pkg-system/pages/product/detail?id=' + id });
  },
});
