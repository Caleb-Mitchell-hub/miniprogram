/**
 * 审批中心 - TypeScript 版本（与 list.js 保持一致）
 */
const constants = require('../../utils/constants');
const api = require('../../services/api');

interface ApprovalItem {
  id: number | string;
  bizType: string;
  bizTypeText?: string;
  bizNo?: string;
  orderNo?: string;
  amount?: number;
  totalAmount?: number;
  supplierName?: string;
  customerName?: string;
  applicantName?: string;
  approverName?: string;
  createdAt?: string;
  updatedAt?: string;
  approvedAt?: string;
  status?: string;
  statusText?: string;
  comment?: string;
  attachments?: Array<{ name: string; url?: string }>;
}

Page({
  data: {
    activeTab: 'pending',
    pendingList: [] as ApprovalItem[],
    approvedList: [] as ApprovalItem[],
    pendingCount: 0,
    todayCount: 0,
    loading: false,
    refreshing: false,
    actionLoading: false,
    actionId: null as number | string | null,
  },

  onLoad() {
    const app = getApp();
    const hasApprovalPerm = app.globalData.isTenantAdmin ||
      (app.globalData.permissions || []).includes('APPROVAL_ALL') ||
      (app.globalData.permissions || []).includes('APPROVAL_PENDING');
    if (!hasApprovalPerm) {
      wx.showToast({ title: '您没有审批权限', icon: 'none' });
      setTimeout(() => { wx.navigateBack(); }, 1500);
      return;
    }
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

  // 切换Tab
  onTabChange(e: any) {
    const { key } = e.currentTarget.dataset;
    this.setData({ activeTab: key });
  },

  // 加载数据
  loadData(): Promise<void> {
    this.setData({ loading: true });

    return Promise.all([
      api.getPendingApprovals({ page: 1, pageSize: 100 }),
      api.getApprovedApprovals({ page: 1, pageSize: 100 }),
    ])
      .then((res: any[]) => {
        const pendingData = res[0] || {};
        const approvedData = res[1] || {};
        const pendingList: ApprovalItem[] = pendingData.records || [];
        const todayStr = this.formatDateOnly(new Date());
        const todayCount = pendingList.filter((item) => {
          if (!item.createdAt) return false;
          return this.formatDateOnly(new Date(item.createdAt)) === todayStr;
        }).length;
        this.setData({
          pendingList,
          approvedList: approvedData.records || [],
          pendingCount: pendingData.total || 0,
          todayCount,
          loading: false,
        });
      })
      .catch((err: any) => {
        console.error('加载审批列表失败', err);
        this.setData({ loading: false });
      });
  },

  // 点击审批项
  onItemTap(e: any) {
    const { id, type } = e.currentTarget.dataset;
    if (type === constants.BIZ_TYPE.PURCHASE) {
      wx.navigateTo({ url: `/pages/purchase/detail?id=${id}` });
    } else if (type === constants.BIZ_TYPE.SALES) {
      wx.navigateTo({ url: `/pages/sales/detail?id=${id}` });
    } else {
      wx.showToast({ title: '不支持的单据类型', icon: 'none' });
    }
  },

  // 审批通过
  onApprove(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认审批',
      content: '确定通过此审批单吗？审批通过后将自动生成应付/应收单。',
      success: (res: any) => {
        if (res.confirm) {
          this.doApprove(id, 'APPROVE');
        }
      },
    });
  },

  // 审批拒绝
  onReject(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认拒绝',
      content: '确定要拒绝此审批单吗？',
      editable: true,
      placeholderText: '请输入拒绝原因（选填）',
      success: (res: any) => {
        if (res.confirm) {
          const reason = res.content || '';
          this.doApprove(id, 'REJECT', reason);
        }
      },
    });
  },

  // 执行审批操作
  doApprove(id: number | string, action: string, reason?: string) {
    this.setData({ actionLoading: true, actionId: id });

    const item = this.data.pendingList.find((it: ApprovalItem) => it.id === id);
    if (!item) {
      wx.showToast({ title: '审批单不存在', icon: 'none' });
      this.setData({ actionLoading: false, actionId: null });
      return;
    }

    const bizType = item.bizType;
    let approvePromise: Promise<any>;

    if (bizType === 'PURCHASE') {
      approvePromise = api.approvePurchaseOrder(id, { approved: action === 'APPROVE', remark: reason || '' });
    } else if (bizType === 'SALES') {
      approvePromise = api.approveSalesOrder(id, { approved: action === 'APPROVE', remark: reason || '' });
    } else {
      wx.showToast({ title: '不支持的审批类型', icon: 'none' });
      this.setData({ actionLoading: false, actionId: null });
      return;
    }

    approvePromise
      .then(() => {
        wx.showToast({
          title: action === 'APPROVE' ? '审批已通过' : '已拒绝',
          icon: 'success',
          duration: 1500,
        });
        this.loadData();
      })
      .catch((err: any) => {
        console.error('审批操作失败', err);
        wx.showToast({ title: '审批操作失败', icon: 'none' });
      })
      .finally(() => {
        this.setData({ actionLoading: false, actionId: null });
      });
  },

  // 预览附件
  onPreviewAttachment(e: any) {
    const { id } = e.currentTarget.dataset;
    // 在待审批 + 已审批列表中查找
    const allList = this.data.pendingList.concat(this.data.approvedList);
    const order = allList.find((item: ApprovalItem) => item.id === id);

    if (order && order.attachments && order.attachments.length > 0) {
      if (order.attachments.length === 1) {
        wx.showToast({ title: '预览功能开发中', icon: 'none' });
      } else {
        const names = order.attachments.map((a) => a.name);
        wx.showActionSheet({
          itemList: names,
          success: (res: any) => {
            wx.showToast({ title: '预览: ' + names[res.tapIndex], icon: 'none' });
          },
        });
      }
    }
  },

  // WXML辅助方法：金额千分位
  formatAmount(n: number | string | null | undefined): string {
    if (n === null || n === undefined || n === '') return '0';
    const num = Number(n);
    if (isNaN(num)) return '0';
    const parts = num.toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  },

  // WXML辅助方法：完整日期时间
  formatDateTime(time: string | null | undefined): string {
    if (!time) return '—';
    const d = new Date(time);
    if (isNaN(d.getTime())) return '—';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${day} ${h}:${min}`;
  },

  // WXML辅助方法：相对时间
  formatRelativeTime(time: string | null | undefined): string {
    if (!time) return '';
    const d = new Date(time);
    if (isNaN(d.getTime())) return '';
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    // 处理未来时间(服务器/客户端时区差异)
    if (diff < 0) return this.formatDateOnly(d);
    if (diff < minute) return '刚刚';
    if (diff < hour) return Math.floor(diff / minute) + '分钟前';
    if (diff < day) return Math.floor(diff / hour) + '小时前';
    if (diff < 2 * day) return '昨天';
    if (diff < 7 * day) return Math.floor(diff / day) + '天前';
    return this.formatDateOnly(d);
  },

  // 内部辅助
  formatDateOnly(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },
});
