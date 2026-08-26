# 星纵物联 AIOT 平台 — 项目应用模块产品交互说明文档（PRD）

**版本：** v1.2
**日期：** 2026-08-17
**产品线：** IoT 设备管理平台 — 项目应用模块

---

## 版本改动记录


| 版本   | 日期         | 改动摘要                                                                                        |
| ---- | ---------- | ------------------------------------------------------------------------------------------- |
| v1.0 | 2026-08-10 | 初始版本：项目应用模块完整实现——应用配置页（卡片网格布局+搜索+导入弹窗）、应用详情页（基础信息Tab+设备绑定Tab）、应用卡片组件（emoji图标+状态标签+hover操作）； |
| v1.1 | 2026-08-17 | 新增「设备监控-设备管理」、「客流统计」应用                                                                      |
|      |            |                                                                                             |


---



## 一、产品概述



### 1.1 模块背景

项目应用模块是星纵物联 AIOT 平台的项目级功能模块，允许用户在项目内管理各类应用（如设备监控、客流统计、能耗看板等）。用户可启用/移除应用模块、配置应用基础信息、绑定设备到应用，以及通过应用模块的子菜单快速访问对应功能页面。

### 1.2 核心用户流程

```
项目列表 → 进入项目 Shell → 点击「项目应用」Tab
  ├─ 应用配置页
  │    ├─ 搜索应用（按名称过滤）
  │    ├─ 添加未启用应用（卡片 hover → 添加按钮）
  │    ├─ 移除已启用应用（卡片 hover → 移除按钮 → 二次确认）
  │    ├─ 导入应用（导入弹窗 → 文件导入/手动编辑 → 确认）
  │    └─ 编辑应用（卡片 hover → 编辑按钮 → 应用详情页）
  └─ 应用详情页
       ├─ 基础信息 Tab（表单编辑名称/图标/描述/版本/提供方 → 保存）
       └─ 设备绑定 Tab（左分组树 + 右设备列表）
            ├─ 添加绑定（弹窗多选设备 → 确认绑定）
            ├─ 单条解绑（操作列 Popconfirm 二次确认）
            ├─ 批量解绑（勾选 → 批量操作 → 批量解绑）
            └─ 批量移动（勾选 → 批量操作 → 选择目标分组 → 确认）
```

> **侧边栏动态生成：** 项目应用 Tab 下，侧边栏菜单根据已启用应用模块动态生成。固定项「应用配置」+ 已启用应用模块（含子菜单时渲染为 SubMenu，不含子菜单时渲染为 MenuItem）。

---



## 二、页面与交互说明



### 2.1 应用配置页

**路径：** `/app-config`
**入口：** 项目 Shell 顶部「项目应用」Tab，或侧边栏「应用配置」菜单项
**布局：** 项目 Shell 布局——顶部 Header + 左侧动态菜单 + 灰色内容区

#### 2.1.1 面包屑导航

```
项目应用 / 应用配置
```

- 「项目应用」为灰色层级文本
- 「应用配置」为当前页黑色文本



#### 2.1.2 搜索栏

**容器：** `Card`，圆角上 8px，`border-bottom: none`


| 控件   | 类型                          | 交互                   |
| ---- | --------------------------- | -------------------- |
| 搜索框  | `Input`，200px宽，`allowClear` | 按应用名称过滤（大小写不敏感），实时生效 |
| 搜索按钮 | 蓝色按钮（`SearchOutlined`）      | 确认搜索（当前实现筛选已随输入实时生效） |
| 重置按钮 | 灰色按钮（`ReloadOutlined`）      | 清空搜索关键词              |
| 导入应用 | 蓝色按钮（`ImportOutlined`）      | 打开「导入应用」弹窗（2.1.4）    |




#### 2.1.3 应用卡片网格

**容器：** `Card`，圆角下 8px

**统计条：** 显示"共 N 个应用，M 个已启用"

**卡片网格布局：** 一行 5 个，`flex-wrap` 自适应，`gap: 16px`。每个卡片宽度 `calc((100% - 64px) / 5)`，最小宽度 160px。

**应用卡片内容（AppCard 组件）：**


| 区域     | 内容                                                                                                                          |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| 右上角    | 状态标签 `Tag`：已启用（绿色 `green`）/ 未添加（灰色 `default`）                                                                               |
| 中间图片区域 | emoji 图标（48px），已启用背景 `#e6f4ff`，未添加背景 `#f5f5f5`，高度 120px                                                                     |
| 底部名称   | 应用名称（14px 加粗，居中，单行溢出省略）                                                                                                     |
| 子菜单标签  | 子菜单名称以顿号连接（如"设备概览、设备管理"），12px 灰色，仅含子菜单时显示                                                                                   |
| Hover  | 右上角浮出操作按钮（`opacity` 过渡 0.2s）：未添加状态显示添加按钮（蓝色 `PlusOutlined`）；已启用状态显示编辑按钮（跳转详情页）+ 移除按钮（红色 `DeleteOutlined`，`Popconfirm` 二次确认） |


**排序规则：** 已启用应用排前，未添加应用排后，各组内按搜索关键词匹配排序。

**添加应用后菜单栏显示对应应用模块名称**

#### 2.1.4 导入应用弹窗

**触发入口：** 点击搜索栏右侧「导入应用」按钮

**弹窗宽度：** 720px
**表单布局：** 水平标签 `label-col: { span: 4 }`，`wrapper-col: { span: 20 }`


| 字段   | 类型                        | 必填  | 说明                       |
| ---- | ------------------------- | --- | ------------------------ |
| 应用名称 | 单行输入框                     | 是   | 导入后应用名称，为空时提交提示"请输入应用名称" |
| 应用图标 | `Select` 下拉框，12个emoji选项   | 否   | 默认                       |
| 应用描述 | `Input.TextArea`，`rows=2` | 否   | —                        |
| 配置内容 | `Tabs` 切换：文件导入 / 手动编辑     | 否   | 见下方说明                    |


**配置内容 Tab：**


