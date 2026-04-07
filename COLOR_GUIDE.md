# 配色方案

## 设计理念
**莫兰迪色系 + 渐变点缀**，柔和低饱和度，专业沉稳

---

## 主色调

| 用途 | 色值 | 说明 |
|------|------|------|
| 主色 | `#6366F1` | 靛蓝紫（Indigo），沉稳专业 |
| 主色浅 | `#818CF8` | 浅靛蓝 |
| 主色深 | `#4F46E5` | 深靛蓝 |

### 辅助色
| 用途 | 色值 | 说明 |
|------|------|------|
| 成功 | `#10B981` | 翠绿 |
| 警告 | `#F59E0B` | 琥珀 |
| 错误 | `#EF4444` | 红色 |
| 信息 | `#3B82F6` | 蓝色 |

### 中性色
| 用途 | 色值 | 说明 |
|------|------|------|
| 标题文字 | `#1F2937` | 深灰 |
| 正文文字 | `#4B5563` | 中灰 |
| 次要文字 | `#9CA3AF` | 浅灰 |
| 占位符文字 | `#D1D5DB` | 更浅 |
| 分割线 | `#E5E7EB` | 边框灰 |
| 背景 | `#F9FAFB` | 页面底色 |
| 卡片背景 | `#FFFFFF` | 白色 |

---

## 渐变配色（用于首页、登录背景）

| 用途 | 色值 |
|------|------|
| 登录背景 | `linear-gradient(135deg, #667EEA 0%, #764BA2 100%)` |
| 首页顶部 | `linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)` |
| 按钮悬停 | `linear-gradient(135deg, #818CF8 0%, #A78BFA 100%)` |

---

## 功能色对应

| 功能 | 背景色 | 文字色 | 使用场景 |
|------|--------|--------|----------|
| 待审批 | `#FEF3C7` | `#D97706` | 琥珀色，待处理 |
| 已通过 | `#D1FAE5` | `#059669` | 绿色，已完成 |
| 已拒绝 | `#FEE2E2` | `#DC2626` | 红色，已拒绝 |
| 草稿 | `#F3F4F6` | `#6B7280` | 灰色，草稿状态 |
| 已完成 | `#E0E7FF` | `#4F46E5` | 靛蓝色，已完成 |

---

## 订单状态色

| 状态 | 背景色 | 文字色 |
|------|--------|--------|
| DRAFT（草稿）| `#F3F4F6` | `#6B7280` |
| CONFIRMED（已提交）| `#FEF3C7` | `#D97706` |
| APPROVED（已审批）| `#D1FAE5` | `#059669` |
| REJECTED（已拒绝）| `#FEE2E2` | `#DC2626` |
| CANCELLED（已取消）| `#F3F4F6` | `#9CA3AF` |

---

## 按钮样式

### 主要按钮
```css
background: #6366F1;
color: #FFFFFF;
border-radius: 12rpx;
```

### 次要按钮
```css
background: #F3F4F6;
color: #4B5563;
border: 1rpx solid #E5E7EB;
border-radius: 12rpx;
```

### 危险按钮
```css
background: #EF4444;
color: #FFFFFF;
border-radius: 12rpx;
```

---

## 卡片样式

```css
background: #FFFFFF;
border-radius: 16rpx;
box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
padding: 32rpx;
```

---

## 文字大小规范

| 用途 | 字号 | 字重 | 颜色 |
|------|------|------|------|
| 页面大标题 | 40rpx | 600 | #1F2937 |
| 卡片标题 | 32rpx | 600 | #1F2937 |
| 列表标题 | 30rpx | 500 | #1F2937 |
| 正文 | 28rpx | 400 | #4B5563 |
| 辅助文字 | 24rpx | 400 | #9CA3AF |
| 标签文字 | 22rpx | 500 | - |

---

## 图标规范

### 风格
- 线性图标风格（Stroke）
- 图标大小：40rpx × 40rpx（常用）
- 图标颜色跟随功能或中性灰

### 图标列表（需准备）
| 功能 | 图标名称 |
|------|----------|
| 首页 | home |
| 库存 | inventory/stock |
| 采购 | purchase/cart |
| 销售 | sales/money |
| 审批 | approval/check |
| 我的 | user/profile |
| 商品 | product/box |
| 供应商 | supplier/company |
| 客户 | customer/person |
| 报表 | report/chart |
| 设置 | settings |
| 添加 | add |
| 编辑 | edit/pencil |
| 删除 | delete/trash |
| 搜索 | search |
| 筛选 | filter |
| 返回 | arrow-left |
| 更多 | more |
| 核销 | check-circle |
| 拒绝 | close-circle |
