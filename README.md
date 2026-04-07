# WMS进销存小程序

> 基于微信小程序的进销存管理系统 - 制单审批为核心

## 技术栈

- 微信小程序原生开发
- TypeScript 类型安全
- Vant Weapp UI 组件库
- CSS Variables 全局变量

## 目录结构

```
miniprogram/
├── src/
│   ├── app.ts                 # 应用入口
│   ├── app.json               # 全局配置
│   ├── assets/
│   │   └── icons/            # 图标资源（需下载）
│   ├── components/           # 公共组件
│   ├── pages/               # 页面（15个）
│   │   ├── login/           # 登录
│   │   ├── index/           # 首页
│   │   ├── inventory/       # 库存
│   │   ├── purchase/        # 采购订单
│   │   ├── sales/           # 销售订单
│   │   ├── approval/        # 审批中心
│   │   ├── mine/            # 个人中心
│   │   ├── product/         # 商品查询
│   │   ├── supplier/        # 供应商
│   │   ├── customer/        # 客户
│   │   └── report/          # 报表中心
│   ├── services/            # API服务
│   ├── styles/             # 样式
│   ├── types/              # 类型定义
│   └── utils/              # 工具函数
├── project.config.json
└── package.json
```

## 快速开始

### 1. 配置 AppID

编辑 `project.config.json`，将 `appid` 替换为你的小程序 AppID。

### 2. 配置 API 地址

编辑 `src/app.ts`，修改 `globalData.baseUrl` 为实际 API 地址：

```typescript
globalData: {
  baseUrl: 'https://你的API地址/api',
  // ...
}
```

### 3. 下载图标

从 iconfont 下载所需图标，放入 `src/assets/icons/` 目录。

### 4. 安装依赖

```bash
npm install
```

### 5. 导入微信开发者工具

1. 打开微信开发者工具
2. 导入项目，选择 `miniprogram` 目录
3. 填写 AppID
4. 完成

## 页面清单

| 页面 | 路由 | 说明 |
|------|------|------|
| 登录 | `/src/pages/login/index` | 用户登录 |
| 首页 | `/src/pages/index/index` | 审批概览+快捷入口 |
| 库存 | `/src/pages/inventory/index` | 库存查询 |
| 采购列表 | `/src/pages/purchase/list` | 采购订单列表 |
| 采购详情 | `/src/pages/purchase/detail` | 订单详情+审批 |
| 创建采购 | `/src/pages/purchase/create` | 新建采购单 |
| 销售列表 | `/src/pages/sales/list` | 销售订单列表 |
| 销售详情 | `/src/pages/sales/detail` | 订单详情+审批 |
| 创建销售 | `/src/pages/sales/create` | 新建销售单 |
| 审批中心 | `/src/pages/approval/list` | 待审批/已审批 |
| 我的 | `/src/pages/mine/index` | 个人中心 |
| 商品查询 | `/src/pages/product/search` | 商品搜索 |
| 供应商 | `/src/pages/supplier/list` | 供应商列表 |
| 客户 | `/src/pages/customer/list` | 客户列表 |
| 报表中心 | `/src/pages/report/index` | 报表入口 |

## API 接口

所有接口均与后端 API 文档一致，包括：
- 认证 `/api/auth`
- 仓库 `/api/warehouse`
- 商品 `/api/product`
- 库存 `/api/inventory`
- 供应商 `/api/supplier`
- 客户 `/api/customer`
- 采购订单 `/api/purchase/order`
- 销售订单 `/api/sales/order`
- 财务 `/api/finance/account`
- 审批 `/api/approval`
- 报表 `/api/report`

## 设计规范

- 主色调：#6366F1（靛蓝紫）
- 配色：莫兰迪色系
- 图标：线性风格矢量图标
- 布局：卡片式设计，圆角轻微阴影