| Tab名称 | 交互说明                                                                                                                                       |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 文件导入  | `Upload` 按钮（`UploadOutlined`），支持 `.json / .yaml / .yml / .txt` 格式；文件选择后自动读取内容填充到代码预览框；若为 JSON 格式且含 `name`/`icon`/`description` 字段，自动回填上方表单 |
| 手动编辑  | `Input.TextArea`，等宽字体，`rows=8`，placeholder "请输入 JSON/YAML 配置内容"                                                                            |


**文件内容预览：** 文件导入模式下，若已读取文件内容，显示只读 `Input.TextArea`（等宽字体，灰色背景 `#f5f5f5`，`rows=6`）。

**提交规则：**

- 应用名称为空时提示"请输入应用名称"，不提交
- 提交后调用 `store.addAppModule`，应用状态默认为 `not-added`
- 自动生成 `id`（时间戳）和 `route`（格式 `/app-{timestamp}`）
- 关闭弹窗，提示"导入成功"

---



### 2.2 应用详情页

**路径：** `/app-detail/:id`
**入口：** 应用卡片 hover 操作区「编辑」按钮，或侧边栏点击已启用应用模块菜单项
**布局：** 项目 Shell 布局，左侧菜单不变，右侧内容区切换为详情页

#### 2.2.1 面包屑与返回

```
← 返回应用配置    项目应用 / 应用配置 / {应用名称}
```

- 左侧返回按钮（`ArrowLeftOutlined`，蓝色文字"返回应用配置"），点击跳转 `/app-config`
- 面包屑：「项目应用」灰色 / 「应用配置」灰色 / 应用名称黑色

**空状态：** 若应用模块不存在（URL 参数 `id` 匹配失败），居中显示"应用模块不存在或已被移除"及蓝色「返回应用配置」按钮。

#### 2.2.2 二级 Tab

**容器：** `Card`，圆角 8px，`body-style: { padding: 0 }`


| Tab名称 | key      | 说明                    |
| ----- | -------- | --------------------- |
| 基础信息  | `basic`  | 应用基础信息编辑表单（2.2.3）     |
| 设备绑定  | `device` | 设备绑定管理——左右分栏布局（2.2.4） |




#### 2.2.3 基础信息 Tab

**表单布局：** 单列垂直，`layout="vertical"`，最大宽度 600px


| 字段   | 类型                             | 必填  | 说明               |
| ---- | ------------------------------ | --- | ---------------- |
| 应用名称 | 单行输入框                          | 是   | 为空时提交提示"请输入应用名称" |
| 应用图标 | `Select` 下拉框，12个emoji选项（同导入弹窗） | 否   | —                |
| 应用描述 | `Input.TextArea`，`rows=3`      | 否   | —                |
| 版本号  | 单行输入框                          | 否   | —                |
| 提供方  | 单行输入框                          | 否   | —                |


**提交规则：**

- 应用名称为空时提示"请输入应用名称"，不提交
- 提交后调用 `store.editAppModule` 合并更新属性
- 提示"保存成功"



#### 2.2.4 设备绑定 Tab

**布局：** 左右分栏——左侧 280px 分组树面板 + 右侧自适应设备列表区，`min-height: 400px`

##### 左侧分组树面板（GroupTreePanel 共享组件）

**顶部控件：**


| 控件     | 类型                                         | 说明                              |
| ------ | ------------------------------------------ | ------------------------------- |
| 搜索分组   | `Input` + `SearchOutlined` 后缀，`allowClear` | 输入过滤分组名称（大小写不敏感），保留父链           |
| 新增分组按钮 | `Button type="primary" block`              | 全宽蓝色按钮，文案"新增分组"，打开新增分组弹窗（2.2.7） |


**树组件配置：**

- `Tree` 组件，根节点"全部"（不可操作），子节点为各分组（叶子节点 `isLeaf: true`）
- `show-line="{ showLeafIcon: false }"`，`block-node`
- `fieldNames="{ key: 'id', title: 'name' }"`
- 仅支持单层级分组（分组无子分组嵌套）
- 搜索时客户端过滤分组名称，保留匹配节点的祖先路径
- 默认展开"全部"根节点

**叶子节点操作按钮（常驻显示）：**


| 按钮  | 图标               | 说明                                                           |
| --- | ---------------- | ------------------------------------------------------------ |
| 编辑  | `EditOutlined`   | `j-permission-button type="link"`，打开编辑分组弹窗（2.2.7）            |
| 删除  | `DeleteOutlined` | `j-permission-button type="link" danger` + `popConfirm` 二次确认 |


**选中分组联动：** 点击分组节点后右侧设备列表联动刷新，仅显示该分组下且已绑定的设备；点击"全部"节点显示所有已绑定设备。删除分组后若当前选中该分组，重置选中态到"全部"。

**空状态：** `<Empty>` 提示"暂无数据"

##### 右侧已绑定设备列表（BoundTable 共享组件）

**搜索栏（与操作按钮同行布局）：**


| 控件     | 类型                                | 说明                      |
| ------ | --------------------------------- | ----------------------- |
| 搜索字段   | `Select` 下拉框，130px宽               | 选项：设备名称 / 设备状态          |
| 关键字    | `Input`，220px宽，`allowClear`       | 输入后按选中字段和匹配方式进行过滤       |
| 搜索按钮   | 蓝色按钮（`SearchOutlined`）            | 确认搜索                    |
| 重置按钮   | 灰色按钮（`ReloadOutlined`）            | 清空搜索关键词，恢复字段为"设备名称"     |
| 批量操作按钮 | `Dropdown` 下拉按钮，`disabled` 当无选中行时 | 下拉菜单：批量解绑 / 批量移动（2.2.6） |
| 添加绑定按钮 | 蓝色按钮（`LinkOutlined`）              | 打开添加绑定弹窗（2.2.5）         |


**已绑定设备表格列：**


