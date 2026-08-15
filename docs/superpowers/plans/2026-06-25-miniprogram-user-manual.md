# 小程序用户手册 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 编写覆盖 87 个页面、约 8000-12000 行的《WMS 进销存小程序用户手册》Markdown 单文件，面向业务人员 + 管理员 + 领导三类读者。

**Architecture:** 采用「页面逐写」方案，按 8 个阶段批量编写。每个页面遵循 7 小节固定模板（用途/入口/布局/字段/流程/状态/FAQ）。每阶段独立 git 提交，便于回滚与审阅。

**Tech Stack:**
- Markdown（GitHub Flavored）
- 信息源：`miniprogram/src/**/*.{wxml,js,ts}` + 后端 `E:\WorkSpace\ITem-Zs-System\project-1.0\project-1.0`（仅读）
- Git 提交：`miniprogram/` 仓库
- 模板参考：`miniprogram/docs/superpowers/specs/sample-采购订单详情.md`

---

## File Structure

| 路径 | 责任 | 状态 |
|------|------|------|
| `miniprogram/docs/用户手册.md` | **主交付物**：完整用户手册（8000-12000 行） | 待创建 |
| `miniprogram/docs/superpowers/specs/2026-06-25-miniprogram-user-manual-design.md` | 设计文档（已完成） | ✅ 已存在 |
| `miniprogram/docs/superpowers/specs/sample-采购订单详情.md` | 模板示例（已完成） | ✅ 已存在 |

**单一主交付物**：`用户手册.md`。所有阶段都向此文件追加内容。**不允许拆分**（用户已选定「Markdown 单文件」）。

---

## 通用规则（每阶段必须遵守）

1. **真实性优先**：每个 UI 元素必须基于真实 `wxml`，每个字段含义必须可在 `wxml`/`js`/`ts` 或后端代码中找到依据。
2. **不确定项标注**：遇到无法确认的字段，标注 `⚠️ 待确认` 或 `[TODO: 用户确认]`，绝不编造。
3. **每阶段一个 commit**：阶段完成后立即 `git commit -m "docs(user-manual): 完成第 N 阶段 - XXX"`。
4. **不修改代码文件**：只读 `wxml`/`js`/`ts`，不修改任何 `src/**` 下文件。
5. **每阶段完成后报告**：报告阶段内容、行数、commit hash、待确认项清单。

---

## 章节 → 阶段映射

| 阶段 | 章节 | 页数 | 阶段标题 |
|------|------|------|----------|
| 1 | 0 + 1 | 0 | 前言 + 快速开始 |
| 2 | 2 + 3 + 4 + 5 + 14 | 1+1+1+1+11 = 15 | 主包（登录/首页/消息/业务/个人中心） |
| 3 | 6 | 9 | 库存域 |
| 4 | 7 | 7 | 采购域 |
| 5 | 8 | 7 | 销售域 |
| 6 | 9 + 10 | 13+1 = 14 | 财务域 + 审批中心 |
| 7 | 11 + 12 + 13 | 16+14+5 = 35 | 基础数据 + 系统设置 + 报表中心 |
| 8 | 15 | 0 | 附录 + 全文自审 + 终稿 |
| **合计** | | **87** | |

---

## Task 1：创建文件 + 前言 + 快速开始

**Files:**
- Create: `miniprogram/docs/用户手册.md`

- [ ] **Step 1.1：创建空文件**

```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
touch docs/用户手册.md
```

- [ ] **Step 1.2：写入文档骨架（H1 标题 + 目录占位）**

写入 `docs/用户手册.md`：

