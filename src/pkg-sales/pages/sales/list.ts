/**
 * 销售订单列表页
 */
import { getSalesOrderList, deleteSalesOrder, getCustomerList, getAllWarehouses } from '../../../services/api';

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
        orderNo: '',
        dateLabel: '请选择',
        dateValue: '',
        // 状态列表（与后端状态值对应）
        statusList: ['全部', '草稿', '已提交', '已审批', '已拒绝', '已取消'] as string[],
        statusValues: ['', 'DRAFT', 'CONFIRMED', 'APPROVED', 'REJECTED', 'CANCELLED'] as string[],
        // 客户列表
        customerList: [] as any[],
        customerIndex: 0,
        customerLabel: '全部',
        selectedCustomerId: null as number | null,
        // 仓库列表
        warehouseList: [] as any[],
        warehouseIndex: 0,
        warehouseLabel: '全部',
        selectedWarehouseId: null as number | null,
        // 订单列表
        orderList: [] as any[],
        showFilterPopup: false,
    },

    onLoad() {
        this.loadCustomers();
        this.loadWarehouses();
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

    loadWarehouses() {
        getAllWarehouses().then((res: any) => {
            const list = [{ id: null, warehouseName: '全部' }, ...(res || [])];
            this.setData({ warehouseList: list });
        }).catch((err: any) => {
            console.error('加载仓库失败', err);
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
        const { page, pageSize, statusValue, orderNo, selectedCustomerId, selectedWarehouseId, dateValue } = this.data;

        const params: any = {
            page,
            pageSize,
        };

        if (statusValue) {
            params.status = [statusValue];
        }
        if (orderNo) {
            params.orderNo = orderNo;
        }
        if (selectedCustomerId) {
            params.customerId = selectedCustomerId;
        }
        if (selectedWarehouseId) {
            params.warehouseId = selectedWarehouseId;
        }
        if (dateValue) {
            params.startDate = dateValue;
            params.endDate = dateValue;
        }

        getSalesOrderList(params).then((res: any) => {
            const records = res.records || [];
            const statusNameMap: Record<string, string> = {
                DRAFT: '草稿',
                CONFIRMED: '待审批',
                SUBMITTED: '待审批',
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
            console.error('加载销售订单失败', err);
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

    openFilterPopup() {
        this.setData({ showFilterPopup: !this.data.showFilterPopup });
    },

    closeFilterPopup() {
        this.setData({ showFilterPopup: false });
    },

    onOrderNoInput(e: any) {
        this.setData({ orderNo: e.detail.value });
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

    onWarehouseChange(e: any) {
        const index = e.detail.value;
        const warehouse = this.data.warehouseList[index];
        this.setData({
            warehouseIndex: index,
            warehouseLabel: warehouse.warehouseName,
            selectedWarehouseId: warehouse.id,
        });
    },

    onReset() {
        this.setData({
            statusIndex: 0,
            statusLabel: '全部',
            statusValue: '',
            orderNo: '',
            dateLabel: '请选择',
            dateValue: '',
            customerIndex: 0,
            customerLabel: '全部',
            selectedCustomerId: null,
            warehouseIndex: 0,
            warehouseLabel: '全部',
            selectedWarehouseId: null,
            page: 1,
            orderList: [],
        });
        this.loadOrders();
    },

    onSearch() {
        this.setData({ page: 1, orderList: [], showFilterPopup: false });
        this.loadOrders();
    },

    onOrderTap(e: any) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({ url: '/pkg-sales/pages/sales/detail?id=' + id });
    },

    onEdit(e: any) {
        const id = e.currentTarget.dataset.id;
        const status = e.currentTarget.dataset.status;
        if (status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能编辑', icon: 'none' });
            return;
        }
        wx.navigateTo({ url: '/pkg-sales/pages/sales/create?id=' + id });
    },

    onDelete(e: any) {
        const id = e.currentTarget.dataset.id;
        const status = e.currentTarget.dataset.status;

        if (status !== 'DRAFT') {
            wx.showToast({ title: '只有草稿状态才能删除', icon: 'none' });
            return;
        }

        wx.showModal({
            title: '确认删除',
            content: '确定要删除这笔销售订单吗？删除后不可恢复。',
            success: (res) => {
                if (res.confirm) {
                    wx.showLoading({ title: '删除中...' });
                    deleteSalesOrder(id).then(() => {
                        wx.hideLoading();
                        wx.showToast({ title: '删除成功', icon: 'success' });
                        this.setData({ page: 1, orderList: [] });
                        this.loadOrders();
                    }).catch((err: any) => {
                        wx.hideLoading();
                        wx.showToast({ title: err.message || '删除失败', icon: 'none' });
                    });
                }
            }
        });
    },

    onAdd() {
        wx.navigateTo({ url: '/pkg-sales/pages/sales/create' });
    },
});
