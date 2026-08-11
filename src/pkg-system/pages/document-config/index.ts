/**
 * 单据字段配置页面
 */
import {
  getDocumentFieldConfigList,
  batchSaveDocumentFieldConfig,
  initDocumentFieldConfig,
  createDocumentFieldConfig,
  deleteDocumentFieldConfig,
  DocumentFieldConfig,
  DocumentType,
} from '../../services/api';

Page({
  data: {
    // 单据类型相关
    docTypeOptions: [
      { value: 'PURCHASE_ORDER', label: '采购订单' },
      { value: 'PURCHASE_ORDER_ITEM', label: '采购订单明细' },
      { value: 'SUPPLIER', label: '供应商' },
      { value: 'SALES_ORDER', label: '销售订单' },
      { value: 'SALES_ORDER_ITEM', label: '销售订单明细' },
      { value: 'CUSTOMER', label: '客户' },
      { value: 'CUSTOMER_CLASS', label: '客户分类' },
      { value: 'CUSTOMER_PRICE', label: '客户价格' },
      { value: 'INVENTORY', label: '库存' },
      { value: 'INVENTORY_LOG', label: '库存日志' },
      { value: 'STOCK_IN_ORDER', label: '入库单' },
      { value: 'STOCK_IN_ORDER_ITEM', label: '入库单明细' },
      { value: 'STOCK_OUT_ORDER', label: '出库单' },
      { value: 'STOCK_OUT_ORDER_ITEM', label: '出库单明细' },
      { value: 'STOCK_TRANSFER_ORDER', label: '调拨单' },
      { value: 'STOCK_TRANSFER_ORDER_ITEM', label: '调拨单明细' },
      { value: 'FINANCE_ACCOUNT', label: '账户' },
      { value: 'ACCOUNT_RECEIVABLE', label: '应收账款' },
      { value: 'ACCOUNT_PAYABLE', label: '应付账款' },
      { value: 'FINANCE_PAYMENT_ORDER', label: '付款单' },
      { value: 'FINANCE_RECEIPT_ORDER', label: '收款单' },
      { value: 'ACCOUNT_TRANSFER', label: '账户转账' },
      { value: 'ACCOUNT_INITIAL_BALANCE', label: '账户期初余额' },
      { value: 'FINANCE_RECORD', label: '财务记录' },
      { value: 'PRODUCT', label: '商品' },
      { value: 'PRODUCT_SKU', label: '商品SKU' },
      { value: 'PRODUCT_CATEGORY', label: '商品分类' },
      { value: 'WAREHOUSE', label: '仓库' },
      { value: 'EXPENSE_REIMBURSEMENT', label: '费用报销' },
      { value: 'SYS_USER', label: '系统用户' },
    ] as { value: DocumentType; label: string }[],
    selectedDocType: null as { value: DocumentType; label: string } | null,
    showDocTypePicker: false,
    docTypeIndex: 0,

    // 字段配置列表
    fieldList: [] as DocumentFieldConfig[],
    loading: false,

    // 修改追踪
    modifiedFields: {} as Record<number, Partial<DocumentFieldConfig>>,

    // 新增字段弹窗
    showCreateModal: false,
    fieldTypeOptions: [
      { value: 'TEXT', label: '文本' },
      { value: 'TEXTAREA', label: '多行文本' },
      { value: 'NUMBER', label: '数字' },
      { value: 'DATE', label: '日期' },
      { value: 'DATETIME', label: '日期时间' },
      { value: 'SELECT', label: '下拉选择' },
    ] as { value: string; label: string }[],
    newField: {
      fieldKey: '',
      fieldName: '',
      fieldType: 'TEXT',
      defaultValue: '',
      isVisible: 1,
      isRequired: 0,
    },
  },

  onLoad() {},

  onShow() {},

  // 空操作：阻止弹窗内容点击穿透关闭
  noop() {},

  // 点击单据类型选择器
  onDocTypeTap() {
    this.setData({ showDocTypePicker: true });
  },

  // 关闭选择器
  onPickerClose() {
    this.setData({ showDocTypePicker: false });
  },

  // 取消选择
  onPickerCancel() {
    this.setData({ showDocTypePicker: false });
  },

  // 单据类型变化
  onDocTypeChange(e: any) {
    this.setData({ docTypeIndex: e.detail.value[0] });
  },

  // 确认选择单据类型
  onPickerConfirm() {
    const index = this.data.docTypeIndex;
    const selected = this.data.docTypeOptions[index];
    this.setData({
      selectedDocType: selected,
      showDocTypePicker: false,
      fieldList: [],
      modifiedFields: {},
    });
    // 自动加载该单据类型的字段配置
    this.loadFieldConfig();
  },

  // 加载字段配置
  async loadFieldConfig() {
    const { selectedDocType } = this.data;
    if (!selectedDocType) return;

    this.setData({ loading: true });
    try {
      const list = await getDocumentFieldConfigList(selectedDocType.value);
      this.setData({ fieldList: list || [] });
    } catch (error) {
      console.error('加载字段配置失败:', error);
      wx.showToast({ title: '加载失败', icon: 'none' });
      this.setData({ fieldList: [] });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 输入框变化
  onFieldInput(e: any) {
    const { id, field } = e.currentTarget.dataset;
    const value = e.detail.value;
    this.trackModification(id, field, value);
  },

  // Switch变化
  onSwitchChange(e: any) {
    const { id, field } = e.currentTarget.dataset;
    const value = e.detail.value ? 1 : 0;
    this.trackModification(id, field, value);
  },

  // 追踪修改
  trackModification(id: number, field: string, value: any) {
    const { modifiedFields, fieldList } = this.data as any;

    // 更新修改记录
    modifiedFields[id] = {
      ...modifiedFields[id],
      id,
      [field]: value,
    };

    // 实时更新列表显示
    const updatedList = fieldList.map((item: DocumentFieldConfig) => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    });

    this.setData({
      modifiedFields,
      fieldList: updatedList,
    });
  },

  // 初始化配置
  async onInitConfig() {
    const { selectedDocType } = this.data;
    if (!selectedDocType) {
      wx.showToast({ title: '请先选择单据类型', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认初始化',
      content: `确定要为"${selectedDocType.label}"初始化默认字段配置吗？这将重置所有自定义修改。`,
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({ title: '初始化中...' });
            await initDocumentFieldConfig(selectedDocType.value);
            wx.hideLoading();
            wx.showToast({ title: '初始化成功', icon: 'success' });
            // 重新加载配置
            this.loadFieldConfig();
          } catch (error as any) {
            wx.hideLoading();
            console.error('初始化失败:', error);
            wx.showToast({ title: error.message || '初始化失败', icon: 'none' });
          }
        }
      },
    });
  },

  // 批量保存
  async onBatchSave() {
    const { selectedDocType, modifiedFields } = this.data;
    if (!selectedDocType) {
      wx.showToast({ title: '请先选择单据类型', icon: 'none' });
      return;
    }

    const modifiedList = Object.values(modifiedFields);
    if (modifiedList.length === 0) {
      wx.showToast({ title: '没有修改，无需保存', icon: 'none' });
      return;
    }

    // 校验必填字段
    for (const item of modifiedList as DocumentFieldConfig[]) {
      if (!item.fieldName || item.fieldName.trim() === '') {
        wx.showToast({ title: '显示名称不能为空', icon: 'none' });
        return;
      }
    }

    try {
      wx.showLoading({ title: '保存中...' });
      await batchSaveDocumentFieldConfig(selectedDocType.value, modifiedList as DocumentFieldConfig[]);
      wx.hideLoading();
      wx.showToast({ title: '保存成功', icon: 'success' });
      this.setData({ modifiedFields: {} });
      // 重新加载确保数据一致
      this.loadFieldConfig();
    } catch (error as any) {
      wx.hideLoading();
      console.error('保存失败:', error);
      wx.showToast({ title: error.message || '保存失败', icon: 'none' });
    }
  },

  // ==================== 新增字段 ====================

  // 打开新增字段弹窗
  onAddField() {
    this.setData({
      showCreateModal: true,
      newField: {
        fieldKey: '',
        fieldName: '',
        fieldType: 'TEXT',
        defaultValue: '',
        isVisible: 1,
        isRequired: 0,
      },
    });
  },

  // 关闭新增字段弹窗
  onCreateModalClose() {
    this.setData({ showCreateModal: false });
  },

  // 新增弹窗输入框变化
  onNewFieldInput(e: any) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`newField.${field}`]: e.detail.value });
  },

  // 新增弹窗 Switch 变化
  onNewFieldSwitch(e: any) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`newField.${field}`]: e.detail.value ? 1 : 0 });
  },

  // 新增弹窗字段类型变化
  onNewFieldTypeChange(e: any) {
    const index = e.detail.value;
    const fieldType = this.data.fieldTypeOptions[index];
    if (fieldType) {
      this.setData({ 'newField.fieldType': fieldType.value });
    }
  },

  // 确认新增字段
  async onCreateField() {
    const { selectedDocType, newField } = this.data;
    if (!selectedDocType) {
      wx.showToast({ title: '请先选择单据类型', icon: 'none' });
      return;
    }

    const fieldKey = (newField.fieldKey || '').trim();
    const fieldName = (newField.fieldName || '').trim();
    if (!fieldKey) {
      wx.showToast({ title: '字段标识不能为空', icon: 'none' });
      return;
    }
    if (!fieldName) {
      wx.showToast({ title: '显示名称不能为空', icon: 'none' });
      return;
    }
    // 字段标识查重
    const duplicated = (this.data.fieldList as DocumentFieldConfig[]).some(
      (item) => item.fieldKey === fieldKey,
    );
    if (duplicated) {
      wx.showToast({ title: '字段标识已存在', icon: 'none' });
      return;
    }

    try {
      wx.showLoading({ title: '新增中...' });
      await createDocumentFieldConfig({
        documentType: selectedDocType.value,
        fieldKey,
        fieldName,
        fieldType: newField.fieldType,
        defaultValue: newField.defaultValue || '',
        isVisible: newField.isVisible,
        isRequired: newField.isRequired,
        enabled: 1,
        sortOrder: (this.data.fieldList as DocumentFieldConfig[]).length + 1,
      });
      wx.hideLoading();
      wx.showToast({ title: '新增成功', icon: 'success' });
      this.setData({ showCreateModal: false });
      this.loadFieldConfig();
    } catch (error as any) {
      wx.hideLoading();
      console.error('新增失败:', error);
      wx.showToast({ title: error.message || '新增失败', icon: 'none' });
    }
  },

  // ==================== 删除字段 ====================

  // 删除字段
  onDeleteField(e: any) {
    const { id, fieldName } = e.currentTarget.dataset;
    wx.showModal({
      title: '删除字段',
      content: `确定删除字段"${fieldName || ''}"？该操作不可恢复。`,
      success: async (res) => {
        if (!res.confirm) return;
        try {
          wx.showLoading({ title: '删除中...' });
          await deleteDocumentFieldConfig(id);
          wx.hideLoading();
          wx.showToast({ title: '删除成功', icon: 'success' });
          this.loadFieldConfig();
        } catch (error as any) {
          wx.hideLoading();
          console.error('删除失败:', error);
          wx.showToast({ title: error.message || '删除失败', icon: 'none' });
        }
      },
    });
  },
});
