/**
 * 主题配置文件
 * 支持多套UI主题风格
 */

module.exports = {
  // 主题列表
  themes: {
    // 风格1：商务简约风（当前默认）
    business: {
      name: '商务简约风',
      colors: {
        // 主色调
        primary: '#6366F1',        // 主色-紫
        primaryLight: '#818CF8',    // 主色浅
        primaryDark: '#4F46E5',     // 主色深
        
        // 辅助色
        success: '#10B981',          // 成功-绿
        warning: '#F59E0B',          // 警告-橙
        danger: '#EF4444',           // 危险-红
        info: '#3B82F6',            // 信息-蓝
        
        // 中性色
        background: '#F5F6FA',      // 页面背景
        cardBackground: '#FFFFFF',   // 卡片背景
        textPrimary: '#1F2937',      // 主要文字
        textSecondary: '#6B7280',     // 次要文字
        textTertiary: '#9CA3AF',    // 辅助文字
        border: '#E5E7EB',           // 边框色
        
        // 渐变
        gradientStart: '#6366F1',
        gradientEnd: '#818CF8',
      },
      // 圆角
      borderRadius: {
        sm: '12rpx',
        md: '16rpx',
        lg: '20rpx',
        xl: '24rpx',
        round: '50%',
      },
      // 阴影
      shadow: {
        sm: '0 2rpx 8rpx rgba(0, 0, 0, 0.04)',
        md: '0 4rpx 16rpx rgba(0, 0, 0, 0.08)',
        lg: '0 8rpx 32rpx rgba(0, 0, 0, 0.12)',
      },
    },

    // 风格2：高端深色科技风（新增）
    techDark: {
      name: '高端深色科技风',
      colors: {
        // 主色调
        primary: '#00D4AA',        // 主色-科技绿
        primaryLight: '#00F5C4',    // 主色浅
        primaryDark: '#00A888',      // 主色深
        
        // 辅助色
        success: '#00E676',         // 成功-亮绿
        warning: '#FFD600',          // 警告-金黄
        danger: '#FF5252',           // 危险-红
        info: '#448AFF',            // 信息-蓝
        
        // 深色背景色系
        background: '#0D0D0D',       // 页面背景-深黑
        cardBackground: '#1A1A1A',  // 卡片背景
        cardBackgroundLight: '#242424', // 卡片高亮
        surface: '#2D2D2D',          // 表面色
        
        // 中性色（深色模式）
        textPrimary: '#FFFFFF',       // 主要文字-白
        textSecondary: '#B0B0B0',    // 次要文字
        textTertiary: '#707070',    // 辅助文字
        border: '#333333',           // 边框色
        divider: '#2A2A2A',          // 分割线
        
        // 渐变
        gradientStart: '#00D4AA',
        gradientEnd: '#00A888',
        gradientPurple: '#8B5CF6',
        gradientBlue: '#3B82F6',
        
        // 特殊效果
        glass: 'rgba(255, 255, 255, 0.05)',  // 毛玻璃
        glow: 'rgba(0, 212, 170, 0.3)',       // 发光效果
      },
      // 圆角
      borderRadius: {
        sm: '8rpx',
        md: '12rpx',
        lg: '16rpx',
        xl: '20rpx',
        round: '50%',
      },
      // 阴影
      shadow: {
        sm: '0 2rpx 8rpx rgba(0, 0, 0, 0.3)',
        md: '0 4rpx 16rpx rgba(0, 0, 0, 0.4)',
        lg: '0 8rpx 32rpx rgba(0, 0, 0, 0.5)',
        glow: '0 0 20rpx rgba(0, 212, 170, 0.2)', // 发光阴影
      },
      // 深色模式特殊配置
      darkMode: true,
    },

    // 风格3：活力清新风
    fresh: {
      name: '活力清新风',
      colors: {
        // 主色调
        primary: '#3B82F6',        // 主色-天蓝
        primaryLight: '#60A5FA',    // 主色浅
        primaryDark: '#2563EB',     // 主色深
        
        // 辅助色
        success: '#10B981',          // 成功-绿
        warning: '#F59E0B',          // 警告-橙
        danger: '#EF4444',           // 危险-红
        info: '#06B6D4',             // 信息-青
        
        // 中性色
        background: '#F0F9FF',      // 页面背景-淡蓝
        cardBackground: '#FFFFFF',   // 卡片背景
        textPrimary: '#0F172A',      // 主要文字
        textSecondary: '#475569',    // 次要文字
        textTertiary: '#94A3B8',    // 辅助文字
        border: '#E2E8F0',           // 边框色
        
        // 渐变
        gradientStart: '#3B82F6',
        gradientEnd: '#06B6D4',
      },
      borderRadius: {
        sm: '8rpx',
        md: '12rpx',
        lg: '16rpx',
        xl: '24rpx',
        round: '50%',
      },
      shadow: {
        sm: '0 2rpx 8rpx rgba(59, 130, 246, 0.1)',
        md: '0 4rpx 16rpx rgba(59, 130, 246, 0.15)',
        lg: '0 8rpx 32rpx rgba(59, 130, 246, 0.2)',
      },
    },
  },

  // 获取当前主题配置
  getTheme(themeName = 'business') {
    return this.themes[themeName] || this.themes.business;
  },
};
