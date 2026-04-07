# 项目结构

```
miniprogram/
├── project.config.json          # 项目配置（需修改appid）
├── package.json                 # 依赖配置
├── sitemap.json                 # SEO配置
├── README.md                    # 项目说明
└── src/
    ├── app.ts                   # 应用入口
    ├── app.json                 # 全局配置
    │
    ├── assets/                  # 静态资源
    │   └── icons/               # 图标资源
    │       ├── home.png         # 首页图标
    │       ├── product.png      # 商品图标
    │       └── ...              # 更多图标
    │
    ├── components/              # 公共组件
    │
    ├── pages/                   # 页面（17个）
    │   ├── login/               # 登录模块
    │   │   ├── index.ts         # 页面逻辑
    │   │   ├── index.wxml       # 页面结构
    │   │   ├── index.wxss       # 页面样式
    │   │   └── index.json       # 页面配置
    │   │
    │   ├── index/               # 首页/仪表盘
    │   │   ├── index.ts
    │   │   ├── index.wxml
    │   │   ├── index.wxss
    │   │   └── index.json
    │   │
    │   ├── product/             # 商品管理
    │   │   ├── list             # 商品列表
    │   │   ├── detail           # 商品详情
    │   │   └── category         # 商品分类
    │   │
    │   ├── inventory/           # 库存管理
    │   │   └── index            # 库存查询
    │   │
    │   ├── purchase/             # 采购订单
    │   │   ├── list             # 采购订单列表
    │   │   ├── detail           # 订单详情
    │   │   └── create           # 创建订单
    │   │
    │   ├── sales/               # 销售订单
    │   │   ├── list
    │   │   ├── detail
    │   │   └── create
    │   │
    │   ├── customer/             # 客户管理
    │   │   └── list
    │   │
    │   ├── supplier/             # 供应商管理
    │   │   └── list
    │   │
    │   ├── approval/             # 审批中心
    │   │   └── list
    │   │
    │   ├── report/               # 数据报表
    │   │   └── index
    │   │
    │   └── mine/                 # 个人中心
    │       └── index
    │
    ├── services/                # API服务层
    │   └── api.ts               # 接口封装（12个模块）
    │
    ├── stores/                  # 状态管理
    │
    ├── styles/                  # 样式
    │   └── global.css           # 全局样式+CSS变量
    │
    ├── types/                   # TypeScript类型
    │   └── index.ts
    │
    └── utils/                   # 工具函数
        ├── index.ts             # 通用工具
        └── request.ts           # HTTP请求封装
```

---

## 技术栈

| 技术 | 说明 |
|------|------|
| 微信小程序 | 原生开发框架 |
| TypeScript | 类型安全 |
| Vant Weapp | UI组件库 |
| CSS Variables | 全局变量+主题 |

---

## tabBar 配置

| 页面 | 图标 | 路由 |
|------|------|------|
| 首页 | home | /src/pages/index/index |
| 商品 | product | /src/pages/product/list |
| 采购 | purchase | /src/pages/purchase/list |
| 销售 | sales | /src/pages/sales/list |
| 我的 | mine | /src/pages/mine/index |

---

## API 模块（12个）

1. 认证 `/api/auth`
2. 仓库 `/api/warehouse`
3. 商品 `/api/product`
4. 库存 `/api/inventory`
5. 供应商 `/api/supplier`
6. 客户 `/api/customer`
7. 采购订单 `/api/purchase/order`
8. 销售订单 `/api/sales/order`
9. 财务账户 `/api/finance/account`
10. 审批中心 `/api/approval`
11. 报表 `/api/report`
12. 文件上传 `/api/attachment`
