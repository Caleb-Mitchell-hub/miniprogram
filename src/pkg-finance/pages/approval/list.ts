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
    todayCount: 0,
    loading: false,
    actionId: null as number | null,
    currentDateLabel: '',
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

  loadData(): Promise<void> {
    this.setData({ loading: true });
    return Promise.all([
      api.getApprovalPending({ page: 1, pageSize: 100 }),
      api.getApprovalDone({ page: 1, pageSize: 100 }),
    ]).then((res: any[]) => {
      const pendingData = res[0] || {};
      const approvedData = res[1] || {};
      const pendingList = this.normalizeApprovalList(pendingData.records || [], true);
      const approvedList = this.normalizeApprovalList(approvedData.records || [], false);
      const todayStr = this.formatDateOnly(new Date());
      const todayCount = pendingList.filter((item: ApprovalItem) => {
        if (!item.createdAt) return false;
        return this.formatDateOnly(new Date(item.createdAt)) === todayStr;
      }).length;
      this.setData({
        pendingList,
        approvedList,
        pendingCount: pendingData.total || pendingList.length,
        todayCount,
        loading: false,
        currentDateLabel: this.formatLedgerDate(new Date()),
      });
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
