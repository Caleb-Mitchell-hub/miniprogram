# 知枢微信小程序

> 基于微信小程序原生能力与 TypeScript 构建的进销存 / WMS 业务管理前端，覆盖库存、销售、采购、财务、基础资料、审批与 AI 辅助等核心业务场景。

## 项目概览

本项目是“知枢”管理系统的微信小程序端，面向移动端业务操作和查询场景。项目采用主包 + 分包结构组织业务模块，便于控制小程序包体积，并让库存、销售、采购、财务、系统基础资料等业务边界更加清晰。

核心能力包括：

- 登录认证、租户信息、用户角色与按钮级权限管理
- 首页业务概览、消息入口、业务中心与个人中心
- 库存查询、扫码入库、扫码出库、入库单、出库单
- 销售订单、销售退货、应收管理
- 采购订单、采购申请、应付管理
- 收款、付款、转账、审批中心等财务与流程能力
- 客户、供应商、商品、仓库、账户、公司、字典、地区、角色、用户、权限等基础资料管理
- 报表中心与销售、采购、库存、财务报表入口
- AI 助手相关接口与前端服务封装

## 技术栈

| 类型 | 技术 |
| --- | --- |
| 运行平台 | 微信小程序 |
| 开发语言 | TypeScript、JavaScript |
| UI 组件 | Vant Weapp |
| 样式方案 | WXSS、全局主题样式、业务页面样式 |
| 网络请求 | 微信小程序请求 API + 项目封装的 request / api 服务 |
| 架构方式 | 主包 + 分包 |

## 目录结构

```text
miniprogram/
├── docs/                         # 项目设计、联调、接口与使用文档
├── robot/                        # 自动化 / 辅助脚本相关目录
├── src/
│   ├── app.ts                    # 小程序应用入口
│   ├── app.json                  # 页面、分包、窗口、TabBar 配置
│   ├── assets/                   # 图标等静态资源
│   ├── components/               # 公共组件
│   │   ├── ai-assistant/         # AI 助手组件
│   │   ├── approval-panel/       # 审批面板组件
│   │   ├── common-picker/        # 通用选择器
│   │   └── type-filter/          # 类型筛选组件
│   ├── config/
│   │   └── env.ts                # 环境配置统一入口
│   ├── pages/                    # 主包页面
│   ├── pkg-inventory/            # 库存分包
│   ├── pkg-sales/                # 销售分包
│   ├── pkg-purchase/             # 采购分包
│   ├── pkg-finance/              # 财务分包
│   ├── pkg-system/               # 系统 / 基础资料 / 报表分包
│   ├── services/                 # API 与 AI 服务封装
│   ├── styles/                   # 公共样式
│   ├── theme/                    # 主题相关资源
│   ├── types/                    # 全局类型定义
│   └── utils/                    # 请求、缓存、参数、状态、SSE、Toast 等工具
├── package.json
├── project.config.json           # 微信开发者工具项目配置
├── sitemap.json
└── tsconfig.json
```

## 页面与分包

### 主包页面

| 页面 | 路径 | 说明 |
| --- | --- | --- |
| 登录 | `pages/login/index` | 用户登录 |
| 首页 | `pages/index/index` | 系统首页与业务概览 |
| 消息 | `pages/message/index` | 消息入口 |
| 业务 | `pages/business/index` | 业务功能入口 |
| 我的 | `pages/mine/index` | 个人中心 |
| 设置 | `pages/mine/settings` | 个人设置 |
| 编辑资料 | `pages/mine/edit-profile` | 个人资料维护 |
| 修改密码 | `pages/mine/change-password` | 密码修改 |
| 修改手机 | `pages/mine/change-phone` | 手机号修改 |
| 修改邮箱 | `pages/mine/change-email` | 邮箱修改 |
| 主题 | `pages/mine/theme` | 主题设置 |
| 语言 | `pages/mine/language` | 语言设置 |
| 币种 | `pages/mine/currency` | 币种设置 |
| 用户协议 | `pages/mine/agreement` | 协议页面 |
| 隐私政策 | `pages/mine/privacy` | 隐私页面 |

### 业务分包

| 分包 | 主要路径 | 业务范围 |
| --- | --- | --- |
| `pkg-inventory` | `pages/inventory/*`、`pages/inventory/stock-in/*`、`pages/inventory/stock-out/*` | 库存查询、扫码入库、扫码出库、入库单、出库单 |
| `pkg-sales` | `pages/sales/*`、`pages/sales-return/*`、`pages/sales/receivable/index` | 销售订单、销售退货、销售应收 |
| `pkg-purchase` | `pages/purchase/*`、`pages/procurement-request/*`、`pages/purchase/payable/index` | 采购订单、采购申请、采购应付 |
| `pkg-finance` | `pages/finance/*`、`pages/approval/list` | 转账、收款、付款、应收、应付、审批 |
| `pkg-system` | `pages/customer/*`、`pages/supplier/*`、`pages/product/*`、`pages/warehouse/*`、`pages/report/*` 等 | 基础资料、系统配置、调拨、费用、报表、单据配置 |

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置小程序 AppID

