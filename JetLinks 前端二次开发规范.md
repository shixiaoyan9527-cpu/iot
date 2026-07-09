# JetLinks 前端二次开发规范

> 适用范围：`jetlinks-ui-vue` 2.11。  
> 依据：本地源码、`JetLinks 开源版 2.11 架构与项目结构说明.md`、语雀开发手册中前端框架和技术栈相关内容。源码与文档不一致时，以当前源码为准。

## 1. 技术栈与运行环境

| 项 | 规范 |
| --- | --- |
| 框架 | Vue 3 + TypeScript，优先使用 `<script setup lang="ts">`。 |
| 构建 | Vite 7，构建配置集中在 `vite.config.ts` 和 `configs/`。 |
| 包管理 | 使用 pnpm，模块包位于 `src/modules/*`。 |
| Node | 当前 `package.json` 要求 `>=22.18.0`。 |
| UI | Ant Design Vue 4，项目内二次封装组件以 `j-*`、`pro-*`、`FullPage` 等为主。 |
| 请求 | 统一使用 `@jetlinks-web/core` 的 `request`，不要直接创建新的 axios 实例。 |
| 状态 | 使用 Pinia，主应用 Store 位于 `src/store`。 |
| 路由 | 主应用和模块页面采用约定式动态路由，页面入口通常是 `views/**/index.vue`。 |
| 国际化 | 使用 Vue I18n，新增用户可见文案应进入 locales，不要散落硬编码。 |
| 测试 | 项目脚本为 `pnpm test`，底层使用 Playwright。 |

## 2. 目录与模块组织

新增功能优先放到对应业务模块：

| 业务 | 推荐位置 |
| --- | --- |
| 系统管理、用户、角色、菜单、字典 | `src/modules/authentication-manager-ui` |
| 设备、产品、物模型、协议、接入、网络组件 | `src/modules/device-manager-ui` |
| 通知配置、模板、通知记录 | `src/modules/notify-manager-ui` |
| 规则、场景、告警 | `src/modules/rule-engine-manager-ui` |
| 主应用公共能力 | `src/api`、`src/components`、`src/hooks`、`src/store`、`src/utils` |

模块内部建议保持以下结构：

```text
src/modules/<module-name>/
  api/          # 当前模块接口封装
  assets/       # 当前模块静态资源
  components/   # 当前模块复用组件
  hooks/        # 当前模块组合式逻辑
  locales/      # 当前模块国际化资源
  views/        # 页面
  style/        # 模块样式变量或局部样式
  register.ts   # 模块注册入口
  package.json  # 模块包名, 用于 @<package-name> alias
```

`configs/plugin/modules.ts` 会扫描 `src/modules/*/package.json` 并注册别名，模块内跨目录引用优先使用模块别名，例如：

```ts
import { getPermission_api } from '@authentication-manager-ui/api/system/permission'
```

## 3. 命名规范

| 对象 | 规范 |
| --- | --- |
| Vue 页面组件 | 页面目录使用业务语义，入口文件为 `index.vue`。组件名使用 PascalCase。 |
| 组合式函数 | 使用 `useXxx`，放在 `hooks/` 或页面局部。 |
| Store | 使用 `useXxxStore`，例如 `useAuthStore`。 |
| API 函数 | 使用动词 + 资源名，例如 `queryPage`、`getDetail`、`saveConfig`、`deleteConfig`。已有模块若使用 `_api` 后缀，局部保持一致即可。 |
| 权限码 | 使用 `模块/资源:动作`，例如 `system/Permission:add`。 |
| TypeScript 类型 | 使用 PascalCase，接口/类型放在 `typing.ts`、`typings.ts`、`types.ts` 或模块 `types/`。 |
| 样式类名 | 使用语义化 kebab-case，避免全局泛名污染。 |

## 4. API 封装规范

### 4.1 基本要求

1. 所有接口调用必须集中封装到 `api/` 文件中，页面组件不要直接拼散落的请求。
2. 统一从 `@jetlinks-web/core` 引入 `request`。
3. 请求路径必须与后端 Controller 保持一致，优先沿用 JetLinks 现有 REST 风格。
4. 能标注返回类型时要标注，尤其是详情、枚举、配置元数据、复杂表格数据。
5. 下载、导出、文件流接口必须显式设置 `responseType: 'blob'`。
6. 需要隐藏全局错误提示的接口，使用请求配置里的 `hiddenError`，不要在 `catch` 中吞掉所有异常。

示例：

```ts
import { request } from '@jetlinks-web/core'

export interface DemoEntity {
  id: string
  name: string
  state: 0 | 1
}

export const queryDemoPage = (data: Record<string, any>) =>
  request.post('/demo/_query', data)

export const queryDemoNoPaging = (data?: Record<string, any>) =>
  request.post<DemoEntity[]>('/demo/_query/no-paging', data)

export const getDemoDetail = (id: string) =>
  request.get<DemoEntity>(`/demo/${id}`)

export const saveDemo = (data: Partial<DemoEntity>) =>
  request.patch('/demo', data)

export const deleteDemo = (id: string) =>
  request.remove(`/demo/${id}`)

export const exportDemo = (data: Record<string, any>) =>
  request.post('/demo/export.xlsx', data, { responseType: 'blob' })
```

