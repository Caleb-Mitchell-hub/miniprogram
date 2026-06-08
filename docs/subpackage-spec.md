# 小程序分包规格（v1）

> **生效日期**：2026-06-08
> **作用范围**：本仓库 `miniprogram/src/`
> **目标**：解决主包 2M 上限，5.6M → 主包 1.7M / 子包 0.4-1.2M
> **执行基线**：销售退货 5 bug 修复完成后的版本

---

## 1. 主包范围（保留在 `src/pages/`）

主包体积硬上限 **2MB**。只放启动必需的页面。

| 分类 | 页面 | 理由 |
|---|---|---|
| tabBar | `pages/index/index` | 启动首屏 |
| tabBar | `pages/message/index` | 启动首屏 |
| tabBar | `pages/business/index` | 启动首屏 |
| 公共 | `pages/login/index` | 启动首屏 |
| 我的 | `pages/mine/index` | 首页常驻入口 |
| 我的 | `pages/mine/settings` | 我-设置入口 |
| 我的 | `pages/mine/edit-profile` | 编辑资料 |
| 我的 | `pages/mine/change-password` | 修改密码 |
| 我的 | `pages/mine/change-phone` | 改手机号 |
| 我的 | `pages/mine/change-email` | 改邮箱 |
| 我的 | `pages/mine/theme` | 主题 |
| 我的 | `pages/mine/language` | 语言 |
| 我的 | `pages/mine/currency` | 货币 |
| 我的 | `pages/mine/agreement` | 用户协议 |
| 我的 | `pages/mine/privacy` | 隐私政策 |

主包配套：
- `app.js / app.json / app.wxss / app.ts`
- `assets/`（图标资源）
- `services/api.js`（所有页面都引用，必须在主包）
- `utils/`
- `components/`（通用组件）
- `styles/`
- `theme/`
- `types/`
- `miniprogram_npm/`（Vant 整包，Vant 实际只在 5 个页面被使用，但保留在主包以保证不破坏现有 `usingComponents` 引用；按需裁剪作为后续优化项）

---

## 2. 子包范围

### pkg-inventory（库存域）

```
src/pkg-inventory/pages/
  inventory/
    index
    scan-in/index
    scan-out/index
    stock-in/{list, detail/detail, create/create}
    stock-out/{list, detail/detail, create/create}
```

### pkg-sales（销售域）

```
src/pkg-sales/pages/
  sales/{list, detail, create}
  sales-return/{list, detail, create}
```

### pkg-purchase（采购域）

```
src/pkg-purchase/pages/
  purchase/{list, detail, create, payable/index}
  procurement-request/{list, detail, create}
```

### pkg-finance（财务域）

```
src/pkg-finance/pages/
  finance/
    transfer/{index, create, detail/detail}
    receivable/{index, detail}
    payable/{index, detail}
    payment/{index, detail}
    payment-order/detail/detail
    receipt/{index, detail}
    receipt-order/detail/detail
  approval/list
```

### pkg-system（基础数据 / 系统 / 报告）

```
src/pkg-system/pages/
  warehouse/{list, create/create}
  account/{list, create/create}
  customer/{list, class/list, create/create}
  supplier/{list, create/create}
  product/{list, detail, category/list, search}
  company/list
  basic-data/index
  system/dict/list
  transfer/{list, detail/detail, create}
  expense/{list, detail/detail, create}
  report/{center, sales, purchase, inventory, finance}
  document-config/index
```

---

## 3. `app.json` 拆分规则

### 3.1 `pages` 字段
只保留主包页面（见 §1）。

### 3.2 `subpackages` 字段
新增 5 个子包配置：
```json
{
  "subpackages": [
    { "root": "pkg-inventory", "pages": ["pages/inventory/index", ...] },
    { "root": "pkg-sales", "pages": ["pages/sales/list", ...] },
    { "root": "pkg-purchase", "pages": ["pages/purchase/list", ...] },
    { "root": "pkg-finance", "pages": ["pages/finance/transfer/index", ...] },
    { "root": "pkg-system", "pages": ["pages/warehouse/list", ...] }
  ]
}
```
- 路径以 `pages/...` 开头（不包含子包根目录名）
- 完整页面路径 = `子包 root` + `子包 pages 数组项`

