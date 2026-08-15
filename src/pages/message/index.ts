/**
 * 消息中心页面（TypeScript 副本，与 index.js 保持一致）
 */
const api = require('../../services/api');

Page({
  data: {
    currentTab: 'all',
    approvalUnread: 0,
    inventoryUnread: 0,
    completeUnread: 0,
    systemUnread: 0,
    totalUnread: 0,
    messageList: [] as any[],
    lowStockItems: [] as any[],
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,
    refreshing: false,
    showSystemModal: false,
    currentSystemMsg: null as any,
  },

  onLoad() {
    this.loadAllData();
  },

  onShow() {
    this.refreshStats();
  },

  onPullDownRefresh() {
    this.setData({ refreshing: true, page: 1, messageList: [], hasMore: true });
    this.loadAllData();
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadMoreMessages();
    }
  },

  async loadAllData() {
    await this.refreshStats();
    await this.loadMessageList(true);
  },

  async refreshStats() {
    try {
      const [approvalRes, dashboardRes, doneRes] = await Promise.all([
        api.getPendingApprovals({ page: 1, pageSize: 1 }).catch(() => ({ total: 0 })),
        api.getDashboardStats().catch(() => ({ lowStockCount: 0 })),
        api.getApprovedApprovals({ page: 1, pageSize: 1 }).catch(() => ({ total: 0 })),
      ]);

      this.setData({
        approvalUnread: (approvalRes as any).total || 0,
        inventoryUnread: (dashboardRes as any).lowStockCount || 0,
        completeUnread: (doneRes as any).total || 0,
      });
      this.calculateTotalUnread();
    } catch (err) {
      console.error('刷新统计失败', err);
    }
  },

  async loadMessageList(reset: boolean) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    try {
      const page = reset ? 1 : this.data.page;
      const messages: any[] = [];

      if (this.data.currentTab === 'all' || this.data.currentTab === 'pending') {
        const approvalRes: any = await api.getPendingApprovals({ page, pageSize: this.data.pageSize });
        const list = approvalRes.records || [];
        list.forEach((item: any) => {
          messages.push({
            id: 'approval_' + item.id,
            type: 'approval',
            title: '审批通知',
            desc: item.orderNo || item.documentNo || '单据待审批',
            meta: item.creatorName || '系统',
            time: this.formatTime(item.createdAt),
            read: false,
            statusText: '待审批',
            statusClass: 'pending',
            iconClass: 'approval',
            iconChar: '批',
            rawData: item,
          });
        });
      }

      if (this.data.currentTab === 'all' || this.data.currentTab === 'done') {
        const doneRes: any = await api.getApprovedApprovals({ page, pageSize: this.data.pageSize });
        const list = doneRes.records || [];
        list.forEach((item: any) => {
          messages.push({
            id: 'done_' + item.id,
            type: 'done',
            title: '订单完成',
            desc: item.orderNo || item.documentNo || '订单已完成',
            meta: item.creatorName || '系统',
            time: this.formatTime(item.updatedAt || item.createdAt),
            read: true,
            statusText: '已完成',
            statusClass: 'done',
            iconClass: 'success',
            iconChar: '完',
            rawData: item,
          });
        });
      }

      if (this.data.currentTab === 'all' || this.data.currentTab === 'pending') {
        const lowStockRes: any = await api.getDashboardStats().catch(() => null);
        if (lowStockRes && lowStockRes.lowStockCount > 0) {
          messages.push({
            id: 'lowstock_summary',
            type: 'inventory',
            title: '库存预警',
            desc: `${lowStockRes.lowStockCount}个商品库存不足`,
            meta: '需要及时补货',
            time: '实时',
            read: false,
            statusText: '紧急',
            statusClass: 'danger',
            iconClass: 'danger',
            iconChar: '库',
            count: lowStockRes.lowStockCount,
          });
        }
      }

      if (this.data.currentTab === 'all' || this.data.currentTab === 'pending') {
        const systemList: any[] = wx.getStorageSync('systemNotifications') || [];
        systemList.forEach((item: any) => {
          if (this.data.currentTab === 'all' || !item.read) {
            messages.push({
              id: 'system_' + item.id,
              type: 'system',
              title: '系统通知',
              desc: item.content || item.desc,
              meta: '知枢系统',
              time: this.formatTime(item.time || item.createdAt),
              read: !!item.read,
              statusText: '公告',
              statusClass: 'info',
              iconClass: 'info',
              iconChar: '系',
              rawData: item,
            });
          }
        });
      }

      const newList = reset ? messages : [...this.data.messageList, ...messages];
      this.setData({
        messageList: newList,
        page: page + 1,
        hasMore: messages.length >= this.data.pageSize,
        loading: false,
        refreshing: false,
      });
      this.calculateTotalUnread();
    } catch (err) {
      console.error('加载消息失败', err);
      this.setData({ loading: false, refreshing: false });
    }
  },

  async loadMoreMessages() {
    await this.loadMessageList(false);
  },

  calculateTotalUnread() {
    const { approvalUnread, inventoryUnread, messageList } = this.data;
    const systemUnread = messageList.filter((m: any) => m.type === 'system' && !m.read).length;
    const total = approvalUnread + inventoryUnread + (systemUnread > 0 ? 1 : 0);
    this.setData({ totalUnread: total, systemUnread });
  },

  onTabChange(e: any) {
    const { tab } = e.currentTarget.dataset;
    if (tab === this.data.currentTab) return;
    this.setData({ currentTab: tab, page: 1, messageList: [], hasMore: true });
    this.loadMessageList(true);
  },

  onMessageTap(e: any) {
    const { id } = e.currentTarget.dataset;
    const msg = this.data.messageList.find((m: any) => m.id === id);
    if (!msg) return;
    if (!msg.read) this.markAsRead(msg);
    switch (msg.type) {
      case 'approval':
        wx.navigateTo({ url: '/pkg-finance/pages/approval/list' });
        break;
      case 'done':
        wx.navigateTo({ url: '/pkg-finance/pages/approval/list?tab=done' });
        break;
      case 'inventory':
        wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
        break;
      case 'system':
        this.setData({ showSystemModal: true, currentSystemMsg: msg });
        break;
    }
  },

  markAsRead(msg: any) {
    const messageList = this.data.messageList.map((m: any) => {
      if (m.id === msg.id) m.read = true;
      return m;
    });
    if (msg.type === 'system' && msg.rawData) {
      const systemList: any[] = wx.getStorageSync('systemNotifications') || [];
      const index = systemList.findIndex((s: any) => s.id === msg.rawData.id);
      if (index > -1) {
        systemList[index].read = true;
        wx.setStorageSync('systemNotifications', systemList);
      }
    }
    this.setData({ messageList });
    this.calculateTotalUnread();
  },

  onMarkAllRead() {
    const messageList = this.data.messageList.map((m: any) => {
      m.read = true;
      return m;
    });
    const systemList: any[] = wx.getStorageSync('systemNotifications') || [];
    systemList.forEach((s: any) => s.read = true);
    wx.setStorageSync('systemNotifications', systemList);
    this.setData({ messageList, systemUnread: 0 });
    this.calculateTotalUnread();
    wx.showToast({ title: '已全部标记为已读', icon: 'success' });
  },

  onCloseSystemModal() {
    this.setData({ showSystemModal: false, currentSystemMsg: null });
  },

  noop() {},

  formatTime(time: string) {
    if (!time) return '';
    const date = new Date(time);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const day = 24 * 60 * 60 * 1000;
    const hour = 60 * 60 * 1000;
    const minute = 60 * 1000;
    if (diff < minute) return '刚刚';
    if (diff < hour) return `${Math.floor(diff / minute)}分钟前`;
    if (diff < day) return `${Math.floor(diff / hour)}小时前`;
    if (diff < 2 * day) return '昨天';
    if (diff < 7 * day) return `${Math.floor(diff / day)}天前`;
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },
});