打开 `project.config.json`，根据实际小程序账号配置 `appid`。

### 3. 配置后端地址

后端环境统一在 `src/config/env.ts` 中维护：

```ts
export const ENV_CONFIG = {
  DEBUG: true,
  INTERNAL_URL: 'http://172.177.3.43:8093',
  EXTERNAL_URL: 'http://112.74.98.147:8093',
  get baseUrl(): string {
    return this.DEBUG ? this.INTERNAL_URL : this.EXTERNAL_URL;
  },
};
```

说明：

- `DEBUG: true`：使用 `INTERNAL_URL`，适合本地模拟器或同局域网真机调试。
- `DEBUG: false`：使用 `EXTERNAL_URL`，适合公网环境、内网穿透或正式部署环境。
- 不建议在页面、组件或服务文件中重复硬编码接口地址。

### 4. 导入微信开发者工具

1. 打开微信开发者工具。
2. 选择“导入项目”。
3. 项目目录选择当前仓库根目录。
4. 确认 `project.config.json` 中的 AppID。
5. 构建 npm，并预览或真机调试。

## 开发说明

### 全局状态

应用入口位于 `src/app.ts`，主要维护：

- `DEBUG`、`INTERNAL_URL`、`EXTERNAL_URL`、`baseUrl`
- 登录 Token
- 用户信息
- 租户 ID
- 租户管理员 / 系统管理员标识
- 用户权限编码列表

权限判断统一通过全局方法维护，租户管理员默认拥有全部权限。

### 服务层

服务层位于 `src/services`：

- `api.ts` / `api.js`：业务 API 封装
- `ai.ts` / `ai.js`：AI 相关服务封装
- `*.test.js`：部分请求、AI、超时等行为测试脚本

通用请求、缓存、参数处理、状态映射、SSE 与 Toast 等工具位于 `src/utils`。

### TypeScript

项目 TypeScript 配置位于 `tsconfig.json`，主要配置：

- `target: ES2020`
- `module: CommonJS`
- `strict: true`
- `moduleResolution: node`
- `include: src/**/*`

## UI 与设计规范

当前小程序主视觉以绿色企业风为基准：

- 主色：`#10B981`
- 导航栏背景：`#10B981`
- TabBar 选中色：`#10B981`
- 页面风格：浅绿灰背景、白色卡片、圆角、轻阴影、清晰的信息层级

单据类页面需要优先遵循：

- [单据页面 UI 统一设计规范](docs/ORDER_PAGE_UI_STANDARD.md)

该规范以销售订单列表、新增、详情和审批流页面作为基准，约束后续采购、库存、财务、调拨、费用、退货等业务单据页面的主题色、卡片、筛选、列表滚动、状态标签、金额展示和操作区样式。

## 重要文档

| 文档 | 说明 |
| --- | --- |
| [单据页面 UI 统一设计规范](docs/ORDER_PAGE_UI_STANDARD.md) | 后续所有单据页面统一 UI 的基准规范 |
| [分包规范](docs/subpackage-spec.md) | 小程序分包设计与组织说明 |
| [审批流程集成方案](docs/审批流程集成方案.md) | 审批流相关集成方案 |
| [用户手册](docs/用户手册.md) | 面向用户的功能说明 |
| [AI 模块设计方案与接口文档](docs/AI模块设计方案与接口文档.md) | AI 模块设计与接口说明 |
| [AI 后端接口对接文档](docs/AI后端接口对接文档.md) | AI 后端接口对接说明 |

## 依赖

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| `@vant/weapp` | `^1.11.7` | 小程序 UI 组件库 |
| `typescript` | `^6.0.2` | TypeScript 开发与类型检查 |

## 维护约定

- 环境地址只在 `src/config/env.ts` 中维护。
- 涉及单据页面 UI 改造时，优先参考 `docs/ORDER_PAGE_UI_STANDARD.md`。
- 新增业务页面应优先放入对应分包，避免主包持续膨胀。
- 接口字段、权限编码、审批状态等内容应以当前后端和项目服务层为准。
- 修改功能后应进行必要验证，并按项目约定提交 Git。

## License

当前仓库未声明开源许可证。若需要对外发布，请先补充 LICENSE 文件并明确授权范围。
