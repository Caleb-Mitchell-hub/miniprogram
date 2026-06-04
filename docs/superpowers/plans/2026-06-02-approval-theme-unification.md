# 审批中心主题统一 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将微信小程序审批中心页面改造成与采购/销售详情页同系的业务风格，保持现有审批功能不变，仅统一主题、卡片信息层级和按钮视觉语言。

**Architecture:** 保留 [pages/approval/list.js](pages/approval/list.js) 的数据加载、审批操作、附件预览和列表切换逻辑，只改 [pages/approval/list.wxml](pages/approval/list.wxml) 与 [pages/approval/list.wxss](pages/approval/list.wxss) 的页面骨架和样式表达。视觉基准直接对齐 [pages/purchase/detail.wxss](pages/purchase/detail.wxss) 与 [pages/sales/detail.wxss](pages/sales/detail.wxss) 的卡片、标题、信息行、按钮、阴影和主色体系，避免新增独立主题变量体系。

**Tech Stack:** 微信小程序 WXML / WXSS / JavaScript、现有审批 API、现有全局样式 [app.wxss](app.wxss)

---

## 文件结构

- 修改：`src/pages/approval/list.wxml`
  - 责任：审批中心页面结构，重排统计区、Tab、审批卡片、空状态、加载态的 DOM 层级。
- 修改：`src/pages/approval/list.wxss`
  - 责任：审批中心页面视觉风格统一，复用详情页同系的背景、圆角、阴影、按钮、信息块和状态标签语言。
- 参考：`src/pages/purchase/detail.wxss`
  - 责任：采购详情页的卡片、标题、按钮、状态、阴影基准。
- 参考：`src/pages/sales/detail.wxss`
  - 责任：销售详情页的结构节奏、信息区、审批记录卡片样式基准。
- 参考：`src/app.wxss`
  - 责任：小程序全局主色、浅灰背景、按钮与标签公共风格基准。

---

### Task 1: 重构审批中心页面骨架为业务页结构

**Files:**
- Modify: `src/pages/approval/list.wxml`
- Reference: `src/pages/purchase/detail.wxml`
- Reference: `src/pages/sales/detail.wxml`

- [ ] **Step 1: 备份当前页面结构并确认保留的功能区**

保留这些交互节点，不改绑定名：

```xml
<view class="stat-bar">...</view>
<view class="tabs">...</view>
<view class="ledger-item" bindtap="onItemTap">...</view>
<view class="action-btn btn-reject" catchtap="onReject">...</view>
<view class="action-btn btn-approve" catchtap="onApprove">...</view>
<view class="empty-state">...</view>
```

目标是只改结构与类名分组，不改以下 JS 依赖字段：

```js
activeTab
pendingList
approvedList
pendingCount
todayCount
actionId
formatRelativeTime
formatDateTime
formatAmount
```

- [ ] **Step 2: 将顶部统计区改为详情页同系摘要卡结构**

把统计区改成“标题 + 三项统计卡”的业务布局，替换当前纯装饰型卡片结构：

```xml
<view class="page">
  <view class="page-header">
    <text class="page-title">审批中心</text>
    <text class="page-subtitle">统一处理待审批与历史审批记录</text>
  </view>

  <view class="summary-section">
    <view class="summary-card">
      <view class="summary-item">
        <text class="summary-label">待审批</text>
        <text class="summary-value primary">{{pendingCount}}</text>
      </view>
      <view class="summary-item">
        <text class="summary-label">已通过</text>
        <text class="summary-value success">{{approvedList.length}}</text>
      </view>
      <view class="summary-item">
        <text class="summary-label">今日新增</text>
        <text class="summary-value">{{todayCount}}</text>
      </view>
    </view>
  </view>
</view>
```

- [ ] **Step 3: 将 Tab 改成业务页分段切换结构**

用更克制的分段切换条替换当前高强调渐变胶囊：

