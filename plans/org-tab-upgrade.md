# 组织管理页面还原方案

## 目标

在 `D:\代码\IOT设备管理平台\vue-app\` 中，将现有的简化版 `OrgTab.vue`（左侧组织树+右侧用户列表）升级为完整的组织管理功能：**左侧组织树 + 右侧3个Tab**，对齐 ms-jetlinks-front 的交互结构。

## 当前状态

IOT设备管理平台项目（Vue 3 + Ant Design Vue 4 + Pinia + TypeScript）已有：
- 左侧组织树 + 右侧用户列表的 `OrgTab.vue`
- Mock 组织数据 + 用户数据
- Store 中的 CRUD 方法

## 需要变更的文件

### 1. 新增类型定义 — `src/types/index.ts`
新增接口：
- `Position` — 职位实体（id, name, orgId, orgName, description, sortIndex, status）
- `AssetBinding` — 组织资产绑定（id, orgId, type: product|device, targetId, targetName, permission）

### 2. 新增 Mock 数据 — `src/data/projects.ts`
新增：
- `MOCK_POSITIONS` — 3条职位数据示例（关联到不同组织）
- `MOCK_ORG_ASSETS` — 组织绑定的产品/设备数据

### 3. 扩展 Store — `src/stores/app.ts`
新增状态和方法：
- `positions` 状态 → ref<Position[]>
- `orgAssets` 状态 → ref<AssetBinding[]>
- `addPosition` / `editPosition` / `deletePosition` 方法
- `addAssetBinding` / `deleteAssetBinding` 方法

### 4. 重写组织管理页 — `src/modules/authentication-manager-ui/views/system/OrgTab.vue`
改造为左侧树 + 右侧3个Tab：
- **Tab "职位"** → 显示当前组织下的职位列表（表格含：名称、描述、排序、状态、操作）
- **Tab "用户"** → 保持现有的用户列表功能
- **Tab "资产"** → 显示当前组织绑定的产品/设备，包含产品Tab和设备Tab子切换
- 右侧顶部显示选中组织的基本信息（名称、上级组织、排序等）
- 左侧树节点悬停显示操作按钮（编辑、添加子组织、删除）

### 5. 新增职位弹窗组件 — `src/modules/.../system/components/PositionModal.vue`
职位新增/编辑弹窗：
- 组织（显示当前组织名称，只读）
- 职位名称（必填，最多64字符）
- 描述
- 排序（正整数）
- 状态（启用/禁用）

### 6. 新增资产绑定弹窗 — `src/modules/.../system/components/AssetBindModal.vue`
组织绑定产品/设备弹窗：
- 绑定类型（产品/设备）
- 选择目标（表格多选）
- 权限设置

---

## 页面布局

```
┌──────────────────────────────────────────────────────┐
│ 面包屑：系统管理 > 组织管理                              │
├──────────────┬───────────────────────────────────────┤
│  搜索框       │ [职位]  [用户]  [资产]  
│  [+ 新增组织] │
│              │                 │
│  📁 总部      │───────────────────────────────────────│
│  ├ 📁 运维部  │  职位列表（Table）                      │
│  ├ 📁 研发中心 │ ID ├ 名称 | 角色 | 职位 | 状态 | 操作     │
│  │ ├ 📁 技术部│  ├ ...                               │
│  │ └ 📁 产品部│                                      │
│  ├ 📁 市场部  │                                      │
│  ├ 📁 财务部  │                                      │
│  └ 📁 HR部   │                                      │
│              │                                      │
└──────────────┴───────────────────────────────────────┘
```

## 实施步骤

1. 更新 `src/types/index.ts` — 新增 Position、AssetBinding 接口
2. 更新 `src/data/projects.ts` — 新增 MOCK_POSITIONS、MOCK_ORG_ASSETS
3. 更新 `src/stores/app.ts` — 新增 positions/orgAssets 状态和 CRUD 方法
4. 创建 `PositionModal.vue` — 职位新增/编辑弹窗
5. 创建 `AssetBindModal.vue` — 资产绑定弹窗
6. 重写 `OrgTab.vue` — 左侧树 + 右侧3个Tab的完整布局
7. 验证 — `pnpm dev` 启动后进入系统管理 → 组织管理页面检查