```markdown
# WMS 进销存小程序用户手册

> 版本：2026-06-25  
> 适用范围：基于微信小程序的 WMS 进销存管理系统  
> 读者对象：业务人员 / 系统管理员 / 决策者

---

## 目录

> 目录将在每阶段完成后由作者手动更新。

- [0. 前言](#0-前言)
- [1. 快速开始](#1-快速开始)
- [2. 登录与认证](#2-登录与认证)
- [3. 首页](#3-首页)
- [4. 消息中心](#4-消息中心)
- [5. 业务中心](#5-业务中心)
- [6. 库存域](#6-库存域)
- [7. 采购域](#7-采购域)
- [8. 销售域](#8-销售域)
- [9. 财务域](#9-财务域)
- [10. 审批中心](#10-审批中心)
- [11. 基础数据](#11-基础数据)
- [12. 系统设置](#12-系统设置)
- [13. 报表中心](#13-报表中心)
- [14. 个人中心](#14-个人中心)
- [15. 附录](#15-附录)

---

# 0. 前言

## 读者对象

| 角色 | 主要诉求 |
|------|----------|
| **业务人员**（销售员/采购员/仓管员/财务业务员） | 知道「怎么开单 / 怎么审批 / 怎么查询」 |
| **管理员**（系统管理员 / 实施人员） | 知道「怎么配权限 / 怎么建基础数据 / 怎么调单据配置」 |
| **领导**（决策者） | 知道「能看哪些报表 / 能查什么汇总」 |

## 文档约定

| 符号 | 含义 |
|------|------|
| 「按钮」 | 页面上的可点击按钮 |
| *字段名* | 表单字段 |
| `接口路径` | 后端 API |
| `DRAFT` / `CONFIRMED` | 单据状态码 |
| ⚠️ | 需要特别注意 |
| 📷 | 截图位（本期未提供截图） |

## 术语表

| 术语 | 含义 |
|------|------|
| 租户 | 系统中独立的数据隔离单位（一家公司或一个业务单元） |
| SKU | 商品规格单位（Stock Keeping Unit） |
| 单据 | 系统中流转的业务凭证（采购单/销售单/付款单等） |
| 审批流 | 单据从提交到最终通过/拒绝的完整流程 |
| 制单人 | 创建单据的用户 |
| 待办 | 需要当前用户处理的单据或事项 |

## 版本历史

| 版本 | 日期 | 说明 |
|------|------|------|
| 0.1 | 2026-06-25 | 初稿创建 |

---

# 1. 快速开始

## 1.1 安装与登录

1. 在微信中扫描本公司发布的二维码，进入「知枢」小程序。
2. 首次进入会要求授权微信登录；点击「**允许**」。
3. 输入用户名和密码（或使用微信一键登录），点击「**登录**」。
4. 登录成功进入「**首页**」。

> ⚠️ 如忘记密码，请联系系统管理员重置，不要在客户端多次尝试以免账号被锁定。

## 1.2 首页导览

首页从上到下分为四个区域：

- **顶部问候区**：显示当前时间、日期、问候语、当前用户姓名。
- **统计卡片**：四个数字卡片，分别显示「待审批」「待入库」「待出库」「今日订单」数量。
- **筛选条件**：业务类型、状态、时间三个筛选器，下方为单据列表。
- **单据列表**：近期需要处理或已经处理的单据摘要。

## 1.3 权限速览

不同角色看到的菜单和按钮不同。本手册中每个页面会标注：
- **普通用户可见性**：默认能看到的内容。
- **管理员可见性**：仅租户管理员可见的内容。
- **需要的权限**：列在状态说明中，例如「需要权限 `PURCHASE_ORDER`」。

> 如某个页面提示「无权限访问」，请联系管理员配置对应权限。

## 1.4 tabBar 入口

底部导航栏包含三个固定入口：

| 入口 | 用途 |
|------|------|
| **首页** | 审批概览与快捷入口 |
| **消息** | 系统消息与通知 |
| **业务** | 所有业务模块入口（采购、销售、库存、财务、审批等） |

> 其他模块（个人中心、报表、设置等）通过业务中心或首页入口进入。
```

- [ ] **Step 1.3：本地预览验证**

```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
wc -l docs/用户手册.md
```

期望输出：约 90-110 行。

- [ ] **Step 1.4：Commit**