```xml
<view class="tab-section">
  <view class="tab-bar">
    <view class="tab-item {{activeTab === 'pending' ? 'active' : ''}}"
          data-key="pending"
          bindtap="onTabChange">
      <text class="tab-title">待我审批</text>
      <text class="tab-count">{{pendingCount}}</text>
    </view>
    <view class="tab-item {{activeTab === 'approved' ? 'active' : ''}}"
          data-key="approved"
          bindtap="onTabChange">
      <text class="tab-title">我已审批</text>
      <text class="tab-count">{{approvedList.length}}</text>
    </view>
  </view>
</view>
```

- [ ] **Step 4: 重排待审批卡片为“信息卡 + 操作区”结构**

将待审批列表每项重构为详情页风格卡片，保留原字段与事件：

```xml
<view class="record-card"
      wx:for="{{pendingList}}"
      wx:key="id"
      data-id="{{item.id}}"
      data-type="{{item.bizType}}"
      bindtap="onItemTap">
  <view class="record-header">
    <view class="record-badges">
      <view class="biz-tag {{item.bizType === 'PURCHASE' ? 'purchase' : 'sales'}}">
        <text>{{item.bizTypeText || (item.bizType === 'PURCHASE' ? '采购订单' : '销售订单')}}</text>
      </view>
      <view class="status-tag pending">
        <text>待审批</text>
      </view>
    </view>
    <text class="record-time">{{formatRelativeTime(item.createdAt)}}</text>
  </view>

  <view class="record-main">
    <text class="record-no">{{item.bizNo || item.orderNo || '—'}}</text>
    <view class="amount-block">
      <text class="amount-label">审批金额</text>
      <text class="amount-text">¥{{formatAmount(item.amount || item.totalAmount)}}</text>
    </view>
  </view>

  <view class="record-info-card">
    <view class="info-row" wx:if="{{item.applicantName}}">
      <text class="info-label">制单人</text>
      <text class="info-value">{{item.applicantName}}</text>
    </view>
    <view class="info-row">
      <text class="info-label">提交时间</text>
      <text class="info-value">{{formatDateTime(item.createdAt)}}</text>
    </view>
    <view class="info-row" wx:if="{{item.comment}}">
      <text class="info-label">备注</text>
      <text class="info-value text-wrap">{{item.comment}}</text>
    </view>
    <view class="info-row" wx:if="{{item.attachments && item.attachments.length > 0}}">
      <text class="info-label">附件</text>
      <view class="info-value">
        <view class="attachment-chip" catchtap="onPreviewAttachment" data-id="{{item.id}}" data-type="{{item.bizType}}">
          <text class="attachment-chip-text">共 {{item.attachments.length}} 个附件</text>
        </view>
      </view>
    </view>
  </view>

  <view class="record-actions" wx:if="{{actionId !== item.id}}">
    <view class="action-btn reject" catchtap="onReject" data-id="{{item.id}}" data-type="{{item.bizType}}">
      <text>拒绝</text>
    </view>
    <view class="action-btn approve" catchtap="onApprove" data-id="{{item.id}}" data-type="{{item.bizType}}">
      <text>通过</text>
    </view>
  </view>
  <view class="record-actions" wx:if="{{actionId === item.id}}">
    <view class="action-btn disabled">
      <text>处理中…</text>
    </view>
  </view>
</view>
```

- [ ] **Step 5: 重排已审批卡片与空状态结构**

已审批列表保持同样骨架，但状态展示为通过/驳回，并统一空状态节点：