| 列    | 说明                                                                   |
| ---- | -------------------------------------------------------------------- |
| 复选框  | 批量选择（`row-selection`），选中后可点击「批量操作」按钮                                 |
| 设备名称 | 蓝色加粗链接                                                               |
| 设备状态 | 圆点 + 文字标签徽标（在线-绿色 `#52c41a`、离线-红色 `#ff4d4f`、告警-橙色 `#faad14`），带背景色和边框 |
| 设备类型 | 文本                                                                   |
| 所属产品 | 文本                                                                   |
| 安装位置 | 文本，`ellipsis: true`                                                  |
| 操作   | 解绑按钮（红色文字，`Popconfirm` 二次确认"确认解绑？"）                                  |


**分页：** 默认每页 8 条，小型分页器，显示"共 N 台"。

**空状态：** `<Empty>` 提示"暂无绑定设备"，下方显示蓝色「添加绑定」按钮。

#### 2.2.5 添加绑定弹窗（AddBindModal 共享组件）

**触发入口：** 点击右侧「添加绑定」按钮

**弹窗宽度：** 720px
**弹窗标题：** 绑定设备

**搜索栏：**


| 控件   | 类型                          | 说明                    |
| ---- | --------------------------- | --------------------- |
| 搜索字段 | `Select` 下拉框，130px宽         | 选项：设备名称 / 设备状态 / 所属产品 |
| 匹配方式 | `Select` 下拉框，110px宽         | 选项：包含 / 不包含           |
| 关键字  | `Input`，220px宽，`allowClear` | 输入后按选中字段和匹配方式进行过滤     |
| 搜索按钮 | 蓝色按钮（`SearchOutlined`）      | 确认搜索                  |
| 重置按钮 | 灰色按钮（`ReloadOutlined`）      | 清空搜索关键词               |


> **搜索特殊处理：** 设备状态字段支持中文关键词映射（"在线"→`online`、"离线"→`offline`、"告警"→`alert`）。

**可选设备列表：**

- 自动排除已绑定到当前应用的设备
- 若左侧选中了分组，优先显示该分组下的未绑定设备；该分组下无未绑定设备时回退显示全部未绑定设备


| 列    | 说明                    |
| ---- | --------------------- |
| 复选框  | 多选模式（`row-selection`） |
| 设备名称 | 蓝色加粗链接                |
| 设备状态 | 圆点 + 文字标签徽标（同已绑定设备列表） |
| 设备类型 | 文本                    |
| 所属产品 | 文本                    |
| 安装位置 | 文本，`ellipsis: true`   |


**分页：** 每页 10 条，小型分页器，显示"共 N 条"。

**已选计数：** 选中设备后底部显示"已选择 N 条数据"。

**空状态：** `<Empty>` 提示"暂无可选择的数据"。

**提交规则：**

- 至少选择 1 个设备才可提交
- 逐个调用 `store.bindDeviceToApp` 绑定
- 提示"成功绑定 N 台设备"
- 关闭弹窗时自动重置搜索状态和选中状态



#### 2.2.6 批量操作

**批量操作下拉菜单：**


| 菜单项  | 图标                   | 说明                                                |
| ---- | -------------------- | ------------------------------------------------- |
| 批量解绑 | `DisconnectOutlined` | 二次确认后逐个调用 `store.unbindDeviceToApp` 解绑，提示"批量解绑成功" |
| 批量移动 | `SwapOutlined`       | 打开批量移动弹窗（见下方）                                     |


**批量移动弹窗：**

- 弹窗宽度：480px
- 弹窗标题：批量移动
- 内容：显示"已选择 N 台设备，请选择目标分组："+ `Select` 下拉框（选项来自 `store.deviceGroups`）
- 确认后逐个调用 `store.bindDeviceToGroup` 将设备绑定到目标分组
- 提示"已将 N 台设备移动到分组「{分组名称}」"

**批量操作前置条件：** 未选中任何行时批量操作按钮 `disabled`。

#### 2.2.7 分组新增/编辑弹窗

**触发入口：** 点击左侧分组树面板「新增分组」按钮或分组节点「编辑」按钮

**弹窗宽度：** 480px
**表单布局：** 单列垂直


| 字段   | 类型                                        | 必填  | 说明                |
| ---- | ----------------------------------------- | --- | ----------------- |
| 分组名称 | 单行输入框，`maxlength=64`                      | 是   | `rules: required` |
| 分组描述 | `Input.TextArea`，`rows=3`，`maxlength=200` | 否   | —                 |


**提交规则：**

- 分组名称为空时提示"请输入分组名称"
- 新增调用 `store.addDeviceGroup`，编辑调用 `store.editDeviceGroup`
- 操作完成后关闭弹窗，提示"新增成功"/"编辑成功"

---



### 2.3 动态侧边栏

项目应用 Tab 下，侧边栏菜单根据 `store.appModules` 中已启用模块动态生成，**非静态配置**。

**菜单结构：**

```
应用配置（固定项，key: "app-config"）
├─ 已启用应用模块A（key: "app-{id}"，有 children 时渲染为 SubMenu）
│    ├─ 子菜单1（key: "appchild-{childId}"）
│    └─ 子菜单2（key: "appchild-{childId}"）
├─ 已启用应用模块B（key: "app-{id}"，无 children 时渲染为 MenuItem）
└─ ...
```

**图标映射规则：**

- 固定项「应用配置」：使用 `Control` 图标（`ControlOutlined`）
- 应用模块菜单项：优先使用 emoji 图标（从 `appModuleIconMap` 计算属性获取），若无映射则使用 `AppModule` 图标（`AppstoreOutlined`）
- 应用子菜单项：使用子菜单的 `icon` 字段，若为空则使用 `AppModule` 图标

**默认选中/展开：**

- 在 `/app-detail` 页面时，选中对应应用模块菜单项（`app-{appId}`）
- 匹配应用子菜单路由时，选中对应子菜单项（`appchild-{childId}`）
- 默认展开所有含子菜单的已启用应用模块

**Tab 点击：** 点击「项目应用」Tab → 跳转 `/app-config`

---



### 2.5 设备管理页（设备监控子菜单）