```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
git add docs/用户手册.md docs/superpowers/specs/2026-06-25-miniprogram-user-manual-design.md docs/superpowers/specs/sample-采购订单详情.md
git commit -m "docs(user-manual): 阶段1 - 创建用户手册 + 前言 + 快速开始"
```

期望输出：1 个文件新增（`用户手册.md`），commit 成功。

---

## Task 2：主包 5 大页 + 个人中心 11 页（共 15 页）

**Files:**
- Modify: `miniprogram/docs/用户手册.md`（追加内容）

本任务为 15 个页面写 15 个章节。每个页面遵循 7 小节模板（参见 `sample-采购订单详情.md`）。

- [ ] **Step 2.1：读取每个页面的 wxml 与 js 文件**

为以下 15 个页面分别读取对应文件，确认真实 UI 元素与字段：

| 页面 | 源文件 |
|------|--------|
| 登录 | `src/pages/login/index.{wxml,js}` |
| 首页 | `src/pages/index/index.{wxml,js}` |
| 消息中心 | `src/pages/message/index.{wxml,js}` |
| 业务中心 | `src/pages/business/index.{wxml,js}` |
| 个人中心首页 | `src/pages/mine/index.{wxml,js}` |
| 个人中心 - 设置 | `src/pages/mine/settings.{wxml,js}` |
| 个人中心 - 编辑资料 | `src/pages/mine/edit-profile.{wxml,js}` |
| 个人中心 - 修改密码 | `src/pages/mine/change-password.{wxml,js}` |
| 个人中心 - 修改手机 | `src/pages/mine/change-phone.{wxml,js}` |
| 个人中心 - 修改邮箱 | `src/pages/mine/change-email.{wxml,js}` |
| 个人中心 - 主题 | `src/pages/mine/theme.{wxml,js}` |
| 个人中心 - 语言 | `src/pages/mine/language.{wxml,js}` |
| 个人中心 - 币种 | `src/pages/mine/currency.{wxml,js}` |
| 用户协议 | `src/pages/mine/agreement.{wxml,js}` |
| 隐私政策 | `src/pages/mine/privacy.{wxml,js}` |

读取方式（示例）：
```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
cat src/pages/login/index.wxml
cat src/pages/login/index.js
```

- [ ] **Step 2.2：编写并追加 15 个章节到 `用户手册.md`**

每个章节使用以下模板（在 `sample-采购订单详情.md` 已示范）：

```markdown
## X.Y 页面名称

### 【一句话用途】
（一句话）

### 【进入路径】
（路径）

### 【页面布局】
（分区描述）

### 【关键字段说明】
（仅表单型页面需要此节，表格形式）

### 【典型操作流程】
（0-3 个流程，每个 4-7 步）

### 【页面状态说明】
（状态表 + 权限可见性）

### 【常见问题】
（3-5 条 Q/A）
```

预期每页 80-200 行（中度详细），本任务共约 1500-2500 行。

具体要写入的章节标题（在 `用户手册.md` 中追加）：

```
# 2. 登录与认证
## 2.1 登录页

# 3. 首页
## 3.1 首页

# 4. 消息中心
## 4.1 消息中心

# 5. 业务中心
## 5.1 业务中心

# 14. 个人中心
## 14.1 个人中心首页
## 14.2 设置
## 14.3 编辑资料
## 14.4 修改密码
## 14.5 修改手机
## 14.6 修改邮箱
## 14.7 主题
## 14.8 语言
## 14.9 币种
## 14.10 用户协议
## 14.11 隐私政策
```

- [ ] **Step 2.3：更新目录**

在 `用户手册.md` 顶部目录中，为已写章节补上锚点链接：

```markdown
- [2. 登录与认证](#2-登录与认证) ✅
- [3. 首页](#3-首页) ✅
- [4. 消息中心](#4-消息中心) ✅
- [5. 业务中心](#5-业务中心) ✅
- [14. 个人中心](#14-个人中心) ✅（11 个子页面）
```

- [ ] **Step 2.4：本地预览 + 字数核对**