```xml
<view class="record-card"
      wx:for="{{approvedList}}"
      wx:key="id"
      data-id="{{item.id}}"
      data-type="{{item.bizType}}"
      bindtap="onItemTap">
  <view class="record-header">
    <view class="record-badges">
      <view class="biz-tag {{item.bizType === 'PURCHASE' ? 'purchase' : 'sales'}}">
        <text>{{item.bizTypeText || (item.bizType === 'PURCHASE' ? '采购订单' : '销售订单')}}</text>
      </view>
      <view class="status-tag {{item.status === 'APPROVED' ? 'approved' : 'rejected'}}">
        <text>{{item.statusText || (item.status === 'APPROVED' ? '已通过' : '已驳回')}}</text>
      </view>
    </view>
    <text class="record-time">{{formatRelativeTime(item.updatedAt)}}</text>
  </view>

  <view class="record-main">
    <text class="record-no">{{item.bizNo || item.orderNo || '—'}}</text>
    <view class="amount-block">
      <text class="amount-label">审批金额</text>
      <text class="amount-text">¥{{formatAmount(item.amount || item.totalAmount)}}</text>
    </view>
  </view>

  <view class="record-info-card">
    <view class="info-row" wx:if="{{item.applicantName}}">
      <text class="info-label">制单人</text>
      <text class="info-value">{{item.applicantName}}</text>
    </view>
    <view class="info-row" wx:if="{{item.approverName}}">
      <text class="info-label">审批人</text>
      <text class="info-value">{{item.approverName}}</text>
    </view>
    <view class="info-row">
      <text class="info-label">{{item.status === 'APPROVED' ? '通过时间' : '驳回时间'}}</text>
      <text class="info-value">{{formatDateTime(item.updatedAt)}}</text>
    </view>
    <view class="info-row" wx:if="{{item.comment}}">
      <text class="info-label">{{item.status === 'APPROVED' ? '审批意见' : '驳回原因'}}</text>
      <text class="info-value text-wrap">{{item.comment}}</text>
    </view>
  </view>
</view>

<view class="empty-state" wx:if="{{approvedList.length === 0 && !loading}}">
  <text class="empty-title">暂无审批记录</text>
  <text class="empty-desc">审批完成后的记录会显示在这里</text>
</view>
```

- [ ] **Step 6: 统一加载态结构，删除展示化 loading-bar**

用业务页一致的简单加载节点替代 sweep 动画：

```xml
<view class="loading-state" wx:if="{{loading && (pendingList.length === 0 && approvedList.length === 0)}}">
  <text class="loading-text">正在加载审批数据...</text>
</view>
```

- [ ] **Step 7: 人工检查 WXML 绑定没有改坏**

逐项检查这些节点仍然存在：

```text
onTabChange
onItemTap
onReject
onApprove
onPreviewAttachment
pendingList
approvedList
actionId
```

预期：无事件名改动，无字段名改动，无 `wx:if` 条件误删。

- [ ] **Step 8: Commit**

```bash
git add src/pages/approval/list.wxml
git commit -m "refactor: 重构审批中心页面结构"
```

---

### Task 2: 统一审批中心 WXSS 为详情页同系主题

**Files:**
- Modify: `src/pages/approval/list.wxss`
- Reference: `src/pages/purchase/detail.wxss`
- Reference: `src/pages/sales/detail.wxss`
- Reference: `src/app.wxss`

- [ ] **Step 1: 删除审批中心自定义 page 变量体系**

删除当前这种局部变量定义，避免审批中心维护独立主题：

```css
page {
  --primary: #6366F1;
  --primary-light: #EEF2FF;
  --primary-dark: #4F46E5;
  --success: #10B981;
  --warning: #F59E0B;
  --danger: #EF4444;
  --bg: #F0F2F5;
  --card: #FFFFFF;
}
```

改为直接使用与详情页一致的显式颜色值和类结构。

- [ ] **Step 2: 写入页面基础容器、标题区和摘要区样式**

把页面基础样式改成与详情页一致的浅灰底、留白和白卡片：

```css
.page {
  min-height: 100vh;
  background: #F0F2F5;
  padding-bottom: 40rpx;
}

.page-header {
  padding: 32rpx 32rpx 16rpx;
}

.page-title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #1A1A2E;
}

.page-subtitle {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #999999;
}

.summary-section,
.tab-section,
.list-section {
  padding: 0 32rpx;
  margin-bottom: 24rpx;
}

.summary-card {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  display: flex;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.summary-item {
  flex: 1;
  text-align: center;
  position: relative;
}

.summary-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 1rpx;
  height: 56rpx;
  background: #F3F4F6;
}

.summary-label {
  display: block;
  font-size: 24rpx;
  color: #999999;
  margin-bottom: 10rpx;
}

.summary-value {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #1A1A2E;
}

.summary-value.primary { color: #667EEA; }
.summary-value.success { color: #10B981; }
```