**路径：** `/app-device-manage`
**入口：** 项目 Shell 顶部「项目应用」Tab → 侧边栏「设备监控」SubMenu → 「设备管理」子菜单项
**所属应用：** 设备监控（app1）
**布局：** 面包屑 + 状态统计卡片 + 筛选工具栏 + 左分组树/右设备卡片网格 + 分页栏

#### 2.5.1 面包屑导航

```
设备监控 / 设备管理
```

- 「设备监控」灰色层级文本
- 「设备管理」当前页黑色文本



#### 2.5.2 状态统计卡片

**容器：** `Row :gutter="16"`，4 列（`Col :span="6"`），每列一张 `Card size="small"`

**统计项（随筛选结果实时联动）：**


| 卡片  | 图标                 | 色值                      | 统计口径                           |
| --- | ------------------ | ----------------------- | ------------------------------ |
| 总数  | `DatabaseOutlined` | 蓝 `#1677ff` / `#e6f4ff` | 当前筛选范围内设备总数                    |
| 在线  | `WifiOutlined`     | 绿 `#52c41a` / `#f6ffed` | `status` ∈ {`online`, `alert`} |
| 离线  | `PoweroffOutlined` | 灰 `#8c8c8c` / `#fafafa` | `status` = `offline`           |
| 告警  | `WarningOutlined`  | 红 `#ff4d4f` / `#fff2f0` | `status` = `alert`             |


> 在线数 + 离线数 = 总数；告警为在线的子集。



#### 2.5.3 筛选工具栏

**容器：** 白色 `Card`，圆角 8px，`padding: 12px 20px`

**统一三件套搜索（与设备分组页/应用详情页设备绑定 Tab 一致）：**


| 控件   | 类型                                      | 说明                                   |
| ---- | --------------------------------------- | ------------------------------------ |
| 分组按钮 | `Button`，`type` 随面板显隐切换 primary/default | 切换左侧分组树面板显隐（`UnorderedListOutlined`） |
| 搜索字段 | `Select`，130px 宽                        | 选项：设备名称 / 产品Key / 在线状态 / 报警状态        |
| 匹配方式 | `Select`，110px 宽                        | 选项：包含 / 不包含                          |
| 关键字  | `Input`，220px 宽，`allowClear`            | 按选中字段 + 匹配方式过滤，回车确认                  |
| 搜索按钮 | 蓝色按钮（`SearchOutlined`）                  | 确认搜索（筛选随输入实时生效，按钮主要重置页码）             |
| 刷新按钮 | 灰色按钮（`ReloadOutlined`）                  | 清空所有筛选条件，提示"已刷新筛选条件"                 |




#### 2.5.4 左侧分组树

**复用共享组件** `GroupTreePanel`（见 6.1），数据源与「应用详情页-设备绑定 Tab」**完全一致**。


| 配置项                   | 值                              | 说明           |
| --------------------- | ------------------------------ | ------------ |
| `treeData`            | `store.deviceGroups` + "全部"根节点 | 同设备绑定页，单层级分组 |
| `showAddBtn`          | `false`                        | 监控页不提供新增分组   |
| `width`               | `260`                          | —            |
| `fieldNames`          | `{ key: 'id', title: 'name' }` | —            |
| `defaultSelectedKey`  | `'all'`                        | 默认选中"全部"     |
| `defaultExpandedKeys` | `['all']`                      | 默认展开"全部"根节点  |
| `title`               | `'设备分组'`                       | 面板标题         |


**选中联动：** 选中分组后右侧卡片网格仅显示该分组下设备（通过 `store.groupDeviceBindings` 过滤）；选"全部"显示应用绑定范围内全部设备。

#### 2.5.5 设备卡片网格

**设备范围：** 「设备监控」应用（app1）`boundDevices` 绑定范围内的设备（`store.devices` 过滤）。

**网格布局：** CSS Grid，`grid-template-columns: repeat(auto-fill, minmax(340px, 1fr))`，`gap: 16px`（大屏 4 列自适应）。

**卡片结构（自上而下）：**

##### 1. 卡片头部


| 区域       | 内容                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------- |
| 设备名称     | 14px 加粗黑色，单行溢出省略                                                                                    |
| 右上角 WiFi | `WifiOutlined` 图标（18px），颜色按状态：离线灰 `#bfbfbf`、在线满信号绿 `#52c41a`、弱信号橙 `#faad14`；`Tooltip` 显示「在线/离线/信号弱」 |




##### 2. 卡片主体（左 + 右）

**左侧（96px 宽，flex column 居中）：**


| 区域   | 内容                                       |
| ---- | ---------------------------------------- |
| 实物图  | 72×72 色块（圆角 10px）                        |
| 状态标签 | 实物图下方居中，圆点+文字徽标：正常-绿、告警-红、离线-灰（代表通信告警状态） |


**右侧（遥测数据，两列 grid：56px label / 1fr value）：**

按设备类型动态显示遥测字段，无值显示 `-` 占位：


|     |     |
| --- | --- |
|     |     |
|     |     |
|     |     |


> **「状态」字段显示设备上报的业务属性状态** `propStatus`**，与卡片左下角状态标签（在线/离线/告警）独立。** 异常业务状态（超标/漏水/开门/已触发等）标红 `#ff4d4f`，正常态（正常/关门）默认深色 `#262626`。



##### 3. 底部操作行


| 区域   | 内容                                                                                 |
| ---- | ---------------------------------------------------------------------------------- |
| 更新时间 | 12px 灰色，"更新时间：YYYY-MM-DD HH:mm:ss"（取 `updateTime`，无则 `lastOnline`，再无 `-`）          |
| 更新按钮 | `Button size="small"`（`ReloadOutlined`），手动刷新该设备遥测，更新时间为当前时刻、温湿度微调，提示"「{设备名}」数据已更新" |
| 详情按钮 | `点击详情出现抽屉弹窗，显示完整设备属性`                                                              |


---



### 2.6 客流统计页

