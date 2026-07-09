# PRD 功能补全实施计划

## 背景
根据 `D:\代码\IOT设备管理平台\docs\PRD.md` 的功能清单，`vue-app` 已有代码完成了基础页面骨架和模拟数据，但与 PRD 规范存在大量差距需补全。

---

## Phase 1: 基础交互规范（公共层）

这是所有页面共同依赖的基础能力，必须最先完成。

### 1.1 新建 `src/hooks/useClickOutside.ts`
- 封装 `useClickOutside` 组合式函数，供所有下拉面板使用
- 支持互斥：打开新面板时关闭其他面板

### 1.2 修正设备状态徽标样式（DevicesPage.vue）
- PRD 规范：在线 `#52c41a`、离线 `#d9d9d9`、告警 `#ff4d4f`
- 自定义圆点颜色 + 文字颜色 + 背景色 + 边框色，不用 ant-design 默认 Tag

### 1.3 修正操作图标按钮颜色体系
- 涉及文件：ProjectMgmtPage.vue, DevicesPage.vue, SystemPage.vue
- 默认可点：`#1677ff`（而非当前 `#bfbfbf`）
- Hover 编辑/配置/复制：`#1677ff`
- Hover 删除/移除：`#ff4d4f`
- 无权限：`#d9d9d9` + `cursor: not-allowed` + Tooltip "暂无权限"
- 所有图标操作 hover 显示 Tooltip 文字

### 1.4 自定义 Tab 激活样式（全局）
- 底部 3px 蓝色下划线 `box-shadow: inset 0 -3px 0 0 #1677ff`
- 激活文字色 `#1677ff`，非激活 `#595959`

### 1.5 修正创建按钮禁用态（ProjectsPage.vue Modal）
- 名称空时按钮 `disabled` + `background: #bae0ff`

### 1.6 修正面包屑可点击层级
- 非末级层级 hover 变蓝可点击

---

## Phase 2: 项目列表页补全

### 2.1 头像下拉菜单（ProjectsPage.vue）
- 点击头像展开面板：
  - 用户名 + 邮箱（展示不可点击）
  - 个人中心（跳转 `/personal-center`）
  - 文档中心（占位，无跳转）
  - 退出登录（清空会话，跳转登录页）
- `useClickOutside` 点击外部关闭

### 2.2 语言切换下拉（ProjectsPage.vue）
- 点击展开下拉面板：中文 ✓ / English
- `useClickOutside` 关闭

### 2.3 移动端二维码下拉（ProjectsPage.vue）
- 点击展开面板：App 下载二维码 / 微信小程序二维码
- `useClickOutside` 关闭

### 2.4 项目卡片 Hover「进入项目」按钮
- Hover 时卡片底部显示全宽蓝色「进入项目」按钮
- 点击按钮 = 点击卡片 = 进入项目

### 2.5 项目卡片拖拽排序
- 安装 vuedraggable 或自定义实现
- 仅"我创建的项目"区支持拖拽排序

---

## Phase 3: 项目 Shell 补全（ProjectShell.vue）

### 3.1 项目切换器下拉
- 点击项目名称 + Key 区域展开面板
- 列出所有项目，当前项目高亮 + ✓ 标记
- 底部"所有项目"链接 → 返回 `/projects`
- 点击其他项目 → `enterProject` → 跳转 `/devices`

### 3.2 侧边栏折叠/展开
- 底部按钮点击切换：220px ↔ 64px
- 折叠态：Logo 区缩小，项目切换器仅文件夹图标
- 折叠态：菜单只显示图标，hover 显示 Tooltip

### 3.3 导航 Tab 跳转修正
- 点击「物联网」→ 跳转当前项目设备页 `/devices`（而非 `/projects`）
- 点击「人工智能」→ 占位

---

## Phase 4: 项目设置页补全（ProjectMgmtPage.vue）

### 4.1 编辑弹窗取消恢复原值
- `editName`/`editDesc` Modal 取消时将 `name`/`desc` 恢复为 `project` 原始值

### 4.2 成员操作图标 Tooltip + 权限色
- 编辑图标：editable=true → 蓝色，editable=false → 灰色+Tooltip"暂无权限"
- 删除图标：灰色，hover 红色 + Tooltip"移除成员"

### 4.3 移交项目弹窗
- 蓝色提示框 `#e6f4ff`：ℹ 转交后，您将成为管理员
- 用户下拉选择（列出全部成员 昵称+账号）
- 未选择时「确定」按钮禁用
- 确定后弹窗关闭（预留处理逻辑）

### 4.4 删除成员二次确认
- 点击删除图标 → 弹出确认框："确定要移除成员 XXX 吗？"

### 4.5 移除项目二次确认弹窗
- 红色图标 + 项目名加粗 + 不可撤销说明
- 「取消」/「确认移除（红色实心）」

### 4.6 更新授权弹窗
- 标题"更新授权"，授权码多行文本框（等宽字体，5 行）
- 「取消」/「确认更新」

---

## Phase 5: 用户详情页补全（MemberDetailPage.vue）

### 5.1 面包屑分层可点击
- `物联网 > 项目设置 > 用户详情`
- 点击「项目设置」→ 跳转 `/project-mgmt`

### 5.2 关联设备表格复选框 + 分页
- 添加 `row-selection` 列
- 添加分页组件：共 N 条 / 10 条/页 / 上一页/下一页/页码/前往第 X 页

### 5.3 设备名称蓝色可点击链接
- 点击设备名称 → 跳转设备详情页（需先新建路由占位）

### 5.4 设备表字段修正
- 设备类型列显示 `type` 而非 `product`
- 关联时间列使用独立 `linkedAt` 字段

### 5.5 添加关联设备弹窗
- 弹出设备选择 Modal（多选列表 + 搜索）
- 确认后添加到关联设备列表

### 5.6 移除关联设备
- 配合复选框选中，点击「移除关联设备」→ 二次确认

### 5.7 刷新按钮
- 「刷新」灰色描边按钮，占位功能

### 5.8 设置 Tab 移除成员按钮
- 底部添加「移除成员」红色文字边框按钮 + 二次确认

### 5.9 Tab 默认激活逻辑
- 从成员列表「编辑图标」进入 → 默认打开 settings Tab
- 从成员列表「关联设备数」进入 → 默认打开 devices Tab

---

## Phase 6: 缺失页面路由

### 6.1 个人中心页
- 新建 `PersonalCenterPage.vue`（占位页面）
- 添加路由 `/personal-center`

### 6.2 设备详情页
- 新建 `DeviceDetailPage.vue`（占位页面）
- 添加路由 `/device-detail/:id`

### 6.3 侧边栏预留页面
- 侧边栏菜单项指向的页面统一创建占位路由/组件
- 产品管理、设备分组、运维概览等 10+ 页面

---

## 实施顺序
按 Phase 1 → 6 依次进行，每 Phase 完成后验证构建。