- [ ] **Step 3: 写入业务分段 Tab 样式**

让 Tab 和详情页风格统一，弱化当前大面积渐变胶囊：

```css
.tab-bar {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 8rpx;
  display: flex;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.tab-item {
  flex: 1;
  height: 84rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
}

.tab-item.active {
  background: #EEF2FF;
}

.tab-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #666666;
}

.tab-count {
  min-width: 40rpx;
  height: 36rpx;
  padding: 0 12rpx;
  border-radius: 18rpx;
  background: #F3F4F6;
  color: #999999;
  font-size: 22rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-item.active .tab-title {
  color: #667EEA;
}

.tab-item.active .tab-count {
  background: #667EEA;
  color: #FFFFFF;
}
```

- [ ] **Step 4: 写入列表、卡片、信息行和金额块样式**

完全替换当前 `ledger-*` 系列样式，使用详情页同系结构：

```css
.list-scroll {
  height: calc(100vh - 320rpx);
}

.record-card {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-badges {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.biz-tag,
.status-tag {
  padding: 6rpx 16rpx;
  border-radius: 10rpx;
  font-size: 22rpx;
  font-weight: 600;
}

.biz-tag.purchase {
  background: #EEF2FF;
  color: #667EEA;
}

.biz-tag.sales {
  background: #D1FAE5;
  color: #10B981;
}

.status-tag.pending {
  background: #FEF3C7;
  color: #F59E0B;
}

.status-tag.approved {
  background: #D1FAE5;
  color: #059669;
}

.status-tag.rejected {
  background: #FEE2E2;
  color: #EF4444;
}

.record-time {
  font-size: 22rpx;
  color: #999999;
}

.record-main {
  margin-bottom: 20rpx;
}

.record-no {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #1A1A2E;
  margin-bottom: 16rpx;
}

.amount-block {
  background: #F8F9FF;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
}

.amount-label {
  display: block;
  font-size: 22rpx;
  color: #999999;
  margin-bottom: 8rpx;
}

.amount-text {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #667EEA;
}

.record-info-card {
  background: #FFFFFF;
  border-top: 1rpx solid #F5F5F5;
  padding-top: 16rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F5F5F5;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 26rpx;
  color: #999999;
}

.info-value {
  flex: 1;
  margin-left: 24rpx;
  font-size: 26rpx;
  color: #1A1A2E;
  text-align: right;
}

.info-value.text-wrap {
  line-height: 1.5;
  word-break: break-all;
}

.attachment-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10rpx 18rpx;
  background: #EEF2FF;
  border-radius: 20rpx;
}

.attachment-chip-text {
  font-size: 22rpx;
  color: #667EEA;
  font-weight: 600;
}
```

- [ ] **Step 5: 写入操作按钮、空状态和加载态样式**

按钮、空状态、处理中态全部统一成全局业务语言：

```css
.record-actions {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}

.action-btn {
  flex: 1;
  height: 88rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 700;
}

.action-btn.reject {
  background: #FEE2E2;
  color: #EF4444;
  border: 2rpx solid #FECACA;
}

.action-btn.approve {
  background: linear-gradient(135deg, #667EEA, #764BA2);
  color: #FFFFFF;
  box-shadow: 0 8rpx 24rpx rgba(102, 126, 234, 0.25);
}

.action-btn.disabled {
  background: #F3F4F6;
  color: #9CA3AF;
}

.loading-state,
.empty-state {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 80rpx 32rpx;
  text-align: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.loading-text {
  font-size: 26rpx;
  color: #999999;
}

.empty-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #1A1A2E;
  margin-bottom: 12rpx;
}

.empty-desc {
  display: block;
  font-size: 24rpx;
  color: #999999;
}
```