**路径：** `/app-passenger-flow`
**入口：** 项目 Shell 顶部「项目应用」Tab → 侧边栏「客流统计」菜单项
**所属应用：** 客流统计（app2）
**布局：** 面包屑 + 分组统计卡片行 + 走势图 + 设备卡片网格 + 设备详情抽屉
**数据关联：** 设备/分组数据从 Pinia store 派生，与「应用详情页-设备绑定 Tab」（app2 编辑）共享同一数据源

#### 2.6.1 面包屑导航

```
项目应用 / 客流统计
```

- 「项目应用」灰色层级文本
- 「客流统计」当前页黑色文本



#### 2.6.2 分组统计卡片行

**容器：** flex 横向滚动容器（`overflow-x: auto`、`flex-wrap: nowrap`），每卡片 `flex: 0 0 calc(25% - 12px)`（默认每行 4 个）、`min-width: 220px`，超出分组可横向滑动。

**滚动条：** 默认隐藏（`scrollbar-width: none` + `::-webkit-scrollbar { height: 0 }`），鼠标移入容器时显示（`scrollbar-width: thin` + height 6px + 灰色 thumb `#d1d5db`）。

**卡片内容（数据来源** `store.deviceGroups`**，与设备绑定 Tab 分组树一致）：**


| 区域  | 内容                                                  |
| --- | --------------------------------------------------- |
| 标题  | 分组名称（13px 加粗灰色），左侧 3px 蓝色竖条                         |
| 统计  | 三列：总人数 / 进人数（绿 `#16a34a`）/ 出人数（橙 `#f59e0b`），22px 加粗 |


**人数计算：** 该分组下  已绑定设备上报的进出人数属性值。

#### 2.6.3 走势图

**容器：** 白色卡片，echarts 折线图（高度 260px），三条线：总人数（蓝 `#3b82f6`，带渐变面积）/ 进人数（绿 `#10b981`）/ 出人数（橙 `#f59e0b`）。

**工具栏：**


| 控件   | 类型                            | 说明                                                        |
| ---- | ----------------------------- | --------------------------------------------------------- |
| 分组下拉 | `Select`，160px                | 选项：全部分组 + `store.deviceGroups`                            |
| 开始日期 | `<input type="date">`，140px   | `:max` 当日                                                 |
| 结束日期 | `<input type="date">`，140px   | `:max` 当日                                                 |
| 聚合方式 | `Select`，110px，8 选项           | 不聚合 / 5分钟 / 10分钟 / 15分钟 / 30分钟 / 1小时 / 1天 / 1月（不显示小数点后数值） |
| 查询按钮 | 蓝色按钮（默认尺寸）                    | 校验开始≤结束（否则提示"开始日期不能晚于结束日期"），刷新走势数据                        |
| 导出按钮 | 灰色按钮（`DownloadOutlined`，默认尺寸） | 导出 表格，文件名含日期+聚合方式                                         |




#### 2.6.4 设备卡片网格

**设备范围：** `显示所有绑定设备`

**网格布局：** CSS Grid，`grid-template-columns: repeat(4, 1fr)`，`gap: 16px`。

**筛选栏：**


| 控件   | 类型                         | 说明                             |
| ---- | -------------------------- | ------------------------------ |
| 分组下拉 | `Select`，160px             | 选项：全部分组 + `store.deviceGroups` |
| 搜索框  | `Input`，220px，`allowClear` | 按设备名称 / ID 过滤，回车确认             |
| 搜索按钮 | 蓝色按钮（`SearchOutlined`）     | 重置到第 1 页                       |


**卡片结构（自上而下）：**


| 区域   | 内容                                    |
| ---- | ------------------------------------- |
| 头部   | 左：设备名称（13px 加粗，溢出省略）；右：状态标签（圆点+文字，两态） |
| 统计   | 三列：总人数 / 进人数（绿）/ 出人数（橙），18px 加粗       |
| 选中属性 | 抽屉选中的上报属性（>2 项滚动），label:value 两列，值蓝色  |


**设备状态（两态）：** `online` + `alert` → 在线（绿 `#16a34a` / `#f0fdf4`）；`offline` → 离线（灰 `#9ca3af` / `#f3f4f6`）。

**分页：** 默认每页 4，可选 4/8/12，显示"共 N 条" + 快速跳转 + 条数切换；筛选变化自动回第 1 页。

**空状态：** `<Empty>` 提示"暂无绑定设备，请到「应用配置-客流统计-设备绑定」添加"。

#### 2.6.5 设备详情抽屉

**触发：** 点击设备卡片。**宽度：** 1100px（右侧抽屉）。

**标题区：** 设备名称（16px 加粗）+ 状态标签（两态）+ 设备 Key（灰色 monospace `#9ca3af`）。

**Tab：** 概览 / 热度图 / 运动轨迹。

##### 概览

**上报数据属性卡片（4 列 grid，可点击选中 → 同步到设备卡片下方展示）：**


| 区域  | 内容                                                                                                                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------- |
| 左   | 属性名称（13px 灰色）                                                                                                                |
| 右上角 | 选中勾（`CheckOutlined`，仅选中时）+ 历史记录（`HistoryOutlined`）+ 历史走势（`LineChartOutlined`），蓝色 `#2563eb`，历史/走势图标 `@click.stop` 阻止冒泡，弹出占位提示 |
| 值   | 20px 加粗 + 单位                                                                                                                 |
| 时间  | 10px 灰色                                                                                                                      |


**下发数据属性卡片：** 同上报卡片，只读，无操作图标。

##### 热度图

**echarts effectScatter** 散点图，覆盖在监控画面背景（深色 `#1a1d23` 占位）上。


| 控件   | 说明                                             |
| ---- | ---------------------------------------------- |
| 时间范围 | `<input type="datetime-local">` 开始/结束（默认近 24h） |
| 查询   | 生成 50 条区域热度 mock（时间/热力值/区域/备注），刷新散点            |
| 导出数据 | 导出 CSV（时间,热力值,区域,备注）                           |
| 导出图片 | 导出 PNG                                         |


**图例：** 右下角"热度示意图"（低-绿 `#22c55e` / 中-黄 `#eab308` / 高-红 `#ef4444`）。