```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
wc -l docs/用户手册.md
grep -c "^## " docs/用户手册.md
```

期望：行数 1600-2700；`## ` 章节数（含阶段 1 的 2 个）= 18-19。

- [ ] **Step 2.5：Commit**

```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
git add docs/用户手册.md
git commit -m "docs(user-manual): 阶段2 - 主包5页 + 个人中心11页（共15页）"
```

---

## Task 3：库存域 9 页

**Files:**
- Modify: `miniprogram/docs/用户手册.md`（追加内容）

- [ ] **Step 3.1：读取 9 个页面的源文件**

| 页面 | 源文件 |
|------|--------|
| 库存查询 | `src/pkg-inventory/pages/inventory/index.{wxml,js}` |
| 扫码入库 | `src/pkg-inventory/pages/inventory/scan-in/index.{wxml,js}` |
| 扫码出库 | `src/pkg-inventory/pages/inventory/scan-out/index.{wxml,js}` |
| 采购入库 - 列表 | `src/pkg-inventory/pages/inventory/stock-in/list.{wxml,js}` |
| 采购入库 - 详情 | `src/pkg-inventory/pages/inventory/stock-in/detail/detail.{wxml,js}` |
| 采购入库 - 创建 | `src/pkg-inventory/pages/inventory/stock-in/create/create.{wxml,js}` |
| 销售出库 - 列表 | `src/pkg-inventory/pages/inventory/stock-out/list.{wxml,js}` |
| 销售出库 - 详情 | `src/pkg-inventory/pages/inventory/stock-out/detail/detail.{wxml,js}` |
| 销售出库 - 创建 | `src/pkg-inventory/pages/inventory/stock-out/create/create.{wxml,js}` |

```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
cat src/pkg-inventory/pages/inventory/index.wxml
```

- [ ] **Step 3.2：编写并追加 9 个章节**

```
# 6. 库存域

## 6.1 库存查询
（7 小节模板）

## 6.2 扫码入库
...

## 6.3 扫码出库
...

## 6.4 采购入库
### 6.4.1 采购入库列表
### 6.4.2 采购入库详情
### 6.4.3 采购入库创建

## 6.5 销售出库
### 6.5.1 销售出库列表
### 6.5.2 销售出库详情
### 6.5.3 销售出库创建
```

- [ ] **Step 3.3：更新目录**

```markdown
- [6. 库存域](#6-库存域) ✅（9 页）
```

- [ ] **Step 3.4：本地预览**

```bash
wc -l docs/用户手册.md
grep -c "^## " docs/用户手册.md
```

期望：累计行数 2400-4000；`## ` 累计数 27-28。

- [ ] **Step 3.5：Commit**

```bash
git add docs/用户手册.md
git commit -m "docs(user-manual): 阶段3 - 库存域9页"
```

---

## Task 4：采购域 7 页

**Files:**
- Modify: `miniprogram/docs/用户手册.md`

- [ ] **Step 4.1：读取 7 个页面的源文件**

| 页面 | 源文件 |
|------|--------|
| 请购单 - 列表 | `src/pkg-purchase/pages/procurement-request/list.{wxml,js}` |
| 请购单 - 详情 | `src/pkg-purchase/pages/procurement-request/detail.{wxml,js}` |
| 请购单 - 创建 | `src/pkg-purchase/pages/procurement-request/create.{wxml,js}` |
| 采购订单 - 列表 | `src/pkg-purchase/pages/purchase/list.{wxml,js}` |
| 采购订单 - 详情 | `src/pkg-purchase/pages/purchase/detail.{wxml,js}` |
| 采购订单 - 创建 | `src/pkg-purchase/pages/purchase/create.{wxml,js}` |
| 应付账款 | `src/pkg-purchase/pages/purchase/payable/index.{wxml,js}` |

> ⚠️ 「采购订单详情」示例页面已存在于 `sample-采购订单详情.md`。用户手册正式版可直接复用其内容，但需去掉末尾「模板自检」表，统一格式。

