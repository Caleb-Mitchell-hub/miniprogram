# 图标说明

## 需要准备的图标文件

本项目使用 **iconfont 矢量图标**，所有图标均为 PNG 格式（40x40 或 48x48）。

### tabBar 图标（6个，需要 normal + active 两个版本）

| 图标名称 | 用途 | 文件名 |
|---------|------|--------|
| 首页 | tabBar首页 | home.png, home-active.png |
| 库存 | tabBar库存 | inventory.png, inventory-active.png |
| 采购 | tabBar采购 | purchase.png, purchase-active.png |
| 销售 | tabBar销售 | sales.png, sales-active.png |
| 审批 | tabBar审批 | approval.png, approval-active.png |
| 我的 | tabBar我的 | mine.png, mine-active.png |

### 功能图标

| 图标名称 | 用途 | 文件名 |
|---------|------|--------|
| 搜索 | 搜索框 | search.png |
| 添加 | 新建按钮 | add.png |
| 删除 | 删除操作 | delete.png |
| 编辑 | 编辑操作 | edit.png |
| 返回 | 返回按钮 | arrow-left.png |
| 右箭头 | 列表跳转 | arrow-right.png |
| 下箭头 | 下拉选择 | arrow-down.png |
| 用户 | 用户信息 | user.png |
| 电话 | 联系电话 | phone.png |
| 日历 | 日期选择 | calendar.png |
| 仓库 | 仓库图标 | warehouse.png |
| 商品 | 商品图标 | product.png |
| 客户 | 客户图标 | customer.png |
| 报表 | 报表图标 | report.png |
| 扫一扫 | 扫码 | scan.png |
| 铃铛 | 消息通知 | bell.png |
| 设置 | 系统设置 | settings.png |
| 帮助 | 帮助反馈 | help.png |
| 提示 | 提示信息 | tips.png |
| 资金 | 资金相关 | money.png |
| 选中 | 选中确认 | check-circle.png |
| 拒绝 | 拒绝操作 | close-circle.png |
| 空状态 | 空数据 | empty.png |
| 默认头像 | 头像占位 | avatar-default.png |
| 图片占位 | 图片占位 | image-placeholder.png |

### 图标获取方式

1. **iconfont 官网** (https://www.iconfont.cn/)
   - 搜索需要的图标
   - 下载 PNG 格式
   - 建议尺寸 48x48 或 64x64

2. **推荐图标库**
   - Ant Design Icons
   - FontAwesome
   - Feather Icons

### 图标规范

- 格式：PNG（支持透明）
- 尺寸：40x40 / 48x48 / 64x64
- 颜色：纯色（根据用途选择灰/主色）
- 命名： kebab-case（如 `arrow-right.png`）

### 放置位置

所有图标放在 `src/assets/icons/` 目录下。

---

## 快速生成占位图标（可选）

如果暂时没有图标，可以使用以下命令生成纯色占位图标：

```bash
# 在项目目录下执行
mkdir -p src/assets/icons
# 建议从 iconfont 下载图标文件放入此目录
```