##### 运动轨迹

**echarts line** 轨迹线（绿色发光 `#00ff00`，带半透明面积），覆盖在监控画面背景上。

- 轨迹 mock 80 点（时间/X/Y/速度，坐标 clamp 0-1000）
- 右下角"运动轨迹"图例

> **图表生命周期：** 抽屉 Tab 切换时延迟初始化对应 echarts 实例（`nextTick` + 60ms，确保 DOM 渲染与抽屉动画完成）；抽屉关闭/组件卸载时 `dispose` 全部图表实例；`window resize` 自适应重绘。

---



## 三、状态数据结构

```typescript
// 应用模块子菜单项
interface AppModuleChild {
  id: string;           // 子菜单唯一标识
  name: string;         // 子菜单名称
  route: string;        // 子菜单路由路径
  icon?: string;        // 子菜单图标（可选）
}

// 应用模块
interface AppModule {
  id: string;
  name: string;           // 应用名称
  icon: string;           // 应用图标（emoji）
  description: string;    // 应用描述
  status: 'enabled' | 'not-added';  // 已启用 / 未添加（默认未添加）
  route: string;           // 路由路径（如 '/app-device-monitor'）
  version?: string;       // 应用版本号
  provider?: string;      // 应用提供方
  boundDevices?: string[];  // 已绑定的设备ID列表
  children?: AppModuleChild[];  // 二级菜单列表（可选）
}

// 设备分组实体
interface DeviceGroup {
  id: string;
  name: string;            // 分组名称
  deviceCount: number;     // 设备数量
  description: string;     // 分组描述
  createTime: string;      // 创建时间
}

// 分组-设备绑定关系
interface GroupDeviceBinding {
  id: string;              // 绑定记录ID
  groupId: string;         // 分组ID
  deviceId: string;        // 设备ID
}

// 设备实体（绑定模块 + 设备监控使用）
interface Device {
  id: string;
  name: string;
  status: "online" | "offline" | "alert";   // 通信告警状态：在线/离线/告警
  type: string;                              // 设备类型（网关/传感器/检测仪/计量仪/报警器/控制器/视频）
  product: string;
  location?: string;                         // 安装位置
  lastOnline: string;
  // 设备监控遥测数据（可选，按设备类型动态展示）
  battery?: number;            // 电池电量(%)
  temperature?: number;        // 温度(℃)
  humidity?: number;           // 湿度(%)
  co2?: number;                // CO2 浓度(ppm)
  doorState?: 'open' | 'closed';  // 门磁开关状态
  tamper?: boolean;            // 防拆触发(true=已触发)
  wifiSignal?: number;         // 信号强度档位(0-4)
  signalType?: string;         // 通信方式(WiFi/LoRa/Zigbee/NB-IoT/以太网)
  updateTime?: string;         // 最近一次遥测上报时间(YYYY-MM-DD HH:mm:ss)
  propStatus?: string;         // 业务属性状态：设备上报的业务状态(正常/超标/漏水/高温/超压/开门等)，与在线/离线/告警独立
}
```



## 四、页面路由关系图

```
/app-config（应用配置页）
  └─ /app-detail/:id（应用详情页）
       ├─ 基础信息 Tab（表单编辑）
       └─ 设备绑定 Tab
            ├─ 添加绑定弹窗
            ├─ 批量移动弹窗
            └─ 分组新增/编辑弹窗

/app-device-monitor（设备监控 - 占位）
  ├─ /app-device-overview（设备概览 - 占位）
  └─ /app-device-manage（设备管理 - 已实现，见 2.5）
/app-passenger-flow（客流统计 - 已实现，见 2.6）
/app-energy-dashboard（能耗看板 - 占位）
  ├─ /app-energy-overview（电能概览 - 占位）
  └─ /app-energy-stats（能耗统计 - 占位）
/app-alarm-info（告警信息 - 占位）
```

**所有路由均嵌套在** `ProjectShell` **布局下。**

**返回逻辑：**


| 当前页   | 返回目标     | 方式               |
| ----- | -------- | ---------------- |
| 应用配置页 | 项目 Shell | 顶部 Tab 切换        |
| 应用详情页 | 应用配置页    | 返回按钮 / 面包屑「应用配置」 |
| 占位页面  | 应用配置页    | 侧边栏菜单切换          |


---



## 五、Pinia Store 操作


| 状态/函数                                      | 说明                                                 |
| ------------------------------------------ | -------------------------------------------------- |
| `appModules`                               | `ref<AppModule[]>`，应用模块列表                          |
| `addAppModule(data)`                       | 新增应用模块，默认 `status='not-added'`，自动生成 `id` 和 `route` |
| `enableAppModule(id)`                      | 将 `status` 改为 `'enabled'`                          |
| `disableAppModule(id)`                     | 将 `status` 改为 `'not-added'`                        |
| `removeAppModule(id)`                      | 从数组中移除                                             |
| `editAppModule(id, data)`                  | 合并更新属性                                             |
| `bindDeviceToApp(appId, deviceId)`         | 向 `app.boundDevices` 追加设备ID（防重复）                   |
| `unbindDeviceFromApp(appId, deviceId)`     | 从 `app.boundDevices` 移除设备ID                        |
| `deviceGroups`                             | `ref<DeviceGroup[]>`，设备分组列表                        |
| `addDeviceGroup(data)`                     | 新增分组                                               |
| `editDeviceGroup(id, data)`                | 编辑分组                                               |
| `deleteDeviceGroup(id)`                    | 删除分组，同时删除该分组下所有设备绑定关系                              |
| `bindDeviceToGroup(groupId, deviceId)`     | 绑定设备到分组，防重复，更新分组设备数量                               |
| `unbindDeviceFromGroup(groupId, deviceId)` | 从分组解绑设备，更新分组设备数量                                   |
| `groupDeviceBindings`                      | `ref<GroupDeviceBinding[]>`，分组-设备绑定关系              |
| `devices`                                  | `ref<Device[]>`，设备列表                               |


