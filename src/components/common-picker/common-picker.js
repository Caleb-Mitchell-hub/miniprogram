Component({
    properties: {
        // 是否显示
        show: {
            type: Boolean,
            value: false,
        },
        // 标题
        title: {
            type: String,
            value: '请选择',
        },
        // 选项列表
        options: {
            type: Array,
            value: [],
        },
        // 选中值
        selectedValue: {
            type: String,
            value: '',
        },
        // 选项显示的字段
        labelKey: {
            type: String,
            value: 'name',
        },
        // 选项值的字段
        valueKey: {
            type: String,
            value: 'id',
        },
    },

    data: {
        currentIndex: -1,
    },

    observers: {
        'show, options, selectedValue': function() {
            this.updateSelectedIndex();
        },
    },

    methods: {
        updateSelectedIndex: function() {
            var options = this.data.options;
            var selectedValue = this.data.selectedValue;
            var valueKey = this.data.valueKey;
            var currentIndex = -1;
            for (var i = 0; i < options.length; i++) {
                if (options[i][valueKey] === selectedValue) {
                    currentIndex = i;
                    break;
                }
            }
            this.setData({ currentIndex: currentIndex });
        },

        onSelect: function(e) {
            var index = e.currentTarget.dataset.index;
            this.setData({ currentIndex: index });
        },

        onConfirm: function() {
            var index = this.data.currentIndex;
            if (index === -1) {
                wx.showToast({ title: '请选择', icon: 'none' });
                return;
            }
            var option = this.data.options[index];
            this.triggerEvent('confirm', {
                selected: option,
                index: index,
            });
            this.onClose();
        },

        onClose: function() {
            this.triggerEvent('close');
        },
    },
});