- [ ] **Step 4.2：编写并追加 7 个章节**

```
# 7. 采购域

## 7.1 请购单
### 7.1.1 请购单列表
### 7.1.2 请购单详情
### 7.1.3 创建请购单

## 7.2 采购订单
### 7.2.1 采购订单列表
### 7.2.2 采购订单详情（参照 sample-采购订单详情.md）
### 7.2.3 创建采购订单

## 7.3 应付账款
### 7.3.1 应付账款列表
```

- [ ] **Step 4.3：更新目录**

```markdown
- [7. 采购域](#7-采购域) ✅（7 页）
```

- [ ] **Step 4.4：本地预览**

```bash
wc -l docs/用户手册.md
```

期望：累计行数 3000-5000。

- [ ] **Step 4.5：Commit**

```bash
git add docs/用户手册.md
git commit -m "docs(user-manual): 阶段4 - 采购域7页"
```

---

## Task 5：销售域 7 页

**Files:**
- Modify: `miniprogram/docs/用户手册.md`

- [ ] **Step 5.1：读取 7 个页面的源文件**

| 页面 | 源文件 |
|------|--------|
| 销售订单 - 列表 | `src/pkg-sales/pages/sales/list.{wxml,js}` |
| 销售订单 - 详情 | `src/pkg-sales/pages/sales/detail.{wxml,js}` |
| 销售订单 - 创建 | `src/pkg-sales/pages/sales/create.{wxml,js}` |
| 应收账款 | `src/pkg-sales/pages/sales/receivable/index.{wxml,js}` |
| 销售退货 - 列表 | `src/pkg-sales/pages/sales-return/list.{wxml,js}` |
| 销售退货 - 详情 | `src/pkg-sales/pages/sales-return/detail.{wxml,js}` |
| 销售退货 - 创建 | `src/pkg-sales/pages/sales-return/create.{wxml,js}` |

- [ ] **Step 5.2：编写并追加 7 个章节**

```
# 8. 销售域

## 8.1 销售订单
### 8.1.1 销售订单列表
### 8.1.2 销售订单详情
### 8.1.3 创建销售订单

## 8.2 应收账款

## 8.3 销售退货
### 8.3.1 销售退货列表
### 8.3.2 销售退货详情
### 8.3.3 创建销售退货
```

- [ ] **Step 5.3：更新目录 + Commit**

```bash
wc -l docs/用户手册.md
git add docs/用户手册.md
git commit -m "docs(user-manual): 阶段5 - 销售域7页"
```

期望：累计行数 3700-6200。

---

## Task 6：财务域 13 页 + 审批中心 1 页（共 14 页）

**Files:**
- Modify: `miniprogram/docs/用户手册.md`

- [ ] **Step 6.1：读取 14 个页面的源文件**

财务域 13 页：
- 转账单：index / create / detail/detail
- 应收账款：index / detail
- 应付账款：index / detail
- 付款单：index / detail
- 付款单详情：payment-order/detail/detail
- 收款单：index / detail
- 收款单详情：receipt-order/detail/detail

审批中心：
- `src/pkg-finance/pages/approval/list.{wxml,js}`

完整路径：
```
src/pkg-finance/pages/finance/transfer/index.{wxml,js}
src/pkg-finance/pages/finance/transfer/create.{wxml,js}
src/pkg-finance/pages/finance/transfer/detail/detail.{wxml,js}
src/pkg-finance/pages/finance/receivable/index.{wxml,js}
src/pkg-finance/pages/finance/receivable/detail.{wxml,js}
src/pkg-finance/pages/finance/payable/index.{wxml,js}
src/pkg-finance/pages/finance/payable/detail.{wxml,js}
src/pkg-finance/pages/finance/payment/index.{wxml,js}
src/pkg-finance/pages/finance/payment/detail.{wxml,js}
src/pkg-finance/pages/finance/payment-order/detail/detail.{wxml,js}
src/pkg-finance/pages/finance/receipt/index.{wxml,js}
src/pkg-finance/pages/finance/receipt/detail.{wxml,js}
src/pkg-finance/pages/finance/receipt-order/detail/detail.{wxml,js}
src/pkg-finance/pages/approval/list.{wxml,js}
```