---



## 六、共享绑定组件



### 6.1 GroupTreePanel（分组树面板）

**路径：** `src/components/binding/GroupTreePanel.vue`

**功能：** 通用分组树面板组件，支持搜索过滤、新增按钮、节点操作按钮自定义。

**Props：**


| 属性                    | 类型                          | 默认值                            | 说明                        |
| --------------------- | --------------------------- | ------------------------------ | ------------------------- |
| `treeData`            | `any[]`                     | —                              | Ant Design Tree 格式数据      |
| `searchPlaceholder`   | `string`                    | `'搜索'`                         | 搜索框提示文案                   |
| `showAddBtn`          | `boolean`                   | `true`                         | 是否显示新增按钮                  |
| `addBtnText`          | `string`                    | `'新增'`                         | 新增按钮文案                    |
| `width`               | `number`                    | `280`                          | 面板宽度（px）                  |
| `fieldNames`          | `{ key, title, children? }` | `{ key: 'id', title: 'name' }` | Tree 字段映射                 |
| `showLine`            | `object                     | boolean`                       | `{ showLeafIcon: false }` |
| `title`               | `string`                    | `''`                           | 面板标题                      |
| `titleIcon`           | `Component`                 | —                              | 标题图标组件                    |
| `defaultSelectedKey`  | `string`                    | `''`                           | 默认选中节点 key                |
| `defaultExpandedKeys` | `string[]`                  | `[]`                           | 默认展开的 keys                |


**Events：**


| 事件       | 参数               | 说明       |
| -------- | ---------------- | -------- |
| `select` | `keys: string[]` | 选中节点回调   |
| `add`    | `parent?: any`   | 新增按钮点击回调 |
| `edit`   | `node: any`      | 编辑节点回调   |
| `delete` | `node: any`      | 删除节点回调   |
| `expand` | `keys: string[]` | 展开/折叠回调  |


**Slots：**


| 插槽名           | 作用域参数      | 说明       |
| ------------- | ---------- | -------- |
| `nodeActions` | `{ node }` | 节点操作按钮区域 |
| `addBtnIcon`  | —          | 新增按钮图标   |


**搜索过滤：** 保留匹配节点的祖先路径，大小写不敏感。

---



### 6.2 BoundTable（已绑定设备列表）

**路径：** `src/components/binding/BoundTable.vue`

**功能：** 通用已绑定数据列表组件，支持搜索、批量操作、单条解绑、批量移动。

**Props：**


| 属性                  | 类型                   | 默认值                    | 说明                               |
| ------------------- | -------------------- | ---------------------- | -------------------------------- |
| `columns`           | `any[]`              | —                      | 表格列配置                            |
| `dataSource`        | `any[]`              | —                      | 数据源                              |
| `rowKey`            | `string`             | `'id'`                 | 行唯一标识字段                          |
| `addBtnText`        | `string`             | `'添加绑定'`               | 添加绑定按钮文案                         |
| `showBatchAction`   | `boolean`            | `true`                 | 是否显示批量操作按钮                       |
| `batchActionText`   | `string`             | `'批量操作'`               | 批量操作按钮文案                         |
| `emptyText`         | `string`             | `'暂无绑定数据'`             | 空状态文案                            |
| `pagination`        | `false               | TablePaginationConfig` | `{ pageSize: 8, size: 'small' }` |
| `scroll`            | `object`             | `{ x: 500 }`           | 表格滚动配置                           |
| `size`              | `'small'             | 'middle'               | 'large'`                         |
| `showSearch`        | `boolean`            | `false`                | 是否显示搜索栏                          |
| `searchFields`      | `{ label, value }[]` | `[]`                   | 搜索字段选项                           |
| `searchPlaceholder` | `string`             | `'请输入关键字'`             | 搜索提示文案                           |
| `batchMoveGroups`   | `{ id, name }[]`     | `[]`                   | 批量移动可选分组列表                       |


**Events：**


| 事件            | 参数                                         | 说明       |
| ------------- | ------------------------------------------ | -------- |
| `add`         | —                                          | 添加绑定按钮点击 |
| `unbind`      | `record: any`                              | 单条解绑回调   |
| `batchUnbind` | `ids: string[]`                            | 批量解绑回调   |
| `batchMove`   | `{ ids: string[], targetGroupId: string }` | 批量移动回调   |
| `search`      | `{ field: string, keyword: string }`       | 搜索回调     |


**Slots：**


| 插槽名          | 作用域参数                | 说明         |
| ------------ | -------------------- | ---------- |
| `bodyCell`   | `{ column, record }` | 自定义表格单元格渲染 |
| `emptyExtra` | —                    | 空状态额外内容    |
| `moveModal`  | —                    | 自定义批量移动弹窗  |


**批量操作菜单：** 批量解绑（`DisconnectOutlined`）+ 批量移动（`SwapOutlined`）。

---



### 6.3 AddBindModal（添加绑定弹窗）

**路径：** `src/components/binding/AddBindModal.vue`

**功能：** 通用添加绑定弹窗组件，支持搜索过滤、多选确认。

**Props：**


| 属性                  | 类型                   | 默认值        | 说明          |
| ------------------- | -------------------- | ---------- | ----------- |
| `visible`           | `boolean`            | —          | 弹窗显隐        |
| `title`             | `string`             | `'添加绑定'`   | 弹窗标题        |
| `dataSource`        | `any[]`              | —          | 可选列表数据      |
| `columns`           | `any[]`              | —          | 表格列配置       |
| `width`             | `number`             | `720`      | 弹窗宽度（px）    |
| `rowKey`            | `string`             | `'id'`     | 行唯一标识字段     |
| `showSearch`        | `boolean`            | `false`    | 是否显示搜索栏     |
| `searchFields`      | `{ label, value }[]` | `[]`       | 搜索字段下拉选项    |
| `searchPlaceholder` | `string`             | `'请输入关键字'` | 搜索关键词提示文案   |
| `searchMode`        | `'include'           | 'exclude'` | `'include'` |


