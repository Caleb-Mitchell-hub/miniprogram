/**
 * 销售订单详情页
 */
Page({
  data: {
    orderId: null as number | null,
    order: {
      id: 0, orderNo: '', customerName: '', customerId: 0, orderDate: '',
      totalAmount: 0, discountAmount: 0, status: '', approvalStatus: '', approvalStatusName: '',
      deliveryDate: '', paymentMethod: '', contactName: '', contactPhone: '',
      shippingAddress: '', accountName: '', remark: '',
    } as any,
    items: [] as any[],
    loading: true,
    actionLoading: false,
  },

  onLoad(options: any) {
    const { id } = options;
    if (id) {
      this.setData({ orderId: Number(id) });
      this.loadOrderDetail();
    } else {
      wx.navigateBack();
    }
  },

  loadOrderDetail() {
    const { orderId } = this.data;
    if (!orderId) return;

    this.setData({ loading: true });

    // 根据ID判断审批状态
    let approvalStatus = 'SUBMITTED';
    let approvalStatusName = '已提交';
    
    if (orderId === 2) {
      approvalStatus = 'PENDING';
      approvalStatusName = '审批中';
    } else if (orderId >= 3) {
      approvalStatus = 'APPROVED';
      approvalStatusName = '已审核';
    }

    const mockOrder = {
      id: orderId, orderNo: 'SO20260330001', customerId: 1,
      customerName: '某某商贸公司', orderDate: '2026-03-30',
      totalAmount: 29999, discountAmount: 0, status: 'CONFIRMED',
      approvalStatus: approvalStatus,
      approvalStatusName: approvalStatusName,
      deliveryDate: '2026-04-05',
      paymentMethod: '月结30天', contactName: '王总',
      contactPhone: '13900139000', shippingAddress: '北京市朝阳区',
      accountName: '销售收款户(中国银行)',
      remark: '',
    };

    const mockItems = [
      { id: 1, skuId: 1, skuCode: 'SKU001', productName: 'iPhone 15 Pro', unit: '台', unitPrice: 7999, quantity: 3, amount: 23997 },
      { id: 2, skuId: 2, skuCode: 'SKU002', productName: 'AirPods Pro', unit: '个', unitPrice: 1999, quantity: 3, amount: 5997 },
    ];

    this.setData({ order: mockOrder, items: mockItems, loading: false });
  },

  onBack() {
    wx.navigateBack();
  },

  onSubmit() {
    wx.showToast({ title: '提交审批功能开发中', icon: 'none' });
  },

  onApprove() {
    wx.showToast({ title: '审批通过功能开发中', icon: 'none' });
  },

  onReject() {
    wx.showToast({ title: '审批拒绝功能开发中', icon: 'none' });
  },

  onCancel() {
    wx.showToast({ title: '撤回功能开发中', icon: 'none' });
  },

  onEdit() {
    wx.showToast({ title: '编辑功能开发中', icon: 'none' });
  },
});
