/**
 * 创建采购订单页
 */
Page({
  data: {
    // 供应商
    suppliers: [
      { id: 1, name: '苹果供应商' },
      { id: 2, name: '小米供应商' },
      { id: 3, name: '华为供应商' },
    ] as any[],
    selectedSupplier: null as any,
    showSupplierPicker: false,
    supplierIndex: 0,
    // 账户 - 8个模拟账户
    accounts: [
      { id: 1, accountName: '基本户(工商银行)', accountNo: '6222023602123456789', bankName: '工商银行', balance: 500000 },
      { id: 2, accountName: '一般户(农业银行)', accountNo: '6228481234567890123', bankName: '农业银行', balance: 300000 },
      { id: 3, accountName: '采购专户(建设银行)', accountNo: '6217001234567890123', bankName: '建设银行', balance: 200000 },
      { id: 4, accountName: '销售收款户(中国银行)', accountNo: '6217851234567890123', bankName: '中国银行', balance: 800000 },
      { id: 5, accountName: '费用户(招商银行)', accountNo: '6214831234567890', bankName: '招商银行', balance: 100000 },
      { id: 6, accountName: '备用金户(交通银行)', accountNo: '6222601234567890123', bankName: '交通银行', balance: 50000 },
      { id: 7, accountName: '支付宝账户', accountNo: '18812345678@alipay.com', bankName: '支付宝', balance: 150000 },
      { id: 8, accountName: '微信支付账户', accountNo: 'wx1234567890', bankName: '微信支付', balance: 100000 },
    ] as any[],
    selectedAccount: null as any,
    showAccountPicker: false,
    accountIndex: 0,
    // 仓库
    warehouses: [
      { id: 1, warehouseName: '深圳仓库' },
      { id: 2, warehouseName: '广州仓库' },
      { id: 3, warehouseName: '东莞仓库' },
    ] as any[],
    selectedWarehouse: null as any,
    showWarehousePicker: false,
    warehouseIndex: 0,
    // 日期
    orderDate: '2026-04-01',
    showDatePicker: false,
    // 商品
    goodsList: [] as any[],
    showGoodsPicker: false,
    availableGoods: [
      { id: 1, skuCode: 'SKU001', productName: 'iPhone 15 Pro', unit: '台', price: 7999 },
      { id: 2, skuCode: 'SKU002', productName: '小米14', unit: '台', price: 3999 },
      { id: 3, skuCode: 'SKU003', productName: 'AirPods Pro', unit: '个', price: 1999 },
    ] as any[],
    // 其他
    remark: '',
    totalAmount: 0,
    loading: false,
    submitting: false,
  },

  onLoad() {},

  onShow() {},

  onSelectSupplier() {
    this.setData({ showSupplierPicker: true });
  },

  onCloseSupplierPicker() {
    this.setData({ showSupplierPicker: false });
  },

  onSupplierChange(e: any) {
    this.setData({ supplierIndex: e.detail.value[0] });
  },

  onSupplierConfirm() {
    const index = this.data.supplierIndex;
    this.setData({
      selectedSupplier: this.data.suppliers[index],
      showSupplierPicker: false,
    });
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
    this.setData({ warehouseIndex: e.detail.value[0] });
  },

  onWarehouseConfirm() {
    const index = this.data.warehouseIndex;
    this.setData({
      selectedWarehouse: this.data.warehouses[index],
      showWarehousePicker: false,
    });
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
    this.setData({
      selectedAccount: this.data.accounts[index],
      showAccountPicker: false,
    });
  },

  onAccountCancel() {
    this.setData({ showAccountPicker: false });
  },

  onDateChange(e: any) {
    this.setData({ orderDate: e.detail.value });
  },

  onAddGoods() {
    this.setData({ showGoodsPicker: true });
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
    const total = this.data.goodsList.reduce((sum: number, item: any) => sum + (item.price || 0) * (item.quantity || 0), 0);
    this.setData({ totalAmount: total });
  },

  onSubmit() {
    if (!this.data.selectedSupplier) {
      wx.showToast({ title: '请选择供应商', icon: 'none' });
      return;
    }
    if (!this.data.selectedWarehouse) {
      wx.showToast({ title: '请选择入库仓库', icon: 'none' });
      return;
    }
    if (!this.data.selectedAccount) {
      wx.showToast({ title: '请选择付款账户', icon: 'none' });
      return;
    }
    if (this.data.goodsList.length === 0) {
      wx.showToast({ title: '请添加商品', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '提交中...' });
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({ title: '提交成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }, 1000);
  },
});