**Events：**


| 事件        | 参数                                   | 说明      |
| --------- | ------------------------------------ | ------- |
| `confirm` | `selectedIds: string[]`              | 确认绑定回调  |
| `cancel`  | —                                    | 取消/关闭回调 |
| `search`  | `{ field: string, keyword: string }` | 搜索回调    |


**Slots：**


| 插槽名        | 作用域参数                | 说明         |
| ---------- | -------------------- | ---------- |
| `bodyCell` | `{ column, record }` | 自定义表格单元格渲染 |


**搜索过滤：** 支持字段选择 + 包含/不包含模式；状态字段支持中文关键词映射；无 `searchFields` 配置时全字段模糊搜索。

**弹窗生命周期：** `destroyOnClose` + `afterClose` 自动重置搜索状态和选中状态。

---



## 七、设计规范摘要



### 色彩


| 用途      | 色值                    |
| ------- | --------------------- |
| 主色（蓝）   | `#1677ff`             |
| 已启用应用背景 | `#e6f4ff`             |
| 未添加应用背景 | `#f5f5f5`             |
| 在线状态（绿） | `#52c41a` / `#f6ffed` |
| 离线状态（红） | `#ff4d4f` / `#fff2f0` |
| 告警状态（橙） | `#faad14` / `#fffbe6` |
| 卡片边框    | `#f0f0f0`             |
| 辅助文字    | `#8c8c8c`             |




### 字体


| 类型            | 字体                                  |
| ------------- | ----------------------------------- |
| 界面文字          | Inter, PingFang SC, Microsoft YaHei |
| 等宽（Key/ID/代码） | Geist Mono, JetBrains Mono          |




### 交互规格


| 元素        | 规格                                                                       |
| --------- | ------------------------------------------------------------------------ |
| 卡片网格      | 一行 5 个，`gap: 16px`，宽度 `calc((100% - 64px) / 5)`                          |
| 卡片图片区域    | 高度 120px，emoji 48px                                                      |
| 卡片 hover  | 右上角浮出操作按钮，`opacity` 过渡 0.2s，`z-index: 2`                                 |
| 分组树面板宽度   | 280px                                                                    |
| 弹窗宽度      | 应用导入 720px / 添加绑定 720px / 分组新增编辑 480px / 批量移动 480px                      |
| 表格分页      | 设备绑定 Tab 每页 8 条 / 添加绑定弹窗每页 10 条                                          |
| 面包屑分隔符    | `/`，灰色 `#8c8c8c` / 当前页黑色 `#262626`                                       |
| 设备卡片网格    | `auto-fill minmax(340px, 1fr)`，`gap: 16px`，大屏 4 列自适应                     |
| 设备卡片实物图   | 72×72 色块（圆角 10px），emoji 48px，按类型映射图标与主题色                                 |
| 设备卡片遥测区   | 两列 grid（56px label / 1fr value），按类型动态字段，无值 `-`                           |
| 业务状态标红    | 异常 `propStatus` / `doorState=open` / `tamper=true` 标红 `#ff4d4f`          |
| 设备管理分页    | 每页 12/24/48，显示总数 + 快速跳转 + 条数切换                                           |
| 客流分组卡片行   | flex 横向滑动，每行 4 个（`calc(25% - 12px)`，`min-width: 220px`），滚动条默认隐藏、hover 显示 |
| 客流走势图聚合   | 8 种：不聚合 / 5 / 10 / 15 / 30 分钟 / 1 小时 / 1 天 / 1 月；分钟级上限 300 点             |
| 客流设备状态    | 两态：`online`+`alert`→在线（绿）、`offline`→离线（灰）                                |
| 客流设备卡片    | 4 列 grid，头部（名称 + 状态标签右上角）+ 总/进/出 + 选中上报属性                                |
| 客流详情抽屉    | 1100px，标题=名称+状态+Key；概览属性卡片右上角（选中勾 / 历史记录 / 历史走势图标）；热度图 + 运动轨迹（echarts）   |
| 全局 locale | `ConfigProvider` `zhCN` + dayjs `zh-cn`，分页 page/goto 等中文化                |


---



## 八、文件清单


| 文件路径                                                        | 说明                                             |
| ----------------------------------------------------------- | ---------------------------------------------- |
| `src/types/index.ts`                                        | 类型定义：AppModuleChild, AppModule 接口              |
| `src/data/projects.ts`                                      | Mock 数据：MOCK_APP_MODULES 常量                    |
| `src/stores/app.ts`                                         | Store：appModules 状态 + 8 个操作函数                  |
| `src/modules/app-manager-ui/views/AppConfigPage.vue`        | 页面：应用配置主页面                                     |
| `src/modules/app-manager-ui/views/AppDetailPage.vue`        | 页面：应用详情页（基础信息+设备绑定）                            |
| `src/modules/app-manager-ui/views/AppDeviceManagePage.vue`  | 页面：设备管理（设备监控子菜单，卡片网格+遥测）                       |
| `src/modules/app-manager-ui/views/AppPassengerFlowPage.vue` | 页面：客流统计（echarts 走势图+热度图+运动轨迹，与设备绑定数据关联）        |
| `src/App.vue`                                               | 根布局：`ConfigProvider` 中文 locale（zhCN）+ AI 智能体挂件 |
| `src/modules/app-manager-ui/views/AppCard.vue`              | 组件：应用卡片                                        |
| `src/layouts/ProjectShell.vue`                              | 集成：动态侧边栏/Tab/路由/图标映射                           |
| `src/router/index.ts`                                       | 路由：2 个实际页面 + 8 个占位路由                           |
| `src/constants/sidebar.ts`                                  | 侧边栏：无直接 AppModule 配置（动态生成）                     |
| `src/components/binding/GroupTreePanel.vue`                 | 共享组件：分组树面板                                     |
| `src/components/binding/AddBindModal.vue`                   | 共享组件：添加绑定弹窗                                    |
| `src/components/binding/BoundTable.vue`                     | 共享组件：已绑定设备列表                                   |


