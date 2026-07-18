# Sales Order List UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adjust the sales order list page so the KPI row is removed, filters open in a bottom popup, and the add button is fixed flush to the bottom.

**Architecture:** Keep the change local to `src/pkg-sales/pages/sales/list.*`. The WXML owns structure, JS/TS own popup state, and WXSS owns visual layout. Existing filter fields and query/reset methods remain the source of truth.

**Tech Stack:** WeChat Mini Program WXML, WXSS, JavaScript, TypeScript.

## Global Constraints

- Do not change API calls or request behavior.
- Do not modify sales order create/detail pages.
- Preserve current filter fields and existing query/reset logic.
- Commit only files changed for this approved UI task.

---

### Task 1: Filter Popup State and Structure

**Files:**
- Modify: `src/pkg-sales/pages/sales/list.wxml`
- Modify: `src/pkg-sales/pages/sales/list.js`
- Modify: `src/pkg-sales/pages/sales/list.ts`

**Interfaces:**
- Consumes: existing `onStatusChange`, `onOrderNoInput`, `onDateChange`, `onCustomerChange`, `onWarehouseChange`, `onReset`, `onSearch`.
- Produces: `showFilterPopup`, `openFilterPopup`, `closeFilterPopup`.

- [ ] Add `showFilterPopup: false` to page data in JS and TS.
- [ ] Add `openFilterPopup` and `closeFilterPopup` methods in JS and TS.
- [ ] Replace the inline search section with a filter entry button and a bottom popup containing the same fields.
- [ ] Update `onSearch` to close the popup after loading starts.
- [ ] Update `onReset` to keep existing reset behavior and leave the popup usable.

### Task 2: KPI Removal and Bottom Button Layout

**Files:**
- Modify: `src/pkg-sales/pages/sales/list.wxml`
- Modify: `src/pkg-sales/pages/sales/list.wxss`

**Interfaces:**
- Consumes: existing `total`, `statusLabel`, `warehouseLabel`, `orderList.length`, `onAdd`.
- Produces: a compact hero, popup-style filters, and a flush fixed add action.

- [ ] Remove the `kpi-grid` block from WXML.
- [ ] Restyle `hero-section` spacing for a compact header without KPI cards.
- [ ] Add styles for `filter-trigger`, `filter-popup-mask`, `filter-popup-panel`, `filter-popup-header`, `filter-popup-body`, and close action.
- [ ] Set `.sales-ledger-page .add-btn` to `bottom: 0` and remove visual bottom gap.
- [ ] Give the order list enough bottom padding so the last card is not covered by the fixed button.

### Task 3: Verification and Commit

**Files:**
- Verify: `src/pkg-sales/pages/sales/list.wxml`
- Verify: `src/pkg-sales/pages/sales/list.wxss`
- Verify: `src/pkg-sales/pages/sales/list.js`
- Verify: `src/pkg-sales/pages/sales/list.ts`

- [ ] Run `rg -n "kpi-grid|showFilterPopup|filter-popup|filter-trigger|bottom: 0" src/pkg-sales/pages/sales/list.*`.
- [ ] Run `git diff -- src/pkg-sales/pages/sales/list.wxml src/pkg-sales/pages/sales/list.wxss src/pkg-sales/pages/sales/list.js src/pkg-sales/pages/sales/list.ts`.
- [ ] Stage only the plan and four sales list files.
- [ ] Commit with message `feat: refine sales order list filters`.