### 3.3 不使用 `preloadRule`
预下载规则不在 v1 范围内，避免引入额外复杂度。

### 3.4 不使用 `independent` 字段
5 个子包都是普通子包，不做独立分包。

---

## 4. 跳转路径规则（关键）

### 4.1 子包页面跳转必须带子包前缀

```javascript
// 错误
wx.navigateTo({ url: '/pages/sales/list' })

// 正确
wx.navigateTo({ url: '/pkg-sales/pages/sales/list' })
```

### 4.2 tabBar 页面跳转（`switchTab`）

```javascript
wx.switchTab({ url: '/pages/business/index' })
```

tabBar 页面不写子包前缀。

### 4.3 主包页面跳转子包页面

```javascript
// 主包页面（如 mine/index）跳到销售列表
wx.navigateTo({ url: '/pkg-sales/pages/sales/list' })
```

**允许**：主包页面引用子包页面路径。

### 4.4 子包页面跳转主包页面

```javascript
// pkg-sales/pages/sales/list 跳回首页
wx.switchTab({ url: '/pages/index/index' })
```

**允许**：子包页面引用主包页面（`switchTab`/`redirectTo` 到主包 tabBar 页面都 OK）。

### 4.5 `getCurrentPages()` 路径识别

用于获取页面栈时，返回的页面路径**已带子包前缀**：

```javascript
const pages = getCurrentPages()
const currentPage = pages[pages.length - 1]
// currentPage.route 可能是 "pkg-sales/pages/sales/list"
```

`__route__` 同理。

### 4.6 受影响的工具函数
需要逐文件扫描的 API：
- `wx.navigateTo`
- `wx.redirectTo`
- `wx.reLaunch`
- `wx.switchTab`（只改 tabBar 页面，路径不变）
- `wx.navigateBack`（delta 不需要改）

---

## 5. Vant 组件使用（v1 不动）

Vant 当前 5 个页面使用 8 个组件：

| 页面 | 使用组件 |
|---|---|
| `pages/document-config/index` | icon, cell, cell-group, picker, switch, dialog, toast |
| `pages/inventory/index` | popup |
| `pages/product/detail` | icon, cell, cell-group, picker |
| `pages/product/category` | icon |
| `pages/procurement-request/create` | popup, datetime-picker |

**v1 规则**：
- 不裁剪 Vant，构建产物保留全量
- 跨子包引用 Vant 组件时，微信开发者工具会自动处理
- v2 优化项：从 `@vant/weapp` 中删除未使用的组件（预期可削减 2-3M）

---

## 6. 禁止做的事

- ❌ 把主包页面移到子包后，原路径仍可访问（已无 `pages` 字段，路径立即失效）
- ❌ 子包之间直接互相 `navigateTo` 跳转（不禁止，但建议统一通过主包 tabBar 中转）
- ❌ 在主包 `pages/` 下新增子包业务页面（必须按归属写到对应子包）
- ❌ 修改 `project.config.json` 的 `miniprogramRoot`（保持 `src/`）
- ❌ 修改 `services/api.js`（API 入口必须在主包）

---

## 7. 新增页面归属判断流程

新加一个页面时，按以下顺序判断：

```
1. 是否 tabBar 页面？ → 主包 src/pages/<name>/<name>
2. 是否 mine（我的）？ → 主包 src/pages/mine/<name>
3. 是否登录页？ → 主包 src/pages/login/<name>
4. 是否库存相关？ → pkg-inventory
5. 是否销售/销售退货？ → pkg-sales
6. 是否采购/采购申请？ → pkg-purchase
7. 是否财务（收付款/应收应付/转账/审批）？ → pkg-finance
8. 其他（基础数据/系统/报告/单据配置）？ → pkg-system
```

不确定时，**先问**，不要猜。

---

## 8. 执行记录

| 日期 | 改动 | commit |
|---|---|---|
| 2026-06-08 | 落档 v1 规格 | (本次) |
| 2026-06-08 | 物理移动 + 改 app.json + 改跳转 | (后续) |