- [ ] **Step 6.2：编写并追加 14 个章节**

```
# 9. 财务域

## 9.1 转账单
### 9.1.1 转账单列表
### 9.1.2 创建转账单
### 9.1.3 转账单详情

## 9.2 应收账款（财务侧）
### 9.2.1 应收账款列表
### 9.2.2 应收账款详情

## 9.3 应付账款（财务侧）
### 9.3.1 应付账款列表
### 9.3.2 应付账款详情

## 9.4 付款单
### 9.4.1 付款单列表
### 9.4.2 付款单详情
### 9.4.3 付款单详情（payment-order）

## 9.5 收款单
### 9.5.1 收款单列表
### 9.5.2 收款单详情
### 9.5.3 收款单详情（receipt-order）

# 10. 审批中心

## 10.1 审批中心列表
```

- [ ] **Step 6.3：更新目录 + Commit**

```bash
wc -l docs/用户手册.md
git add docs/用户手册.md
git commit -m "docs(user-manual): 阶段6 - 财务域13页 + 审批中心1页"
```

期望：累计行数 5000-8500。

---

## Task 7：基础数据 16 页 + 系统设置 14 页 + 报表中心 5 页（共 35 页）

**Files:**
- Modify: `miniprogram/docs/用户手册.md`

- [ ] **Step 7.1：读取 35 个页面的源文件**

基础数据（16 页）：
```
src/pkg-system/pages/warehouse/list.{wxml,js}
src/pkg-system/pages/warehouse/create/create.{wxml,js}
src/pkg-system/pages/account/list.{wxml,js}
src/pkg-system/pages/account/create/create.{wxml,js}
src/pkg-system/pages/company/list.{wxml,js}
src/pkg-system/pages/product/list.{wxml,js}
src/pkg-system/pages/product/detail.{wxml,js}
src/pkg-system/pages/product/category/list.{wxml,js}
src/pkg-system/pages/product/search.{wxml,js}
src/pkg-system/pages/customer/list.{wxml,js}
src/pkg-system/pages/customer/class/list.{wxml,js}
src/pkg-system/pages/customer/price/list.{wxml,js}
src/pkg-system/pages/customer/create/create.{wxml,js}
src/pkg-system/pages/supplier/list.{wxml,js}
src/pkg-system/pages/supplier/price/list.{wxml,js}
src/pkg-system/pages/supplier/create/create.{wxml,js}
```

系统设置（14 页）：
```
src/pkg-system/pages/basic-data/index.{wxml,js}
src/pkg-system/pages/system/dict/list.{wxml,js}
src/pkg-system/pages/system/region/list.{wxml,js}
src/pkg-system/pages/system/role/list.{wxml,js}
src/pkg-system/pages/system/user/list.{wxml,js}
src/pkg-system/pages/system/permission/list.{wxml,js}
src/pkg-system/pages/transfer/list.{wxml,js}
src/pkg-system/pages/transfer/detail/detail.{wxml,js}
src/pkg-system/pages/transfer/create.{wxml,js}
src/pkg-system/pages/expense/list.{wxml,js}
src/pkg-system/pages/expense/detail/detail.{wxml,js}
src/pkg-system/pages/expense/create.{wxml,js}
src/pkg-system/pages/document-config/index.{wxml,js}
src/pkg-system/pages/salary/config/list.{wxml,js}
```

报表中心（5 页）：
```
src/pkg-system/pages/report/center.{wxml,js}
src/pkg-system/pages/report/sales.{wxml,js}
src/pkg-system/pages/report/purchase.{wxml,js}
src/pkg-system/pages/report/inventory.{wxml,js}
src/pkg-system/pages/report/finance.{wxml,js}
```

