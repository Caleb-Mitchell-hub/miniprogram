/**
 * 库存查询页面 - 优化版
 * 防抖+分页+服务端筛选
 */

import { getAllWarehouses, getInventoryList } from '../../../services/api';

// 防抖工具函数
function debounce(fn: Function, delay: number) {
  let timer: any = null;
  return function (this: any) {
    const context = this;
    const args = arguments;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(context, args);
    }, delay);
  };
}

interface InventoryItem {
  id: number;
  warehouseId: number;
  warehouseName: string;
  skuId: number;
  skuCode: string;
  productName: string;
  quantity: number;
  availableQuantity: number;
  lockedQuantity: number;
  avgCost: number;
  spec?: string;
  unit?: string;
  categoryName?: string;
  brand?: string;
  model?: string;
  batchNo?: string;
  costPrice?: number;
  inTransitQuantity?: number;
  stockAmount?: string;
  status?: string;
  statusText?: string;
}

Page({
  data: {
    userRole: 'admin' as string,
    userWarehouseId: null as any,

    // 仓库（单选）
    warehouses: [] as any[],
    selectedWarehouseId: null as any,
    selectedWarehouseName: '全部仓库' as string,
    showWarehousePicker: false,

    // 筛选条件
    keyword: '',
    lowStockOnly: false,
    filterBrand: '',
    filterSpec: '',
    filterModel: '',
    filterBatch: '',

    // 高级筛选面板
    showAdvancedFilter: false,
    hasActiveAdvancedFilter: false,

    // 分页
    page: 1,
    pageSize: 20,
    total: 0,
    hasMore: false,

    // 数据
    rawList: [] as InventoryItem[],
    inventoryList: [] as InventoryItem[],
    loading: false,
    loadingMore: false,

    // 权限
    hasPermission: false,
    permissionLoading: true,

    // 统计
    stats: {
      totalQuantity: '0',
      totalAmount: '0.00',
      lowStockCount: 0,
      outOfStockCount: 0,
      totalProductCount: 0,
    } as any,
  },

  _debouncedSearch: null as any,
  _debouncedClientFilter: null as any,

  onLoad() {
    this.checkPermission();
    this._debouncedSearch = debounce(this._doSearch, 500);
    this._debouncedClientFilter = debounce(this._doClientFilter, 200);
  },

  checkPermission() {
    const app = getApp<IAppOption>();
    if (app.globalData.isTenantAdmin) {
      this.setData({ hasPermission: true, permissionLoading: false });
      this.loadWarehouses();
      this.fetchInventory();
      return;
    }
    const permissions: string[] = app.globalData.permissions || [];
    const hasPermission = permissions.indexOf('INVENTORY_VIEW') !== -1;
    this.setData({ hasPermission, permissionLoading: false });
    if (hasPermission) {
      this.loadWarehouses();
      this.fetchInventory();
    } else {
      wx.showToast({ title: '您没有库存查看权限', icon: 'none' });
      setTimeout(() => wx.navigateBack(), 1500);
    }
  },

  onShow() {
    if (this.data.hasPermission) {
      this.loadWarehouses();
      this.fetchInventory();
    }
  },

  loadWarehouses() {
    getAllWarehouses().then((res: any) => {
      this.setData({ warehouses: res || [] });
    }).catch((err: any) => {
      console.error('加载仓库失败', err);
    });
  },

  fetchInventory(page?: number) {
    const p = page || 1;
    const isFirstPage = p === 1;

    this.setData(isFirstPage ? { loading: true } : { loadingMore: true });

    const params: any = { page: p, pageSize: this.data.pageSize };
    if (this.data.selectedWarehouseId) params.warehouseId = this.data.selectedWarehouseId;
    if (this.data.lowStockOnly) params.lowStock = '1';
    if (this.data.keyword) params.keyword = this.data.keyword;

    getInventoryList(params).then((res: any) => {
      let records: InventoryItem[] = res.records || (Array.isArray(res) ? res : []);

      // 关键词模糊筛选（客户端）
      if (this.data.keyword) {
        const kw = this.data.keyword.toLowerCase();
        records = records.filter((item: InventoryItem) =>
          (item.productName || '').toLowerCase().indexOf(kw) !== -1 ||
          (item.skuCode || '').toLowerCase().indexOf(kw) !== -1
        );
      }

      // 计算库存状态
      records = records.map((item: InventoryItem) => {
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

      const rawList = isFirstPage ? records : this.data.rawList.concat(records);
      const hasMore = rawList.length < (res.total || 0);

      this.setData({ rawList, page: p, total: res.total || rawList.length, hasMore, loading: false, loadingMore: false });
      this.applyClientFilters();
    }).catch((err: any) => {
      console.error('加载库存失败', err);
      this.setData({ loading: false, loadingMore: false });
    });
  },

  applyClientFilters() {
    let records = this.data.rawList.slice();
    const { filterBrand, filterSpec, filterModel, filterBatch } = this.data;

    if (filterBrand) {
      const kw = filterBrand.toLowerCase();
      records = records.filter(item => (item.brand || '').toLowerCase().indexOf(kw) !== -1);
    }
    if (filterSpec) {
      const kw = filterSpec.toLowerCase();
      records = records.filter(item => (item.spec || '').toLowerCase().indexOf(kw) !== -1);
    }
    if (filterModel) {
      const kw = filterModel.toLowerCase();
      records = records.filter(item => (item.model || '').toLowerCase().indexOf(kw) !== -1);
    }
    if (filterBatch) {
      const kw = filterBatch.toLowerCase();
      records = records.filter(item => (item.batchNo || '').toLowerCase().indexOf(kw) !== -1);
    }

    const totalQuantity = records.reduce((sum, item) => sum + (item.quantity || 0), 0);
    const totalAmount = records.reduce((sum, item) => sum + parseFloat(item.stockAmount || '0'), 0);
    const lowStockCount = records.filter(item => item.status === 'warning').length;
    const outOfStockCount = records.filter(item => item.status === 'out_of_stock').length;

    this.setData({
      inventoryList: records,
      stats: {
        totalQuantity: totalQuantity.toLocaleString(),
        totalAmount: totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        lowStockCount,
        outOfStockCount,
        totalProductCount: records.length,
      },
    });
  },

  // 搜索
  onSearchInput(e: any) { this.setData({ keyword: e.detail.value }); this._debouncedSearch(); },
  _doSearch() { this.setData({ page: 1, rawList: [] }); this.fetchInventory(1); },
  onClearSearch() { this.setData({ keyword: '', page: 1, rawList: [] }); this.fetchInventory(1); },

  // 仓库
  toggleWarehousePicker() { this.setData({ showWarehousePicker: true }); },
  closeWarehousePicker() { this.setData({ showWarehousePicker: false }); },
  onWarehouseSelect(e: any) {
    const { id, name } = e.currentTarget.dataset;
    this.setData({
      selectedWarehouseId: id || null,
      selectedWarehouseName: name || '全部仓库',
      showWarehousePicker: false,
      page: 1, rawList: [],
    });
    this.fetchInventory(1);
  },

  // 低库存
  toggleLowStock() { this.setData({ lowStockOnly: !this.data.lowStockOnly, page: 1, rawList: [] }); this.fetchInventory(1); },

  // 高级筛选
  toggleAdvancedFilter() { this.setData({ showAdvancedFilter: !this.data.showAdvancedFilter }); },
  onBrandInput(e: any) { this.setData({ filterBrand: e.detail.value }); this._updateAdvanced(); this._debouncedClientFilter(); },
  onSpecInput(e: any) { this.setData({ filterSpec: e.detail.value }); this._updateAdvanced(); this._debouncedClientFilter(); },
  onModelInput(e: any) { this.setData({ filterModel: e.detail.value }); this._updateAdvanced(); this._debouncedClientFilter(); },
  onBatchInput(e: any) { this.setData({ filterBatch: e.detail.value }); this._updateAdvanced(); this._debouncedClientFilter(); },
  _doClientFilter() { this.applyClientFilters(); },
  _updateAdvanced() {
    const has = !!(this.data.filterBrand || this.data.filterSpec || this.data.filterModel || this.data.filterBatch);
    this.setData({ hasActiveAdvancedFilter: has });
  },

  // 重置
  resetFilters() {
    this.setData({
      keyword: '', lowStockOnly: false, filterBrand: '', filterSpec: '', filterModel: '', filterBatch: '',
      selectedWarehouseId: null, selectedWarehouseName: '全部仓库',
      showAdvancedFilter: false, hasActiveAdvancedFilter: false, page: 1, rawList: [],
    });
    this.fetchInventory(1);
  },

  // 分页
  loadMore() { if (!this.data.hasMore || this.data.loadingMore) return; this.fetchInventory(this.data.page + 1); },

  // 下拉刷新
  onPullDownRefresh() { this.setData({ page: 1, rawList: [] }); this.fetchInventory(1); setTimeout(() => wx.stopPullDownRefresh(), 500); },

  // 扫码
  onScan() { wx.scanCode({ success: () => { wx.showToast({ title: '扫码功能开发中', icon: 'none' }); } }); },

  // 点击商品
  onItemTap(e: any) { const { id } = e.currentTarget.dataset; wx.navigateTo({ url: '/pkg-system/pages/product/detail?id=' + id }); },
});
