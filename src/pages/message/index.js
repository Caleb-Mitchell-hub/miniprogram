/**
 * 消息中心页面
 * 显示待审批、库存预警、已完成订单、系统通知
 */
const api = require('../../services/api');

Page({
  data: {
    // 当前tab: all-全部, pending-待处理, done-已处理
    currentTab: 'all',

    // 统计
    approvalUnread: 0,    // 待审批
    inventoryUnread: 0,   // 库存预警
    completeUnread: 0,    // 已完成
    systemUnread: 0,      // 系统通知未读
    totalUnread: 0,       // 总未读

    // 消息列表（合并所有类型）
    messageList: [],

    // 库存预警详情
    lowStockItems: [],

    // 分页
    page: 1,
    pageSize: 20,
    hasMore: true,
    loading: false,
    refreshing: false,
    loadError: false,

    // 系统通知弹窗
    showSystemModal: false,
    currentSystemMsg: null,
  },

  onLoad() {
    this.loadAllData();
  },

  onShow() {
    // 从其他页面返回时刷新数据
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

  // 加载所有数据
  async loadAllData() {
    await this.refreshStats();
    await this.loadMessageList(true);
  },

  // 刷新统计数据
  async refreshStats() {
    try {
      // 并行获取各模块的统计数据
      const [approvalRes, dashboardRes, doneRes] = await Promise.all([
        api.getPendingApprovals({ page: 1, pageSize: 1 }).catch(() => ({ total: 0 })),
        api.getDashboardStats().catch(() => ({ lowStockCount: 0 })),
        api.getApprovedApprovals({ page: 1, pageSize: 1 }).catch(() => ({ total: 0 })),
      ]);

      this.setData({
        approvalUnread: approvalRes.total || 0,
        inventoryUnread: dashboardRes.lowStockCount || 0,
        completeUnread: doneRes.total || 0,
      });
      this.calculateTotalUnread();
    } catch (err) {
      console.error('刷新统计失败', err);
    }
  },

  // 加载消息列表
  async loadMessageList(reset = false) {
    if (this.data.loading) return;
    this.setData({ loading: true, loadError: false });

    try {
      const page = reset ? 1 : this.data.page;
      const messages = [];

      // 1. 待审批消息
      if (this.data.currentTab === 'all' || this.data.currentTab === 'pending') {
        const approvalRes = await api.getPendingApprovals({
          page,
          pageSize: this.data.pageSize,
        });
        const approvalList = approvalRes.records || [];
        approvalList.forEach(item => {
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

      // 2. 已完成订单消息
      if (this.data.currentTab === 'all' || this.data.currentTab === 'done') {
        const doneRes = await api.getApprovedApprovals({
          page,
          pageSize: this.data.pageSize,
        });
        const doneList = doneRes.records || [];
        doneList.forEach(item => {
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

      // 3. 库存预警消息
      if (this.data.currentTab === 'all' || this.data.currentTab === 'pending') {
        const lowStockRes = await api.getDashboardStats().catch(() => null);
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

      // 4. 系统通知（从本地存储加载）
      if (this.data.currentTab === 'all' || this.data.currentTab === 'pending') {
        const systemList = wx.getStorageSync('systemNotifications') || [];
        systemList.forEach(item => {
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

      // 按时间倒序
      messages.sort((a, b) => {
        if (a.read !== b.read) return a.read ? 1 : -1;
        return 0;
      });

      const newList = reset ? messages : [...this.data.messageList, ...messages];
      this.setData({
        messageList: newList,
        page: page + 1,
        hasMore: messages.length >= this.data.pageSize,
        loading: false,
        refreshing: false,
        loadError: false,
      });

      this.calculateTotalUnread();
    } catch (err) {
      console.error('加载消息失败', err);
      this.setData({ loading: false, refreshing: false, loadError: true });
    }
  },

  // 统计入口
  onApprovalTap() {
    wx.navigateTo({ url: '/pkg-finance/pages/approval/list' });
  },

  onInventoryTap() {
    wx.navigateTo({ url: '/pkg-inventory/pages/inventory/index' });
  },

  onCompleteTap() {
    if (this.data.currentTab !== 'done') {
      this.setData({ currentTab: 'done', page: 1, messageList: [], hasMore: true });
    }
    this.loadMessageList(true);
  },

  onSystemTap() {
    const systemMessage = this.data.messageList.find(item => item.type === 'system');
    if (systemMessage) {
      this.setData({ showSystemModal: true, currentSystemMsg: systemMessage });
      return;
    }
    wx.showToast({ title: '暂无系统通知', icon: 'none' });
  },

  retryLoadMessages() {
    this.setData({ page: 1, messageList: [], hasMore: true, loadError: false });
    this.loadAllData();
  },
  // 加载更多
  async loadMoreMessages() {
    await this.loadMessageList(false);
  },

  // 计算总未读数
  calculateTotalUnread() {
    const { approvalUnread, inventoryUnread, completeUnread, messageList } = this.data;
    const systemUnread = messageList.filter(m => m.type === 'system' && !m.read).length;
    const total = approvalUnread + inventoryUnread + (systemUnread > 0 ? 1 : 0);
    this.setData({ totalUnread: total, systemUnread });
    // 同步底部 tabBar 角标
    getApp().updateMessageBadge(total);
  },

  // 切换tab
  onTabChange(e) {
    const { tab } = e.currentTarget.dataset;
    if (tab === this.data.currentTab) return;
    this.setData({
      currentTab: tab,
      page: 1,
      messageList: [],
      hasMore: true,
    });
    this.loadMessageList(true);
  },

  // 点击消息
  onMessageTap(e) {
    const { id } = e.currentTarget.dataset;
    const msg = this.data.messageList.find(m => m.id === id);
    if (!msg) return;

    // 标记已读
    if (!msg.read) {
      this.markAsRead(msg);
    }

    // 根据类型跳转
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
        this.setData({
          showSystemModal: true,
          currentSystemMsg: msg,
        });
        break;
    }
  },

  // 标记已读
  markAsRead(msg) {
    // 更新消息列表
    const messageList = this.data.messageList.map(m => {
      if (m.id === msg.id) {
        m.read = true;
      }
      return m;
    });

    // 如果是系统通知，更新本地存储
    if (msg.type === 'system' && msg.rawData) {
      const systemList = wx.getStorageSync('systemNotifications') || [];
      const index = systemList.findIndex(s => s.id === msg.rawData.id);
      if (index > -1) {
        systemList[index].read = true;
        wx.setStorageSync('systemNotifications', systemList);
      }
    }

    this.setData({ messageList });
    this.calculateTotalUnread();
  },

  // 全部标记已读
  onMarkAllRead() {
    const messageList = this.data.messageList.map(m => {
      m.read = true;
      return m;
    });

    // 更新系统通知存储
    const systemList = wx.getStorageSync('systemNotifications') || [];
    systemList.forEach(s => s.read = true);
    wx.setStorageSync('systemNotifications', systemList);

    this.setData({ messageList, systemUnread: 0 });
    this.calculateTotalUnread();
    wx.showToast({ title: '已全部标记为已读', icon: 'success' });
  },

  // 关闭系统通知弹窗
  onCloseSystemModal() {
    this.setData({ showSystemModal: false, currentSystemMsg: null });
  },

  // 阻止冒泡
  noop() {},

  // 格式化时间
  formatTime(time) {
    if (!time) return '';
    const date = new Date(time);
    const now = new Date();
    const diff = now - date;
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