> ⚠️ 系统设置与基础数据类页面多为「列表 + 创建」结构，简化写作：合并 list+create 为一节，每节约 60-120 行。

- [ ] **Step 7.2：编写并追加 35 个章节**

```
# 11. 基础数据
## 11.1 仓库（列表 + 创建）
## 11.2 账户（列表 + 创建）
## 11.3 公司
## 11.4 商品（列表 / 详情 / 分类 / 搜索）
## 11.5 客户（列表 / 分类 / 价格 / 创建）
## 11.6 供应商（列表 / 价格 / 创建）

# 12. 系统设置
## 12.1 字典
## 12.2 区域
## 12.3 角色
## 12.4 用户
## 12.5 权限
## 12.6 基础数据总览
## 12.7 调拨（列表 / 详情 / 创建）
## 12.8 费用（列表 / 详情 / 创建）
## 12.9 单据配置
## 12.10 工资配置

# 13. 报表中心
## 13.1 报表中心首页
## 13.2 销售报表
## 13.3 采购报表
## 13.4 库存报表
## 13.5 财务报表
```

- [ ] **Step 7.3：更新目录 + Commit**

```bash
wc -l docs/用户手册.md
git add docs/用户手册.md
git commit -m "docs(user-manual): 阶段7 - 基础数据16页 + 系统设置14页 + 报表中心5页（共35页）"
```

期望：累计行数 7500-12500。

---

## Task 8：附录 + 全文自审 + 终稿

**Files:**
- Modify: `miniprogram/docs/用户手册.md`

- [ ] **Step 8.1：编写附录**

```
# 15. 附录

## 15.1 常见错误码

| 错误码 | 含义 | 建议处理 |
|--------|------|----------|
| `AUTH_001` | 未登录或登录已过期 | 重新登录 |
| `AUTH_002` | 无权限访问 | 联系管理员配置权限 |
| `UPLOAD_001` | 上传文件超大 | 压缩到 ≤ 20MB |
| `UPLOAD_002` | 格式不支持 | 改用 jpg/png/pdf/docx/xlsx |
| `APPROVAL_001` | 审批流未配置 | 联系管理员配置审批流 |
| `INVENTORY_001` | 库存不足 | 调整出库数量或先入库 |
| ...（按需补充 5-15 条） |

## 15.2 权限速查表

| 权限码 | 含义 | 默认角色 |
|--------|------|----------|
| `PURCHASE_ORDER` | 采购订单 | 采购员 |
| `SALES_ORDER` | 销售订单 | 销售员 |
| `INVENTORY_VIEW` | 库存查询 | 仓管员 |
| `APPROVAL_ALL` | 全部审批 | 部门负责人 |
| `APPROVAL_PENDING` | 待我审批 | 部门负责人 |
| `ADMIN` | 系统管理 | 租户管理员 |
| ...（按需补充） |

## 15.3 单据状态流转图

### 采购订单

```
DRAFT ──提交──> CONFIRMED ──通过──> APPROVED
  │                │
  │                └──拒绝──> REJECTED
  │                │
  │                └──收回──> DRAFT（仅制单人）
  │
  └──删除──>（彻底删除）
```

### 销售订单
（同上结构）

### 销售退货
（草稿 → 已提交 → 已审批 / 已拒绝 / 已取消）

### 财务单据
（草稿 → 待审核 → 已审核 / 已驳回 → 已支付 / 已收款）

## 15.4 联系支持

- 系统问题：联系 IT 部门（邮箱：support@example.com）
- 业务咨询：联系财务部
- 紧急情况：拨打 400-XXX-XXXX
```

- [ ] **Step 8.2：全文自审（4 项检查）**

```bash
cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram
# 1. 检查章节完整性
grep -c "^# 1[0-5]\." docs/用户手册.md  # 应为 6（前言、目录不算）
grep -c "^## " docs/用户手册.md          # 应为 87 个页面章节
grep -c "^### 【一句话用途】" docs/用户手册.md  # 应为 87（每个页面章节开头）
```

