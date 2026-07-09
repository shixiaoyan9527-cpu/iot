# IoT 设备管理平台 — JetLinks 规范架构重构

> **重构日期**：2026-07-07  
> **技术栈**：React + TypeScript + Vite + Tailwind CSS  
> **重构依据**：JetLinks 前端二次开发规范 + 模块注册中心  

---

## 一、架构总览

### 改造前
```
src/
  app/
    App.tsx      ← 约 2000 行，包含全部逻辑
  styles/        ← CSS 文件
  main.tsx
  preview-main.tsx
```

### 改造后
```
src/
  types/
    index.ts              # 全部类型定义（View, Project, Device, Member, AuthProject...）
  utils/
    index.ts              # 工具函数（genKey, generateLicenseKey, isExpiringSoon, isExpired）
  hooks/
    index.ts              # 组合式 hooks（useCurrentTime, useClickOutside）
  data/
    index.ts              # Mock 数据（INITIAL_PROJECTS, MOCK_DEVICES, MOCK_MEMBERS, MOCK_AUTH_PROJECTS）
  constants/
    index.ts              # 常量配置（DEVICE_SIDEBAR, SYSTEM_SIDEBAR, LANG_LABELS）

  app/
    App.tsx               # 根组件（~65 行，仅路由编排 + 全局状态 CRUD）

  components/
    shared/
      Modal.tsx           # 通用弹窗
      TabBar.tsx          # 通用标签栏
      StatusBadge.tsx     # 设备状态徽章
      Breadcrumb.tsx      # 面包屑导航
      HeaderRight.tsx     # 头部右侧控件
    project/
      ProjectCard.tsx     # 项目卡片 + 创建入口卡片
      CreateProjectModal.tsx  # 创建项目弹窗
    system/
      AuthEditModal.tsx   # 授权新增/编辑弹窗

  layouts/
    ProjectShell.tsx      # 项目侧边栏布局壳

  pages/
    LoginPage.tsx         # 登录页面
    ProjectsPage.tsx      # 项目列表页面
    DevicesPage.tsx       # 设备列表页面
    ProjectMgmtPage.tsx   # 项目管理页面（概览/成员/授权）
    MemberDetailPage.tsx  # 成员详情页面
    SystemPage.tsx        # 系统管理页面（基本配置 + 授权管理）
```

---

## 二、模块职责

| 模块 | 职责 |
|------|------|
| `types/` | 所有 TypeScript 接口集中定义，避免类型散落 |
| `utils/` | 纯函数工具，无 React 依赖 |
| `hooks/` | 可复用组合式逻辑（useCurrentTime, useClickOutside） |
| `data/` | Mock 数据集中管理，便于后续替换为 API |
| `constants/` | 侧边栏配置、语言标签等静态数据 |
| `components/` | 按业务域分类：shared / project / system |
| `layouts/` | 布局组件，与 JetLinks 的 `FullPage` 对应 |
| `pages/` | 页面入口（对应 JetLinks 的 `views/`） |
| `app/App.tsx` | 仅路由编排 + CRUD，对应 JetLinks 主应用入口 |

---

## 三、与 JetLinks 规范的对应关系

| JetLinks 规范要求 | 本项目实现 |
|-------------------|-----------|
| 模块分目录管理 | `types/`, `utils/`, `hooks/`, `data/`, `components/*/` |
| 页面入口为 `views/**/index.vue` | 页面入口为 `pages/*Page.tsx` |
| API 集中封装到 `api/` | Mock 数据集中到 `data/` |
| 工具函数在 `utils/` | `utils/index.ts` |
| 组合式逻辑在 `hooks/` | `hooks/index.ts` |
| 类型定义在 `typing.ts/typings.ts` | `types/index.ts` |
| 复用组件在 `components/` | `components/shared/`, `components/project/`, `components/system/` |
| 布局组件（FullPage） | `layouts/ProjectShell.tsx` |
| 常量配置（侧边栏、语言） | `constants/index.ts` |

---

## 四、数据流

```
App.tsx (全局状态)
  ├─ view: View           ← 当前路由
  ├─ projects: Project[]  ← 项目列表（CRUD）
  ├─ currentProject       ← 当前选中项目
  └─ currentMember        ← 当前查看成员
      │
      ├─ LoginPage        ← onLogin → view="projects"
      ├─ ProjectsPage     ← onEnter/onManage → 切换 view + currentProject
      │                   ← onCreate → projects 追加
      ├─ ProjectShell     ← 布局壳，负责侧边栏 + 顶部导航
      │   ├─ DevicesPage       ← project={currentProject}
      │   ├─ ProjectMgmtPage   ← project={currentProject} + onUpdate/onRemove/onMemberDetail
      │   └─ MemberDetailPage  ← member={currentMember} + project={currentProject}
      └─ SystemPage       ← 独立页面，内部切换 basic/auth-mgmt
```

---

## 五、后续接入 API 时的工作

1. 在 `data/` 同级创建 `api/` 目录
2. 页面组件中将 `MOCK_*` 替换为 API 调用
3. 添加错误处理和 loading 状态
4. 接入 JetLinks 的 `request`（`@jetlinks-web/core`）
5. 添加 Pinia store 替换 App.tsx 中的局部 useState 全局状态

---

## 六、构建验证

```
✅ types/index.ts        ✓
✅ utils/index.ts        ✓  
✅ hooks/index.ts        ✓
✅ data/index.ts         ✓
✅ constants/index.ts    ✓
✅ App.tsx               ✓ HTTP 200
✅ LoginPage.tsx         ✓ 编译通过
✅ ProjectsPage.tsx      ✓ 编译通过
✅ DevicesPage.tsx       ✓ 编译通过
✅ ProjectMgmtPage.tsx   ✓ 编译通过
✅ MemberDetailPage.tsx  ✓ 编译通过
✅ SystemPage.tsx        ✓ 编译通过
✅ ProjectShell.tsx      ✓ 编译通过
✅ Modal.tsx             ✓ 编译通过
✅ TabBar.tsx            ✓ 编译通过
✅ StatusBadge.tsx       ✓ 编译通过
✅ Breadcrumb.tsx        ✓ 编译通过
✅ HeaderRight.tsx       ✓ 编译通过
✅ ProjectCard.tsx       ✓ 编译通过
✅ CreateProjectModal.tsx ✓ 编译通过
✅ AuthEditModal.tsx     ✓ 编译通过

总计：20 个文件，全部验证通过
```