### 4.2 JetLinks 常见接口路径约定

| 场景 | 路径风格 |
| --- | --- |
| 分页动态查询 | `POST /resource/_query` |
| 不分页动态查询 | `POST /resource/_query/no-paging` |
| 详情 | `GET /resource/{id}` |
| 新增 | `POST /resource` 或后端通用 CRUD 默认新增接口 |
| 保存/覆盖 | `PATCH /resource` 或 `PATCH /resource/{id}/_save` |
| 修改 | `PUT /resource/{id}` |
| 删除 | `DELETE /resource/{id}` 或业务批量删除接口 |
| 启用/禁用/发布 | `POST /resource/{id}/enable`、`POST /resource/{id}/disable`、`POST /resource/{id}/deploy` |
| 校验 | `GET /resource/id/_validate`、`POST /resource/_exists` |

前端新增接口不要自行发明路径语义。后端如果是 `ReactiveServiceCrudController`，优先使用 hsweb 通用 CRUD 路径。

### 4.3 查询参数规范

JetLinks 后端大量使用 `QueryParamEntity`，前端查询应统一传递动态查询对象：

```ts
const params = {
  paging: true,
  pageIndex: 0,
  pageSize: 12,
  terms: [
    {
      column: 'name',
      termType: 'like',
      value: keyword
    }
  ],
  sorts: [
    { name: 'createTime', order: 'desc' }
  ]
}
```

页面中使用 `pro-search`、`j-pro-table` 时，优先让组件维护查询入参：

```vue
<pro-search :columns="columns" target="demo-list" @search="params = $event" />
<j-pro-table
  ref="tableRef"
  :columns="columns"
  :request="queryDemoPage"
  :params="params"
/>
```

## 5. 页面开发规范

### 5.1 页面结构

后台列表页面优先沿用项目已有结构：

```vue
<template>
  <j-page-container>
    <pro-search :columns="columns" target="demo" @search="handleSearch" />
    <FullPage>
      <j-pro-table
        ref="tableRef"
        :columns="columns"
        :request="queryDemoPage"
        :params="params"
      >
        <template #headerLeftRender>
          <j-permission-button
            type="primary"
            :hasPermission="`${permission}:add`"
            @click="openDialog()"
          >
            <AIcon type="PlusOutlined" />
            {{ $t('demo.add') }}
          </j-permission-button>
        </template>
      </j-pro-table>
    </FullPage>
  </j-page-container>
</template>
```

页面职责应保持清晰：

- `index.vue` 负责页面编排、查询参数、弹窗开关、表格刷新。
- `components/` 承载表单弹窗、复杂局部视图。
- `util.ts` 或 `columns.ts` 承载表格列、搜索项、枚举映射。
- `typing.ts` 承载当前页面类型。

### 5.2 组件使用

1. 列表优先使用 `j-pro-table`。
2. 搜索优先使用 `pro-search`。
3. 有权限控制的按钮优先使用 `j-permission-button`。
4. 状态展示优先使用 `j-badge-status` 或项目已有状态组件。
5. 批量操作优先复用 `BatchDropdown` 等已有组件。
6. 文件上传优先复用 `src/components/Upload`，不要重复实现 token、文件大小、格式校验。

## 6. 权限规范

### 6.1 权限码

权限码由后端资源和动作组成：

```text
<resource-id>:<action>
```

常见动作：

| 动作 | 含义 |
| --- | --- |
| `query` | 查询 |
| `add` | 新增 |
| `update` | 修改 |
| `delete` | 删除 |
| `action` | 启用、禁用、发布等动作 |
| `import` | 导入 |
| `export` | 导出 |

示例：

```ts
const permission = 'system/Permission'
```

```vue
<j-permission-button :hasPermission="`${permission}:add`" />
```

### 6.2 权限判断

在模板按钮上使用 `j-permission-button`。在逻辑中需要判断时使用 `useAuthStore().hasPermission` 或 `@jetlinks-web/hooks` 的 `usePermission`：

```ts
import { usePermission } from '@jetlinks-web/hooks'

const { hasPerm } = usePermission(ref('system/Permission:import'))
```

不要只在前端隐藏按钮就认为完成权限控制。后端接口必须配套 `@Resource`、`@Authorize`、`@QueryAction`、`@SaveAction`、`@DeleteAction` 等权限注解。

## 7. 状态管理规范

1. 页面局部状态放在组件内 `ref`、`reactive`。
2. 跨页面、跨布局、登录态、菜单、权限、系统配置等全局状态放入 Pinia。
3. Store 不直接处理复杂 UI 展示，避免把弹窗开关、表单校验塞入全局 Store。
4. Store 中的异步方法应返回 Promise，调用方可以等待后刷新页面。
5. 需要持久化的数据优先使用项目已有 `LocalStore`、token 工具和常量。