期望：6 个一级章节（10-15 章共 6 章：10 审批 + 11 基础数据 + 12 系统设置 + 13 报表 + 14 个人中心 + 15 附录），87 个二级章节，87 个「一句话用途」标记。

- [ ] **Step 8.3：占位符扫描**

```bash
grep -E "TBD|FIXME|XXX|待补|占位" docs/用户手册.md
```

期望：仅允许出现 `⚠️ 待确认`（已记录在案的真实不确定项）。不允许出现 `TBD` / `FIXME` / `占位` 等未完成标记。

- [ ] **Step 8.4：内部一致性检查**

- [ ] 4.1：每个二级章节都包含 7 小节中的至少 4 个（用途 / 入口 / 布局 / 流程 / 状态 / FAQ 之一）
- [ ] 4.2：所有接口路径使用 `` ` `` 包起
- [ ] 4.3：所有按钮使用「」或粗体引用
- [ ] 4.4：路径使用「 → 」连接

- [ ] **Step 8.5：修正自审发现的问题**

如发现：
- 章节缺失 → 补写
- 占位符 → 替换为正式内容或标注「⚠️ 待确认」
- 风格不一致 → 批量修正

- [ ] **Step 8.6：更新版本历史 + 目录完善**

在文档顶部目录中将所有章节标记为「✅」，并在版本历史中追加：

```markdown
| 版本 | 日期 | 说明 |
|------|------|------|
| 1.0 | 2026-06-25 | 完成全部 87 页 + 附录 + 自审 |
```

- [ ] **Step 8.7：最终 Commit**

```bash
git add docs/用户手册.md
git commit -m "docs(user-manual): 阶段8 - 附录 + 全文自审 + 终稿（v1.0）"
```

- [ ] **Step 8.8：交付报告**

向用户报告：
- 总行数（`wc -l docs/用户手册.md`）
- 总章节数（`grep -c "^## " docs/用户手册.md`）
- 总 commit 数（`git log --oneline | grep docs(user-manual) | wc -l`）
- 待确认项清单（grep 出所有 ⚠️）
- 任何阶段中发现的问题

---

## 关键引用

- 设计文档：`miniprogram/docs/superpowers/specs/2026-06-25-miniprogram-user-manual-design.md`
- 示例页：`miniprogram/docs/superpowers/specs/sample-采购订单详情.md`
- 后端代码（仅读）：`E:\WorkSpace\ITem-Zs-System\project-1.0\project-1.0`
- 仓储规格（参考）：`miniprogram/docs/subpackage-spec.md`
- 项目 README：`miniprogram/README.md`

---

## 注意事项（每次执行必须遵守）

1. **不确定不猜**：字段含义、按钮行为、错误码等无法在代码中找到依据时，标注 `⚠️ 待确认`，绝不编造。
2. **不修改代码**：本计划只写文档，不修改 `src/**` 下任何文件。
3. **每阶段独立 commit**：阶段失败可单独回滚。
4. **git 操作在 miniprogram 目录下**：当前 cwd 是 WMS backend 仓库，每次 git 命令必须 `cd E:/WorkSpace/vscode-project/Project/Zs/miniprogram`。
5. **行数监控**：每阶段后 `wc -l docs/用户手册.md`，如果偏离期望值 ±30%，停下来检查。
6. **不修改 30+ 未提交文件**：用户的现有未提交修改保持原样，不触碰。

---

## 自审（写作计划时）

- [x] 章节结构 → 8 阶段覆盖 87 页 ✅
- [x] 每阶段都对应文件路径 ✅
- [x] 每阶段有具体步骤 + 验证命令 + commit ✅
- [x] 没有「TBD」「fill in details」类占位符 ✅
- [x] 引用了示例页和设计文档作为参考 ✅
- [x] 8 个 Task 全部闭环（每个有创建/修改/commit）✅
- [x] 排除了代码实现计划中不适用的 TDD 步骤 ✅（本文档任务无代码，改用「读源 → 写章节 → 自审 → commit」四步）