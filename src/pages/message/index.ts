Page({
  data: {
    messageList: [
      { id: 1, type: 'approval', title: '审批通知', desc: '您有3笔采购订单待审批', time: '刚刚' },
      { id: 2, type: 'inventory', title: '库存预警', desc: '商品A库存不足，当前库存5件', time: '10分钟前' },
      { id: 3, type: 'sales', title: '订单完成', desc: '销售订单SO20260401001已完成出库', time: '1小时前' },
      { id: 4, type: 'system', title: '系统通知', desc: 'WMS进销存系统将于今晚22:00进行维护升级', time: '昨天' },
    ] as any[],
  },

  onMessageTap(e: any) {
    const { id } = e.currentTarget.dataset;
    wx.showToast({ title: '消息详情开发中', icon: 'none' });
  },
});
