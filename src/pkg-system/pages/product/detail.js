// pkg-system/pages/product/detail.js
// 商品详情/编辑页 - Material You 风格表单
const api = require('../../../services/api');

const UNIT_OPTIONS = ['个', '台', '箱', '瓶', '袋', '千克', '克', '米', '件', '套', '盒', '包', '升', '毫升'];

function pad2(n) { return n < 10 ? '0' + n : '' + n; }

function genProductCode() {
    const d = new Date();
    return `PROD${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}`;
}

function flattenCategoryTree(tree, level = 0, acc = []) {
    if (!Array.isArray(tree)) return acc;
    for (const node of tree) {
        const label = node.label || node.categoryName || node.name || node.className || `分类${node.id}`;
        acc.push({ id: node.id, label, level });
        if (node.children && node.children.length > 0) {
            flattenCategoryTree(node.children, level + 1, acc);
        }
    }
    return acc;
}

Page({
    data: {
        id: null,
        form: {
            productCode: '',
            productName: '',
            categoryId: null,
            categoryName: '',
            brand: '',
            spec: '',
            unit: '',
            remark: '',
            status: 1,
        },
        categoryTree: [],
        unitOptions: UNIT_OPTIONS,
        categorySheetVisible: false,
        unitSheetVisible: false,
        saving: false,
    },

    onLoad(options) {
        const id = options && options.id ? Number(options.id) : null;
        this.setData({ id });
        this.loadCategoryTree();
        if (id) {
            this.loadProduct(id);
        } else {
            // 新增：自动建议编码
            this.setData({ 'form.productCode': genProductCode() });
        }
    },

    async loadCategoryTree() {
        try {
            const tree = await api.getCategoryTree();
            const flat = flattenCategoryTree(tree);
            this.setData({ categoryTree: flat });
        } catch (err) {
            console.error('Failed to load category tree:', err);
            this.setData({ categoryTree: [] });
        }
    },

    async loadProduct(id) {
        try {
            const product = await api.getProductById(id);
            this.setData({
                form: {
                    productCode: product.productCode || '',
                    productName: product.productName || '',
                    categoryId: product.categoryId || null,
                    categoryName: product.categoryName || '',
                    brand: product.brand || '',
                    spec: product.spec || '',
                    unit: product.unit || '',
                    remark: product.remark || '',
                    status: product.status != null ? product.status : 1,
                },
            });
        } catch (err) {
            console.error('Failed to load product:', err);
            wx.showToast({ title: '加载商品失败', icon: 'none' });
            setTimeout(() => wx.navigateBack(), 1200);
        }
    },

    onFieldInput(e) {
        const { field } = e.currentTarget.dataset;
        const value = e.detail.value;
        this.setData({ [`form.${field}`]: value });
    },

    onPickCategory() {
        this.setData({ categorySheetVisible: true });
    },

    onCloseCategorySheet() {
        this.setData({ categorySheetVisible: false });
    },

    onSelectCategory(e) {
        const { id, name } = e.currentTarget.dataset;
        this.setData({
            'form.categoryId': id,
            'form.categoryName': name,
            categorySheetVisible: false,
        });
    },

    onPickUnit() {
        this.setData({ unitSheetVisible: true });
    },

    onCloseUnitSheet() {
        this.setData({ unitSheetVisible: false });
    },

    onSelectUnit(e) {
        const { unit } = e.currentTarget.dataset;
        this.setData({
            'form.unit': unit,
            unitSheetVisible: false,
        });
    },

    validate() {
        const f = this.data.form;
        if (!f.productCode || !f.productCode.trim()) {
            wx.showToast({ title: '请输入商品编码', icon: 'none' });
            return false;
        }
        if (!f.productName || !f.productName.trim()) {
            wx.showToast({ title: '请输入商品名称', icon: 'none' });
            return false;
        }
        if (!f.categoryId) {
            wx.showToast({ title: '请选择商品分类', icon: 'none' });
            return false;
        }
        if (!f.unit) {
            wx.showToast({ title: '请选择单位', icon: 'none' });
            return false;
        }
        return true;
    },

    async onSave() {
        if (this.data.saving) return;
        if (!this.validate()) return;
        const f = { ...this.data.form };
        // 去掉 categoryName（后端不需要）
        delete f.categoryName;
        this.setData({ saving: true });
        try {
            if (this.data.id) {
                await api.updateProduct(this.data.id, f);
            } else {
                await api.createProduct(f);
            }
            wx.showToast({ title: '保存成功', icon: 'success' });
            setTimeout(() => wx.navigateBack(), 800);
        } catch (err) {
            console.error('Save product failed:', err);
            wx.showToast({ title: (err && err.message) || '保存失败', icon: 'none' });
        } finally {
            this.setData({ saving: false });
        }
    },

    onBack() {
        wx.navigateBack();
    },
});
