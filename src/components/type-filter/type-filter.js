Component({
    properties: {
        show: {
            type: Boolean,
            value: false,
            observer: function(newVal) {
                if (newVal) {
                    this.loadTypes();
                }
            }
        },
        currentType: {
            type: String,
            value: 'all'
        }
    },

    data: {
        types: [],
        currentType: 'all',
        typeLabels: {
            'all': '全部类型',
            'PURCHASE': '采购',
            'SALES': '销售',
            'STOCK_IN': '入库单',
            'STOCK_OUT': '出库单',
            'TRANSFER': '调拨',
            'RECEIPT': '收款',
            'PAYMENT': '付款',
            'EXPENSE': '报销'
        }
    },

    methods: {
        loadTypes: function() {
            // 与后端 OrderQueryService.getBizTypes 保持一致
            const types = [
                { key: 'all', name: '全部类型' },
                { key: 'PURCHASE', name: '采购订单' },
                { key: 'SALES', name: '销售订单' },
                { key: 'STOCK_IN', name: '入库单' },
                { key: 'STOCK_OUT', name: '出库单' },
                { key: 'TRANSFER', name: '调拨单' },
                { key: 'RECEIPT', name: '收款单' },
                { key: 'PAYMENT', name: '付款单' },
                { key: 'EXPENSE', name: '报销单' }
            ];
            this.setData({ types: types, currentType: this.properties.currentType });
        },

        onSelect: function(e) {
            const type = e.currentTarget.dataset.type;
            this.triggerEvent('select', { type: type });
        },

        onClose: function() {
            this.triggerEvent('close');
        }
    }
});