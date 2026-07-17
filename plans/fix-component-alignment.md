# 修复方案：IOT 平台对齐 JetLinks 组件标准

## 目标

让 `D:\代码\IOT设备管理平台\vue-app` 的搜索栏、按钮、分页、表格等组件样式与 `D:\代码\ms-jetlinks-front` 保持一致。

## 核心思路

采用「安装 @jetlinks-web/components + 创建本地适配层」的混合方案：
- `@jetlinks-web/components` 可在 npm 公开获取（v3.3.12），是纯 UI 组件库，无需 extra 初始化
- 其中 `j-pro-table`、`j-permission-button`、`j-advanced-search`、`j-ellipsis`、`AIcon`、`JPageContainer` 等均来自此包
- 另外创建本地适配组件（FullPage、ProSearch 封装），复制 JetLinks 源码并去除不适用依赖（如搜索历史 API、微前端等）

## 实施步骤

### 步骤 1：安装依赖

在 `vue-app` 目录执行：
```bash
pnpm add @jetlinks-web/components@3.3.12
```
还需安装 `lodash-es`（ProSearch 依赖）：
```bash
pnpm add lodash-es
pnpm add -D @types/lodash-es
```

### 步骤 2：创建本地组件文件

创建以下 3 个本地文件：

#### 2.1 `src/components/FullPage.vue`
从 JetLinks `src/layout/FullPage.vue` 复制（纯 Vue 组件，无外部依赖），去掉 Less scoped 样式改为普通 scoped style。

#### 2.2 `src/components/ProSearch.vue`
本地简化版 ProSearch，不依赖搜索历史 API（`@/api/comm`），只保留 `j-advanced-search` 核心功能。

#### 2.3 `src/components/index.ts`
组件注册入口，注册 FullPage、ProSearch 等本地组件。

### 步骤 3：更新 main.ts

```typescript
import JetLinksComponents from '@jetlinks-web/components'
import localComponents from './components'

app.use(JetLinksComponents)
app.use(localComponents)
```

### 步骤 4：改造页面（7 个页面）

每个页面改造要点：
- **搜索栏**：手写 Select+Input+Button → `<pro-search :columns="columns" target="xxx"/>`
- **按钮尺寸**：去掉所有 `size="large"`（改回默认 middle），视图切换按钮保留 `size="small"`
- **新增按钮**：`<Button type="primary" size="large">` → `<j-permission-button type="primary">`
- **行操作按钮**：`<a class="act-icon">` 裸标签 → `<j-permission-button type="link">` + tooltip + 权限码
- **表格**：`<Table>` → `<j-pro-table>`（但数据源目前是 computed 本地过滤，暂保留本地模式）
- **分页**：`pageSize: 10` → `12`，`pageSizeOptions` 添加 `['12','24','48','96']`

| 序号 | 文件 | 改动范围 |
|------|------|----------|
| 1 | `SystemPage.vue` | 授权管理 + 租户管理的搜索栏、按钮、分页 |
| 2 | `DevicesPage.vue` | 搜索栏、按钮、分页 |
| 3 | `ProductPage.vue` | 搜索栏、按钮、分页 |
| 4 | `FirmwarePage.vue` | 搜索栏、按钮、分页 |
| 5 | `UserTab.vue` | 搜索栏、按钮 |
| 6 | `RoleTab.vue` | 搜索栏、按钮 |
| 7 | `OrgTab.vue` | 搜索栏、按钮、组织树 |

### 步骤 5：验证

```bash
pnpm build
```

确保无编译错误，所有组件正确注册。

## 不做的

- 不改造 `DashboardPage.vue`（大屏页面，非列表页）
- 不改造 `DeviceDetailPage.vue`（占位页）
- 不改造 `LoginPage.vue`、`ProjectsPage.vue`、`ProjectMgmtPage.vue`、`MemberDetailPage.vue`（非列表管理页，主要是布局和表单）
- 不添加 `@jetlinks-web/core`（需要整套 axios 初始化体系，IOT 目前用 Pinia 本地数据）
- 不添加权限 Store（`useAuthStore`），先用 `hasPermission` 默认 `true` 做占位
