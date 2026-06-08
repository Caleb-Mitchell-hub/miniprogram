/**
 * 销售退货单列表页
 */
import { getSalesReturnList, getCustomerList } from '../../../services/api';

Page({
    data: {
        // 分页
        page: 1,
        pageSize: 10,
        total: 0,
        loading: false,
        refreshing: false,
        // 搜索条件
        statusIndex: 0,
        statusLabel: '全部',
        statusValue: '',
        returnNo: '',
        dateLabel: '请选择',
        dateValue: '',
        // 状态列表（与后端状态值对应，5 状态）
        statusList: ['全部', '草稿', '待审批', '已审批', '已驳回', '已取消'] as string[],
        statusValues: ['', 'DRAFT', 'CONFIRMED', 'APPROVED', 'REJECTED', 'CANCELLED'] as string[],
        // 客户列表
        customerList: [] as any[],
        customerIndex: 0,
        customerLabel: '全部',
        selectedCustomerId: null as number | null,
        // 退货单列表
        orderList: [] as any[],
    },

    onLoad() {
        this.loadCustomers();
        this.loadOrders();
    },

    loadCustomers() {
        getCustomerList({ page: 1, pageSize: 100 }).then((res: any) => {
            const list = [{ id: null, customerName: '全部' }, ...(res.records || [])];
            this.setData({ customerList: list });
        }).catch((err: any) => {
            console.error('加载客户失败', err);
        });
    },

    onShow() {
        const pages = getCurrentPages();
        if (pages.length > 1) {
            const prevPage = pages[pages.length - 2] as any;
            if (prevPage && prevPage.data.needRefresh) {
                this.setData({ page: 1, orderList: [] });
                this.loadOrders();
                prevPage.data.needRefresh = false;
            }
        }
    },

    onPullDownRefresh() {
        this.setData({ page: 1, orderList: [], refreshing: true });
        this.loadOrders();
    },

    onReachBottom() {
        if (this.data.loading || this.data.orderList.length >= this.data.total) {
            return;
        }
        this.setData({ page: this.data.page + 1 });
        this.loadOrders();
    },

    loadOrders() {
        this.setData({ loading: true });
        const { page, pageSize, statusValue, returnNo, selectedCustomerId, dateValue } = this.data;

        const params: any = { page, pageSize };
        if (statusValue) params.status = statusValue;
        if (returnNo) params.returnNo = returnNo;
        if (selectedCustomerId) params.customerId = selectedCustomerId;
        if (dateValue) {
            params.startDate = dateValue;
            params.endDate = dateValue;
        }

        getSalesReturnList(params).then((res: any) => {
            const records = res.records || [];
            const statusNameMap: Record<string, string> = {
                DRAFT: '草稿',
                CONFIRMED: '待审批',
                APPROVED: '已审批',
                REJECTED: '已驳回',
                CANCELLED: '已取消',
            };
            const list = records.map((item: any) => ({
                ...item,
                totalAmount: item.totalAmount ? Number(item.totalAmount).toLocaleString('zh-CN') : '0',
                statusName: item.statusName || statusNameMap[item.status] || item.status || '',
            }));

            const orderList = page === 1 ? list : [...this.data.orderList, ...list];
            this.setData({
                orderList,
                total: res.total || 0,
                loading: false,
                refreshing: false,
            });
        }).catch((err: any) => {
            console.error('加载销售退货单失败', err);
            this.setData({ loading: false, refreshing: false });
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onStatusChange(e: any) {
        const index = e.detail.value;
        this.setData({
            statusIndex: index,
            statusLabel: this.data.statusList[index],
            statusValue: this.data.statusValues[index],
        });
    },

    onReturnNoInput(e: any) {
        this.setData({ returnNo: e.detail.value });
    },

    onDateChange(e: any) {
        this.setData({
            dateLabel: e.detail.value || '请选择',
            dateValue: e.detail.value,
        });
    },

    onCustomerChange(e: any) {
        const index = e.detail.value;
        const customer = this.data.customerList[index];
        this.setData({
            customerIndex: index,
            customerLabel: customer.customerName,
            selectedCustomerId: customer.id,
        });
    },

    onReset() {
        this.setData({
            statusIndex: 0,
            statusLabel: '全部',
            statusValue: '',
            returnNo: '',
            dateLabel: '请选择',
            dateValue: '',
            customerIndex: 0,
            customerLabel: '全部',
            selectedCustomerId: null,
            page: 1,
            orderList: [],
        });
        this.loadOrders();
    },

    onSearch() {
        this.setData({ page: 1, orderList: [] });
        this.loadOrders();
    },

    onItemTap(e: any) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-sales/pages/sales-return/detail?id=' + id });
    },

    onAdd() {
        wx.navigateTo({ url: '/pkg-sales/pages/sales-return/create' });
    },
});
