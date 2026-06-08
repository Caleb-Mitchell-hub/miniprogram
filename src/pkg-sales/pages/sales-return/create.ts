/**
 * 申请销售退货页
 * 入口：
 *   1. 业务中心 → 销售退货 → 选择销售订单
 *   2. 销售订单详情（APPROVED 状态）→ 申请退货（带 salesOrderId 参数）
 */
import {
  getReturnableSalesItems,
  createSalesReturn,
  submitSalesReturn,
  getAllWarehouses,
} from '../../services/api';

interface ReturnItem {
  skuId: number;
  skuCode: string;
  skuName: string;
  unit: string;
  originalQuantity: number;
  returnedQuantity: number;
  availableQuantity: number;
  unitPrice: number;
  quantity: number;
}

Page({
    data: {
        salesOrderId: null as number | null,
        // 基本信息
        currentUser: '',
        currentDate: '',
        // 表单
        form: {
            salesOrderNo: '',
            customerName: '',
            warehouseId: null as number | null,
            warehouseName: '',
            returnDate: '',
            returnReason: '',
        } as any,
        // 仓库
        warehouses: [] as any[],
        showWarehousePicker: false,
        warehouseIndex: 0,
        // 退货明细
        items: [] as ReturnItem[],
        // 总金额
        totalAmount: '0.00',
        submitting: false,
    },

    onLoad(options: any) {
        const app = getApp();
        const userInfo = app.globalData.userInfo;
        this.setData({
            currentUser: userInfo?.realName || userInfo?.username || '未知',
            currentDate: new Date().toISOString().split('T')[0],
            'form.returnDate': new Date().toISOString().split('T')[0],
        });

        // 加载仓库列表
        this.loadWarehouses();

        // 入口 2：来自销售订单详情
        if (options.salesOrderId) {
            this.setData({ salesOrderId: Number(options.salesOrderId) });
            this.loadSalesOrderInfo(Number(options.salesOrderId));
        }
    },

    loadWarehouses() {
        getAllWarehouses().then((res: any) => {
            const list = Array.isArray(res) ? res : (res.records || []);
            this.setData({ warehouses: list });
        }).catch((err: any) => {
            console.error('加载仓库失败', err);
        });
    },

    loadSalesOrderInfo(salesOrderId: number) {
        wx.showLoading({ title: '加载中...' });
        getReturnableSalesItems(salesOrderId).then((res: any) => {
            wx.hideLoading();
            const items: ReturnItem[] = (res.items || []).map((it: any) => ({
                ...it,
                quantity: 0,
            }));
            this.setData({
                'form.salesOrderNo': res.salesOrderNo || '',
                'form.customerName': res.customerName || '',
                items,
                totalAmount: '0.00',
            });
        }).catch((err: any) => {
            wx.hideLoading();
            console.error('加载销售订单失败', err);
            wx.showToast({ title: err.message || '加载失败', icon: 'none' });
        });
    },

    onPickWarehouse() {
        const { warehouses } = this.data;
        if (!warehouses.length) {
            wx.showToast({ title: '暂无仓库', icon: 'none' });
            return;
        }
        const itemList = warehouses.map((w: any) => w.warehouseName);
        wx.showActionSheet({
            itemList,
            success: (res) => {
                const warehouse = warehouses[res.tapIndex];
                this.setData({
                    'form.warehouseId': warehouse.id,
                    'form.warehouseName': warehouse.warehouseName,
                });
            },
        });
    },

    onPickDate() {
        // 简化：使用 picker 弹日期
        // 实际可用 van-picker 或自定义组件
        const that = this;
        wx.showModal({
            title: '选择退货日期',
            content: '当前使用今日日期。如需调整，请使用更完善的日期选择器。',
            confirmText: '使用今日',
            cancelText: '取消',
            success: (res) => {
                if (res.confirm) {
                    that.setData({ 'form.returnDate': new Date().toISOString().split('T')[0] });
                }
            },
        });
    },

    onReasonInput(e: any) {
        this.setData({ 'form.returnReason': e.detail.value });
    },

    onQtyInput(e: any) {
        const skuId = e.currentTarget.dataset.skuId;
        const val = e.detail.value;
        const items = this.data.items.map((it) => {
            if (it.skuId === skuId) {
                let qty = parseFloat(val) || 0;
                if (qty < 0) qty = 0;
                if (qty > it.availableQuantity) qty = it.availableQuantity;
                return { ...it, quantity: qty };
            }
            return it;
        });
        this.recalcTotal(items);
    },

    recalcTotal(items: ReturnItem[]) {
        const total = items.reduce((sum, it) => sum + (it.quantity || 0) * (it.unitPrice || 0), 0);
        this.setData({
            items,
            totalAmount: total.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        });
    },

    validate(): string | null {
        const f = this.data.form;
        if (!this.data.salesOrderId) return '请先选择销售订单';
        if (!f.warehouseId) return '请选择退货仓库';
        if (!f.returnDate) return '请选择退货日期';
        const validItems = this.data.items.filter((it) => it.quantity > 0);
        if (validItems.length === 0) return '请至少选择一件退货商品';
        return null;
    },

    buildPayload() {
        return {
            salesOrderId: this.data.salesOrderId,
            warehouseId: this.data.form.warehouseId,
            returnDate: this.data.form.returnDate,
            returnReason: this.data.form.returnReason,
            items: this.data.items
                .filter((it) => it.quantity > 0)
                .map((it) => ({
                    skuId: it.skuId,
                    quantity: it.quantity,
                    unitPrice: it.unitPrice,
                })),
        };
    },

    doSave(submitAfterSave: boolean) {
        const err = this.validate();
        if (err) {
            wx.showToast({ title: err, icon: 'none' });
            return;
        }
        this.setData({ submitting: true });
        wx.showLoading({ title: '保存中...' });
        createSalesReturn(this.buildPayload()).then((res: any) => {
            const id = res.id || res;
            if (submitAfterSave) {
                return submitSalesReturn(id).then(() => id);
            }
            return id;
        }).then((id) => {
            wx.hideLoading();
            wx.showToast({ title: submitAfterSave ? '提交成功' : '保存成功', icon: 'success' });
            // 通知列表页刷新
            const pages = getCurrentPages();
            if (pages.length > 1) {
                const prevPage = pages[pages.length - 2] as any;
                if (prevPage) prevPage.setData({ needRefresh: true });
            }
            setTimeout(() => {
                wx.redirectTo({ url: '/pkg-sales/pages/sales-return/detail?id=' + id });
            }, 800);
        }).catch((err: any) => {
            wx.hideLoading();
            this.setData({ submitting: false });
            console.error('保存失败', err);
            wx.showToast({ title: err.message || '保存失败', icon: 'none' });
        });
    },

    onSaveDraft() {
        if (this.data.submitting) return;
        this.doSave(false);
    },

    onSubmit() {
        if (this.data.submitting) return;
        this.doSave(true);
    },
});
