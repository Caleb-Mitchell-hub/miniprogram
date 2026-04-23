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
            'PROCUREMENT_REQUEST': '请购单',
            'TRANSFER': '调拨',
            'RECEIPT': '收款',
            'PAYMENT': '付款'
        }
    },

    methods: {
        loadTypes: function() {
            // 固定类型列表，实际项目中可从接口获取
            const types = [
                { key: 'all', name: '全部类型' },
                { key: 'PURCHASE', name: '采购' },
                { key: 'SALES', name: '销售' },
                { key: 'PROCUREMENT_REQUEST', name: '请购单' },
                { key: 'TRANSFER', name: '调拨' },
                { key: 'RECEIPT', name: '收款' },
                { key: 'PAYMENT', name: '付款' }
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