- [ ] **Step 6: 清理废弃样式类，确保不再保留旧视觉系统**

删除或替换这些旧类，避免新旧样式并存：

```text
ledger-scroll
ledger
ledger-item
card-top
top-left
card-order
card-amount
amount-currency
amount-value
amount-unit
card-info
attach-list
attach-tag
loading-bar
stat-card::before
```

预期：`list.wxss` 中只保留新结构需要的类名，不再保留 sweep 动画和局部 CSS 变量系统。

- [ ] **Step 7: 目测核对样式基准**

核对以下视觉要求都满足：

```text
页面背景 = #F0F2F5
主按钮 = 蓝紫渐变
白卡片圆角 = 20rpx
信息行分隔线 = #F5F5F5 或 #F3F4F6
危险按钮 = 浅红底 + 红字
Tab 激活态 = 浅蓝底 + 蓝字，不是大面积渐变
```

预期：审批中心看起来属于采购/销售详情页同一套系统，而不是独立营销页。

- [ ] **Step 8: Commit**

```bash
git add src/pages/approval/list.wxss
git commit -m "style: 统一审批中心主题风格"
```

---

### Task 3: 回归检查并准备提交

**Files:**
- Verify: `src/pages/approval/list.wxml`
- Verify: `src/pages/approval/list.wxss`
- Verify: `src/pages/approval/list.js`

- [ ] **Step 1: 检查审批中心逻辑文件未被误改**

确认 [src/pages/approval/list.js](src/pages/approval/list.js) 仍保留这些逻辑：

```js
api.getPendingApprovals({ page: 1, pageSize: 100 })
api.getApprovedApprovals({ page: 1, pageSize: 100 })
self.doApprove(id, 'APPROVE')
self.doApprove(id, 'REJECT', reason)
wx.navigateTo({ url: '/pages/purchase/detail?id=' + id })
wx.navigateTo({ url: '/pages/sales/detail?id=' + id })
```

预期：本次任务不引入 JS 逻辑修改。

- [ ] **Step 2: 检查审批中心页面不存在无样式类或孤儿类**

运行：

```bash
cd /e/WorkSpace/Project/Zs/miniprogram
python - <<'PY'
from pathlib import Path
import re
wxml = Path('src/pages/approval/list.wxml').read_text(encoding='utf-8')
wxss = Path('src/pages/approval/list.wxss').read_text(encoding='utf-8')
classes = sorted(set(re.findall(r'class="([^"]+)"', wxml)))
print('\n'.join(classes))
print('--- WXSS size ---', len(wxss))
PY
```

Expected: 能输出新的类名分组，便于人工检查没有明显遗漏；脚本执行成功，无编码错误。

- [ ] **Step 3: 人工预期检查清单**

按下面清单逐项确认：

```text
审批中心顶部出现页面标题与副标题
统计区为一整张白卡，不再是三张强装饰卡
Tab 变成克制的业务分段切换
待审批卡片金额区更稳，不再是英雄数字块
备注/驳回原因并入信息区，不再单独高危视觉抢眼
“通过/拒绝”按钮风格与详情页按钮体系一致
空状态与加载态是朴素业务卡片风格
```

预期：全部符合。

- [ ] **Step 4: 查看 git diff 确认只改审批中心页面结构与样式**

Run:

```bash
cd /e/WorkSpace/Project/Zs/miniprogram && git diff -- src/pages/approval/list.wxml src/pages/approval/list.wxss src/pages/approval/list.js
```

Expected: `list.wxml` 与 `list.wxss` 为主要变更，`list.js` 无变更或仅格式无功能性变化。

- [ ] **Step 5: 最终提交**

```bash
git add src/pages/approval/list.wxml src/pages/approval/list.wxss
git commit -m "feat: 统一审批中心与小程序主题风格"
```