## 8. 错误处理与用户提示

### 8.1 全局请求错误

请求初始化在 `src/package.ts` 的 `initAxios()` 中完成。默认错误会通过 Ant Design Vue `notification.error` 展示。业务代码不要重复弹全局错误，除非要展示更具体的业务提示。

接口调用推荐模式：

```ts
saveDemo(formValue).then((resp) => {
  if (resp.status === 200) {
    onlyMessage($t('demo.saveSuccess'))
    tableRef.value?.reload()
  }
})
```

需要自行处理错误时：

```ts
saveDemo(data, { hiddenError: true })
  .then(...)
  .catch(() => {
    onlyMessage($t('demo.saveFailed'), 'error')
  })
```

### 8.2 用户提示

1. 轻量成功、警告、业务错误提示使用 `onlyMessage`。
2. 请求全局错误使用项目 axios 初始化中的 notification，不要在每个 API 封装里写弹窗。
3. 删除、禁用、发布等高风险动作必须使用 `popConfirm`。
4. 表单校验失败应停留在表单组件内提示，不要只弹 toast。
5. 用户可见文案应国际化，新增中文硬编码只允许用于临时调试或内部不可见信息。

## 9. 日志与调试规范

1. 生产代码不要保留 `console.log`。
2. 可以保留少量 `console.warn`、`console.error`，但必须用于不可恢复或需要定位的问题，并带上上下文。
3. 调试网络请求不要在 API 封装中打印 token、用户信息、密钥、完整请求头。
4. 文件上传、设备消息、导入导出等可能包含业务数据的日志，要避免打印完整内容。
5. 示例代码、开发示例目录中的日志不作为业务代码规范依据。

推荐：

```ts
try {
  await saveDemo(data)
} catch (error) {
  console.error('save demo failed:', error)
  onlyMessage($t('demo.saveFailed'), 'error')
}
```

不推荐：

```ts
console.log(data)
console.log(token)
console.log(response)
```

## 10. 样式规范

1. 使用 Less，优先复用 `src/style/variable.less` 和模块 `style/variable.less`。
2. 局部页面样式使用 `scoped`，全局样式必须有明确前缀。
3. 不要直接修改 Ant Design Vue 全局主题，主题变量应走 `configs/theme`、`vite.config.ts` 中已有机制。
4. 页面布局优先沿用现有后台风格，避免在管理后台做营销化大块装饰。
5. 表格、搜索、弹窗、抽屉、详情页尺寸应稳定，避免动态内容导致布局抖动。

## 11. 国际化规范

1. 新增页面必须补充 locales。
2. 模块页面优先放到模块自己的 `locales/`。
3. 文案 key 应具备页面或组件语义，不要使用无意义随机 key。
4. 统一通过 `useI18n` 获取 `$t`：

```ts
const { t: $t } = useI18n()
```

5. 表格列名、按钮、弹窗标题、校验提示、空状态、成功失败提示都属于用户可见文案，应国际化。

## 12. 文件上传、导入导出规范

1. 上传使用项目封装组件和工具，确保自动携带 token。
2. 前端必须校验文件类型和大小，后端仍需二次校验。
3. 导入接口应展示导入进度、失败原因或错误文件下载入口。
4. 导出接口使用 `responseType: 'blob'`，文件名由后端响应或前端业务语义确定。
5. JSON、Excel 导入必须捕获解析异常并给出明确错误提示。

## 13. 路由与菜单规范

1. 页面文件放到 `views/**/index.vue`，由 `router/globModules.ts` 扫描。
2. 菜单由后端返回，前端根据菜单动态生成路由。
3. 新增页面时要同步设计后端菜单资源、权限资源和前端权限码。
4. 如果页面只作为弹窗或局部组件，不应注册为菜单路由。
5. 微前端或模块构建能力已经在 `vite.config.ts` 中支持，不要在业务页面中硬编码模块加载逻辑。

## 14. 测试与提交前检查

提交前至少执行：

```bash
pnpm install
pnpm build
```

涉及用户流程、路由、权限、导入导出时，补充或运行：

```bash
pnpm test
```

人工检查清单：

- 新增 API 已集中封装。
- 页面按钮权限已使用 `j-permission-button` 或 Store 权限判断。
- 后端权限码和前端权限码一致。
- 请求失败时不会重复弹多个错误。
- `console.log` 已移除。
- 用户可见文案已国际化。
- 下载、上传、导入、导出已覆盖异常提示。
- 表格查询参数和后端 `QueryParamEntity` 兼容。

## 15. 二次开发推荐流程

1. 先确认功能属于哪个业务模块。
2. 后端先确定资源 ID、接口路径、权限动作和返回结构。
3. 前端在模块 `api/` 新增接口封装。
4. 在 `views/` 新增页面或在现有页面扩展。
5. 使用 `pro-search`、`j-pro-table`、`j-permission-button` 构建列表和动作。
6. 使用模块 locales 补充文案。
7. 联调接口，确认 `status === 200`、`result`、分页结构和错误提示。
8. 运行构建或针对性测试。

