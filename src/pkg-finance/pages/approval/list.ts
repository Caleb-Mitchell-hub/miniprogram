/**
 * 审批中心 - TypeScript 版本（与 list.js 保持一致）
 */
const constants = require('../../../utils/constants');
const api = require('../../../services/api');

interface ApprovalItem {
  instanceId: number;
  currentNodeId?: number;
  bizId: number;
  bizType: string;
  bizTypeText?: string;
  bizNo?: string;
  amount?: number;
  creatorName?: string;
  applicantName?: string;
  companyName?: string;
  currentNodeName?: string;
  createdAt?: string;
  updatedAt?: string;
  handledAt?: string;
  status?: string;
  statusText?: string;
  comment?: string;
}

Page({
  data: {
    activeTab: 'pending',
    pendingList: [] as ApprovalItem[],
    approvedList: [] as ApprovalItem[],
    pendingCount: 0,
    approvedCount: 0,
    todayCount: 0,
    loading: false,
    actionId: null as number | null,
    currentDateLabel: '',
    filterBizTypes: [] as string[],
    filterBizTypeLabel: '业务类型',
    bizTypeDropdownOpen: false,
    bizTypeOptions: [
      { value: 'SALES', label: '销售订单', checked: false },
      { value: 'PURCHASE', label: '采购订单', checked: false },
      { value: 'SALES_RETURN', label: '销售退货', checked: false },
      { value: 'PURCHASE_REQUISITION', label: '采购申请', checked: false },
      { value: 'STOCK_IN', label: '入库单', checked: false },
      { value: 'STOCK_OUT', label: '出库单', checked: false },
      { value: 'TRANSFER', label: '调拨单', checked: false },
      { value: 'PAYMENT', label: '付款单', checked: false },
      { value: 'RECEIPT', label: '收款单', checked: false },
      { value: 'EXPENSE', label: '报销单', checked: false },
    ] as { value: string; label: string; checked: boolean }[],
    timeOptions: [
      { value: '', label: '全部' },
      { value: 'today', label: '今天' },
      { value: '7d', label: '近7天' },
      { value: '30d', label: '近30天' },
    ] as { value: string; label: string }[],
    _pendingAll: [] as ApprovalItem[],
    _approvedAll: [] as ApprovalItem[],
  },

  onLoad() {
    const app = getApp<any>();
    const hasApprovalPerm = app.globalData.isTenantAdmin ||
      (app.globalData.permissions || []).includes('APPROVAL_ALL') ||
      (app.globalData.permissions || []).includes('APPROVAL_PENDING');
    if (!hasApprovalPerm) {
      wx.showToast({ title: '您没有审批权限', icon: 'none' });
      setTimeout(() => { wx.navigateBack(); }, 1500);
      return;
    }
    this.setData({ currentDateLabel: this.formatLedgerDate(new Date()) });
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  onPullDownRefresh() {
    this.loadData()
      .then(() => wx.stopPullDownRefresh())
      .catch(() => wx.stopPullDownRefresh());
  },

  onTabChange(e: any) {
    const { key } = e.currentTarget.dataset;
    this.setData({ activeTab: key });
  },

  onToggleBizTypeDropdown() {
    const opening = !this.data.bizTypeDropdownOpen;
    if (opening) {
      const filterBizTypes = this.data.filterBizTypes;
      const options = this.data.bizTypeOptions.map((item) => ({
        ...item,
        checked: filterBizTypes.includes(item.value),
      }));
      this.setData({ bizTypeDropdownOpen: true, bizTypeOptions: options });
    } else {
      this.setData({ bizTypeDropdownOpen: false });
    }
  },

  onCloseBizTypeDropdown() {
    this.setData({ bizTypeDropdownOpen: false });
  },

  onBizTypeCheck(e: any) {
    const { value } = e.currentTarget.dataset;
    const filterBizTypes = [...this.data.filterBizTypes];
    const idx = filterBizTypes.indexOf(value);
    if (idx >= 0) {
      filterBizTypes.splice(idx, 1);
    } else {
      filterBizTypes.push(value);
    }
    const label = filterBizTypes.length === 0 ? '业务类型' : `已选${filterBizTypes.length}项`;
    // 同步更新 bizTypeOptions 中的 checked，确保 checkbox 渲染
    const options = this.data.bizTypeOptions.map((item: any) => {
      if (item.value === value) {
        return { ...item, checked: idx < 0 };
      }
      return item;
    });
    this.setData({ filterBizTypes, filterBizTypeLabel: label, bizTypeOptions: options });
  },

  onBizTypeSelectAll() {
    const options = this.data.bizTypeOptions.map((item: any) => ({
      ...item,
      checked: false,
    }));
    this.setData({ filterBizTypes: [], filterBizTypeLabel: '业务类型', bizTypeOptions: options });
  },

  onBizTypeConfirm() {
    this.setData({ bizTypeDropdownOpen: false });
    this.applyFilter();
  },

  onFilterTime(e: any) {
    const { time } = e.currentTarget.dataset;
    this.setData({ filterTime: time });
    this.applyFilter();
  },

  applyFilter() {
    const { filterBizTypes, filterTime, _pendingAll, _approvedAll } = this.data as any;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    let timeStart: number | null = null;
    if (filterTime === 'today') {
      timeStart = todayStart;
    } else if (filterTime === '7d') {
      timeStart = todayStart - 7 * 24 * 60 * 60 * 1000;
    } else if (filterTime === '30d') {
      timeStart = todayStart - 30 * 24 * 60 * 60 * 1000;
    }

    const filterFn = (item: ApprovalItem) => {
      if (filterBizTypes.length > 0 && !filterBizTypes.includes(item.bizType)) return false;
      if (timeStart) {
        if (!item.createdAt) return false;
        const itemTime = new Date(item.createdAt).getTime();
        if (Number.isNaN(itemTime) || itemTime < timeStart) return false;
      }
      return true;
    };

    this.setData({
      pendingList: _pendingAll.filter(filterFn),
      approvedList: _approvedAll.filter(filterFn),
    });
  },

  loadData(): Promise<void> {
    this.setData({ loading: true });
    return Promise.all([
      api.getApprovalPending({ page: 1, pageSize: 100 }),
      api.getApprovalDone({ page: 1, pageSize: 100 }),
    ]).then((res: any[]) => {
      const pendingData = res[0] || {};
      const approvedData = res[1] || {};
      const _pendingAll = this.normalizeApprovalList(pendingData.records || [], true);
      const _approvedAll = this.normalizeApprovalList(approvedData.records || [], false);
      const todayStr = this.formatDateOnly(new Date());
      const todayCount = _pendingAll.filter((item: ApprovalItem) => {
        if (!item.createdAt) return false;
        return this.formatDateOnly(new Date(item.createdAt)) === todayStr;
      }).length;
      this.setData({
        _pendingAll,
        _approvedAll,
        pendingCount: pendingData.total || _pendingAll.length,
        approvedCount: approvedData.total || _approvedAll.length,
        todayCount,
        loading: false,
        currentDateLabel: this.formatLedgerDate(new Date()),
      });
      this.applyFilter();
    }).catch((err: any) => {
      console.error('加载审批列表失败', err);
      this.setData({ loading: false });
      wx.showToast({ title: '加载审批列表失败', icon: 'none' });
    });
  },

  normalizeApprovalList(list: any[], isPending: boolean): ApprovalItem[] {
    return (list || []).map((item) => {
      const amount = Number(item.amount || 0);
      const creatorName = item.creatorName || item.applicantName || '—';
      return {
        ...item,
        instanceId: item.instanceId,
        currentNodeId: item.currentNodeId,
        bizId: item.bizId,
        bizType: item.bizType,
        bizTypeText: item.bizTypeText || item.bizType,
        bizNo: item.bizNo || '—',
        amount: Number.isNaN(amount) ? 0 : amount,
        creatorName,
        applicantName: item.applicantName || '—',
        companyName: item.companyName || '—',
        currentNodeName: item.currentNodeName || '',
        status: item.status || '',
        statusText: item.statusText || '',
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        handledAt: item.handledAt,
        comment: item.comment || '',
      };
    });
  },

  onItemTap(e: any) {
    const { id, type } = e.currentTarget.dataset;
    const targetUrl = this.getBizDetailUrl(type, id);
    if (!targetUrl) {
      wx.showToast({ title: '该单据类型暂未接入详情页', icon: 'none' });
      return;
    }
    wx.navigateTo({ url: targetUrl });
  },

  getBizDetailUrl(bizType: string, bizId: number | string): string {
    switch (bizType) {
      case constants.BIZ_TYPE.PURCHASE:
        return `/pkg-purchase/pages/purchase/detail?id=${bizId}`;
      case constants.BIZ_TYPE.SALES:
        return `/pkg-sales/pages/sales/detail?id=${bizId}`;
      case constants.BIZ_TYPE.SALES_RETURN:
        return `/pkg-sales/pages/sales-return/detail?id=${bizId}`;
      case 'PURCHASE_REQUISITION':
        return `/pkg-purchase/pages/procurement-request/detail?id=${bizId}`;
      case 'STOCK_IN':
        return `/pkg-inventory/pages/inventory/stock-in/detail/detail?id=${bizId}`;
      case 'STOCK_OUT':
        return `/pkg-inventory/pages/inventory/stock-out/detail/detail?id=${bizId}`;
      case 'TRANSFER':
        return `/pkg-finance/pages/finance/transfer/detail/detail?id=${bizId}`;
      case 'PAYMENT':
        return `/pkg-finance/pages/finance/payment/detail?id=${bizId}`;
      case 'RECEIPT':
        return `/pkg-finance/pages/finance/receipt/detail?id=${bizId}`;
      case 'EXPENSE':
        return `/pkg-system/pages/expense/detail/detail?id=${bizId}`;
      default:
        return '';
    }
  },

  onApprove(e: any) {
    const { nodeInstanceId, instanceId } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认通过',
      content: '确定通过该审批节点吗？',
      success: (res: any) => {
        if (res.confirm) {
          this.submitApprovalAction(instanceId, nodeInstanceId, 'approve', '');
        }
      },
    });
  },

  onReject(e: any) {
    const { nodeInstanceId, instanceId } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认拒绝',
      content: '请输入拒绝原因',
      editable: true,
      placeholderText: '请输入拒绝原因（选填）',
      success: (res: any) => {
        if (res.confirm) {
          this.submitApprovalAction(instanceId, nodeInstanceId, 'reject', res.content || '');
        }
      },
    });
  },

  submitApprovalAction(instanceId: number, nodeInstanceId: number, action: 'approve' | 'reject', comment: string) {
    if (!nodeInstanceId) {
      wx.showToast({ title: '节点信息缺失', icon: 'none' });
      return;
    }
    this.setData({ actionId: instanceId });
    const request = action === 'approve'
      ? api.approveApprovalNode({ nodeInstanceId, comment: comment || '' })
      : api.rejectApprovalNode({ nodeInstanceId, comment: comment || '' });
    request.then(() => {
      wx.showToast({
        title: action === 'approve' ? '审批已通过' : '已拒绝',
        icon: 'success',
        duration: 1500,
      });
      this.loadData();
    }).catch((err: any) => {
      console.error('审批操作失败', err);
      wx.showToast({ title: '审批操作失败', icon: 'none' });
    }).finally(() => {
      this.setData({ actionId: null });
    });
  },

  formatAmount(n: number | string | null | undefined): string {
    if (n === null || n === undefined || n === '') return '0.00';
    const num = Number(n);
    if (Number.isNaN(num)) return '0.00';
    const parts = num.toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  },

  formatDateTime(time: string | null | undefined): string {
    if (!time) return '—';
    const d = new Date(time);
    if (Number.isNaN(d.getTime())) return '—';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${day} ${h}:${min}`;
  },

  formatRelativeTime(time: string | null | undefined): string {
    if (!time) return '';
    const d = new Date(time);
    if (Number.isNaN(d.getTime())) return '';
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    if (diff < 0) return this.formatDateOnly(d);
    if (diff < minute) return '刚刚';
    if (diff < hour) return Math.floor(diff / minute) + '分钟前';
    if (diff < day) return Math.floor(diff / hour) + '小时前';
    if (diff < 2 * day) return '昨天';
    if (diff < 7 * day) return Math.floor(diff / day) + '天前';
    return this.formatDateOnly(d);
  },

  formatDateOnly(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  formatLedgerDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}.${m}.${day}`;
  },
});
