<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { Button, Table, Checkbox, Space, Badge, Tag, Input, Tabs, TabPane, Modal, message, Select } from 'ant-design-vue'
import { PlusOutlined, DisconnectOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { useAppStore } from '@/stores/app'
import { cloneDeep, uniqBy } from 'lodash-es'
import type { Role, DataScope } from '@/types'
import { DATA_SCOPE_OPTIONS } from '@/types'

const props = defineProps<{ role: Role }>()
const emit = defineEmits(['back'])
const store = useAppStore()

// ==================== Tab 切换 ====================
const activeTab = ref('1') // 1=权限分配, 2=用户管理
const TAB_NAME = '1'

// ==================== mock 权限树数据 ====================
const MOCK_PERMISSION_TREE = [
  {
    id: 'device-mgmt', name: '设备管理', granted: false, dataScope: '' as DataScope | '',
    buttons: [
      { id: 'view', name: '查看', granted: false },
      { id: 'add', name: '新增', granted: false },
      { id: 'edit', name: '编辑', granted: false },
      { id: 'delete', name: '删除', granted: false },
      { id: 'import', name: '导入', granted: false },
      { id: 'export', name: '导出', granted: false },
    ],
    children: [],
  },
  {
    id: 'product-mgmt', name: '产品管理', granted: false, dataScope: '' as DataScope | '',
    buttons: [
      { id: 'view', name: '查看', granted: false },
      { id: 'add', name: '新增', granted: false },
      { id: 'edit', name: '编辑', granted: false },
      { id: 'delete', name: '删除', granted: false },
    ],
    children: [],
  },
  {
    id: 'firmware-mgmt', name: '固件升级', granted: false, dataScope: '' as DataScope | '',
    buttons: [
      { id: 'view', name: '查看', granted: false },
      { id: 'add', name: '新增', granted: false },
      { id: 'delete', name: '删除', granted: false },
    ],
    children: [],
  },
  {
    id: 'system-mgmt', name: '系统管理', granted: false, dataScope: '' as DataScope | '', buttons: [],
    children: [
      { id: 'system-user', name: '用户管理', granted: false, dataScope: '' as DataScope | '', buttons: [{ id: 'view', name: '查看', granted: false }, { id: 'add', name: '新增', granted: false }, { id: 'edit', name: '编辑', granted: false }, { id: 'delete', name: '删除', granted: false }], children: [] },
      { id: 'system-role', name: '角色管理', granted: false, dataScope: '' as DataScope | '', buttons: [{ id: 'view', name: '查看', granted: false }, { id: 'add', name: '新增', granted: false }, { id: 'edit', name: '编辑', granted: false }], children: [] },
      { id: 'system-org', name: '组织管理', granted: false, dataScope: '' as DataScope | '', buttons: [{ id: 'view', name: '查看', granted: false }, { id: 'add', name: '新增', granted: false }, { id: 'delete', name: '删除', granted: false }], children: [] },
      { id: 'system-tenant', name: '租户管理', granted: false, dataScope: '' as DataScope | '', buttons: [{ id: 'view', name: '查看', granted: false }, { id: 'add', name: '新增', granted: false }, { id: 'edit', name: '编辑', granted: false }, { id: 'delete', name: '删除', granted: false }], children: [] },
      { id: 'system-auth', name: '授权管理', granted: false, dataScope: '' as DataScope | '', buttons: [{ id: 'view', name: '查看', granted: false }, { id: 'add', name: '新增', granted: false }], children: [] },
    ],
  },
  {
    id: 'alarm-mgmt', name: '告警管理', granted: false, dataScope: '' as DataScope | '',
    buttons: [
      { id: 'view', name: '查看', granted: false },
      { id: 'config', name: '配置', granted: false },
      { id: 'handle', name: '处理', granted: false },
    ],
    children: [],
  },
  {
    id: 'notify-mgmt', name: '通知管理', granted: false, dataScope: '' as DataScope | '',
    buttons: [
      { id: 'view', name: '查看', granted: false },
      { id: 'config', name: '配置', granted: false },
      { id: 'send', name: '发送', granted: false },
    ],
    children: [],
  },
  {
    id: 'rule-engine', name: '规则引擎', granted: false, dataScope: '' as DataScope | '',
    buttons: [
      { id: 'view', name: '查看', granted: false },
      { id: 'edit', name: '编辑', granted: false },
    ],
    children: [],
  },
]

// ==================== 初始化权限 ====================
const getInitialGranted = (roleId: string): Set<string> => {
  if (roleId === 'r1') {
    const keys = new Set<string>()
    const collect = (nodes: any[]) => nodes.forEach(n => {
      keys.add(n.id)
      n.buttons?.forEach((b: any) => keys.add(`${n.id}__${b.id}`))
      if (n.children?.length) collect(n.children)
    })
    collect(MOCK_PERMISSION_TREE)
    return keys
  }
  if (roleId === 'r2') return new Set(['device-mgmt', 'device-mgmt__view', 'device-mgmt__edit', 'product-mgmt', 'product-mgmt__view', 'system-mgmt', 'system-user', 'system-user__view', 'alarm-mgmt', 'alarm-mgmt__view'])
  return new Set(['device-mgmt', 'device-mgmt__view', 'product-mgmt', 'product-mgmt__view'])
}

const buildTree = () => {
  const grantedSet = getInitialGranted(props.role.id)
  const tree = cloneDeep(MOCK_PERMISSION_TREE)
  // 初始化 dataScope：模拟不同角色的数据权限设置
  const initDataScope = (roleId: string, nodes: any[]) => {
    const applyScope = (ns: any[], scopeMap: Record<string, DataScope>) => {
      ns.forEach(n => {
        n.dataScope = scopeMap[n.id] || ''
        if (n.children?.length) applyScope(n.children, scopeMap)
      })
    }
    // r1 角色（管理员）：全部数据权限 → all
    if (roleId === 'r1') {
      applyScope(nodes, Object.fromEntries(
        [...grantedSet].filter(k => !k.includes('__')).map(k => [k, 'all' as DataScope])
      ))
    }
    // r2 角色：部分菜单有数据权限
    else if (roleId === 'r2') {
      applyScope(nodes, {
        'device-mgmt': 'org_and_sub',
        'product-mgmt': 'org',
        'system-user': 'self',
        'alarm-mgmt': 'all',
      })
    }
    // 其他角色：默认空
    else {
      applyScope(nodes, {})
    }
  }
  initDataScope(props.role.id, tree)
  const applyGrant = (nodes: any[], parentId?: string) => {
    nodes.forEach(node => {
      node.parentId = parentId
      node.granted = grantedSet.has(node.id)
      node.buttons?.forEach((b: any) => { b.granted = grantedSet.has(`${node.id}__${b.id}`) })
      if (node.children?.length) applyGrant(node.children, node.id)
    })
  }
  applyGrant(tree)
  return tree
}

// ==================== 权限树状态 ====================
const tableData = ref<any[]>([])
const flatTableData = reactive<Record<string, any>>({})
const permLoading = ref(false)
const action = reactive({ visible: false, options: [] as any[], data: [] as string[] })

// 数据权限批量控制
const dataScopeBatch = reactive({
  visible: false,                     // 批量勾选框是否勾选
  value: '' as DataScope | '',        // 批量下拉当前值
})
const dataScopeOptions = DATA_SCOPE_OPTIONS

const computedColumns = computed(() => [
  { title: '菜单', dataIndex: 'menu', key: 'menu', width: '25%' },
  { title: '操作权限', dataIndex: 'action', key: 'action', width: '40%' },
  { title: '数据权限', dataIndex: 'dataScope', key: 'dataScope', width: '35%' },
])

const selectedAll = computed(() => {
  const arr = Object.values(flatTableData)
  if (!arr.length) return { selectedAll: false, indeterminate: false }
  const selected = arr.filter((i: any) => i._granted)
  if (selected.length === arr.length) return { selectedAll: true, indeterminate: false }
  if (selected.length > 0) return { selectedAll: false, indeterminate: true }
  return { selectedAll: false, indeterminate: false }
})

const getGrantedData = (id: string) => {
  const row = flatTableData[id]
  if (!row) return
  const children = row.children || []
  const buttons = row.buttons || []
  const fullyGrantedButtons = buttons.filter((b: any) => b.granted)
  const fullyGrantedChildren = children.filter((c: any) => flatTableData[c.id]?._granted && !flatTableData[c.id]?.indeterminate)
  const indeterminateChildren = children.filter((c: any) => flatTableData[c.id]?.indeterminate)
  const notGrantedChildren = children.filter((c: any) => !flatTableData[c.id]?._granted && !flatTableData[c.id]?.indeterminate)
  const allChildrenFully = children.length === 0 || (indeterminateChildren.length === 0 && notGrantedChildren.length === 0)
  const allButtonsFully = buttons.length === 0 || fullyGrantedButtons.length === buttons.length
  if (!buttons.length && !children.length) { row._granted = row.granted; row.indeterminate = false }
  else if (allChildrenFully && allButtonsFully) { row._granted = true; row.indeterminate = false }
  else { const hasAny = fullyGrantedChildren.length > 0 || indeterminateChildren.length > 0 || fullyGrantedButtons.length > 0; row._granted = false; row.indeterminate = hasAny }
  row.granted = row._granted || row.indeterminate
}

const updateAllAncestors = (id: string) => {
  if (id && flatTableData[id]) { getGrantedData(id); if (flatTableData[id].parentId) updateAllAncestors(flatTableData[id].parentId) }
}

const updateRowData = (row: any, checked: boolean) => {
  row._granted = checked; row.indeterminate = false; row.granted = checked
  row.buttons?.forEach((b: any) => { b.granted = checked })
  // 取消勾选时清空数据权限
  if (!checked) row.dataScope = ''
  if (row.children?.length) row.children.forEach((child: any) => { const cr = flatTableData[child.id]; if (cr) updateRowData(cr, checked) })
  if (row.parentId) updateAllAncestors(row.parentId)
}

const menuChange = (row: any, checked: boolean) => { updateRowData(row, checked) }
const actionChange = (id: string) => { getGrantedData(id); if (flatTableData[id]?.parentId) updateAllAncestors(flatTableData[id].parentId) }
const selectAllChange = (e: any) => {
  const checked = e.target.checked
  Object.keys(flatTableData).forEach(key => { const item = flatTableData[key]; item._granted = checked; item.indeterminate = false; item.granted = checked; item.buttons?.forEach((b: any) => { b.granted = checked }) })
}
const onActionChange = () => {
  Object.keys(flatTableData).forEach(key => {
    const item = flatTableData[key]; if (item.buttons?.length) {
      item.buttons.forEach((b: any) => { b.granted = action.data.includes(b.id) })
      getGrantedData(key); if (item.parentId) updateAllAncestors(item.parentId)
    }
  })
}

// 数据权限批量交互
const onDataScopeBatchToggle = () => { dataScopeBatch.value = '' }

const onDataScopeBatchChange = (val: DataScope) => {
  // 将所有已勾选行的 dataScope 统一设为该值
  Object.keys(flatTableData).forEach(key => {
    const item = flatTableData[key]
    if (item.granted || item._granted) {
      item.dataScope = val
    }
  })
}

const flattenTree = (nodes: any[], parentId?: string) => {
  nodes.forEach(node => { node.parentId = parentId; flatTableData[node.id] = node; if (node.children?.length) flattenTree(node.children, node.id) })
  const computeAll = (ns: any[]) => { ns.forEach(n => { if (n.children?.length) computeAll(n.children); getGrantedData(n.id) }) }
  if (!parentId) computeAll(nodes)
}

const savePermissions = () => {
  permLoading.value = true
  // 收集权限数据（含数据权限）
  const result = Object.entries(flatTableData).map(([id, item]: [string, any]) => ({
    id,
    granted: item.granted,
    dataScope: item.dataScope || '',
    buttons: item.buttons?.map((b: any) => ({ id: b.id, granted: b.granted })) || [],
  }))
  console.log('保存权限数据：', result)
  setTimeout(() => { permLoading.value = false; message.success('权限保存成功') }, 500)
}

onMounted(() => {
  tableData.value = buildTree(); flattenTree(tableData.value)
  const btnMap = new Map<string, string>()
  Object.values(flatTableData).forEach((item: any) => { item.buttons?.forEach((b: any) => { if (!btnMap.has(b.id)) btnMap.set(b.id, b.name) }) })
  action.options = Array.from(btnMap.entries()).map(([id, name]) => ({ value: id, label: `${name}(${id})` }))
})

// ==================== 用户管理 ====================
const userSearchKeyword = ref('')
const userUsernameKeyword = ref('')
const selectedUserKeys = ref<string[]>([])
const showAddUserModal = ref(false)
const addUserSelectedKeys = ref<string[]>([])

// 当前角色的绑定用户
const roleUsers = computed(() =>
  store.systemUsers.filter(u => u.roleList?.some(r => r.id === props.role.id))
)

const filteredRoleUsers = computed(() => {
  return roleUsers.value.filter(u => {
    const nameOk = !userSearchKeyword.value.trim() || u.name.includes(userSearchKeyword.value.trim())
    const unameOk = !userUsernameKeyword.value.trim() || u.username.includes(userUsernameKeyword.value.trim())
    return nameOk && unameOk
  })
})

// 可绑定用户（未绑定当前角色、非 admin）
const availableUsers = computed(() =>
  store.systemUsers.filter(u =>
    !u.roleList?.some(r => r.id === props.role.id) && u.username !== 'admin'
  )
)

const availableUserSearchKeyword = ref('')
const filteredAvailableUsers = computed(() => {
  if (!availableUserSearchKeyword.value.trim()) return availableUsers.value
  const kw = availableUserSearchKeyword.value.toLowerCase()
  return availableUsers.value.filter(u => u.name.includes(kw) || u.username.includes(kw))
})

// rowSelection 对象（避免 template 内联赋值）
const userRowSelection = computed(() => ({
  selectedRowKeys: selectedUserKeys.value,
  onSelect: (record: any, selected: boolean) => {
    const s = new Set(selectedUserKeys.value)
    selected ? s.add(record.id) : s.delete(record.id)
    selectedUserKeys.value = [...s]
  },
  onSelectAll: (selected: boolean, _: any, rows: any[]) => {
    const s = new Set(selectedUserKeys.value)
    rows.forEach((r: any) => selected ? s.add(r.id) : s.delete(r.id))
    selectedUserKeys.value = [...s]
  },
  onSelectNone: () => { selectedUserKeys.value = [] },
}))

const addUserRowSelection = computed(() => ({
  selectedRowKeys: addUserSelectedKeys.value,
  onSelect: (record: any, selected: boolean) => {
    const s = new Set(addUserSelectedKeys.value)
    selected ? s.add(record.id) : s.delete(record.id)
    addUserSelectedKeys.value = [...s]
  },
  onSelectAll: (selected: boolean, _: any, rows: any[]) => {
    if (selected) addUserSelectedKeys.value = rows.map((r: any) => r.id)
    else addUserSelectedKeys.value = []
  },
  onSelectNone: () => { addUserSelectedKeys.value = [] },
}))

const userColumns = [
  { title: '姓名', dataIndex: 'name', key: 'name', ellipsis: true },
  { title: '用户名', dataIndex: 'username', key: 'username', width: 140, ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '状态', key: 'status', width: 80 },
  { title: '操作', key: 'action', width: 80 },
]

const handleUnbind = (id: string) => {
  const u = store.systemUsers.find(x => x.id === id)
  if (u) u.roleList = u.roleList?.filter(r => r.id !== props.role.id) || []
  selectedUserKeys.value = selectedUserKeys.value.filter(k => k !== id)
  message.success('已移除')
}

const handleUnbindBatch = () => {
  if (!selectedUserKeys.value.length) { message.warning('请选择用户'); return }
  selectedUserKeys.value.forEach(uid => {
    const u = store.systemUsers.find(x => x.id === uid)
    if (u) u.roleList = u.roleList?.filter(r => r.id !== props.role.id) || []
  })
  selectedUserKeys.value = []
  message.success('已移除')
}

const addUserConfirm = () => {
  if (!addUserSelectedKeys.value.length) { message.warning('请选择用户'); return }
  addUserSelectedKeys.value.forEach(id => {
    const u = store.systemUsers.find(x => x.id === id)
    if (u && !u.roleList?.some(r => r.id === props.role.id)) {
      u.roleList = [...(u.roleList || []), { id: props.role.id, name: props.role.name }]
    }
  })
  message.success(`已绑定 ${addUserSelectedKeys.value.length} 个用户到角色「${props.role.name}」`)
  showAddUserModal.value = false
}

watch(showAddUserModal, (v) => { if (v) addUserSelectedKeys.value = [] })
</script>

<template>
  <div style="height: 100%; display: flex; flex-direction: column;">
    <!-- JetLinks 风格：card 类型 Tabs -->
    <a-tabs v-model:activeKey="activeTab" type="card" style="margin-bottom: 0;">
      <a-tab-pane key="1" tab="权限分配" />
      <a-tab-pane key="2" tab="用户管理" />
    </a-tabs>

    <!-- ========== 权限分配 Tab ========== -->
    <div v-if="activeTab === '1'" style="flex:1; min-height:0; display:flex; flex-direction:column; padding-top: 16px;">
      <div style="flex:1; min-height:0;">
        <Table
          :columns="computedColumns"
          :data-source="tableData"
          :pagination="false"
          row-key="id"
          :scroll="{ y: 'calc(100vh - 420px)' }"
          :expandable="{ childrenColumnName: 'children', defaultExpandAllRows: true }"
          size="middle"
          bordered
        >
          <template #headerCell="{ column }">
            <div v-if="column.key === 'menu'">
              <Checkbox :checked="selectedAll.selectedAll" :indeterminate="selectedAll.indeterminate" @change="selectAllChange">菜单</Checkbox>
            </div>
            <div v-else-if="column.key === 'action'" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span>操作权限</span>
              <Checkbox v-model:checked="action.visible" @change="action.data = []">批量</Checkbox>
              <a-select v-show="action.visible" v-model:value="action.data" style="width:220px" :options="action.options" @change="onActionChange" show-search placeholder="选择批量赋予的操作" mode="multiple" :max-tag-count="1" />
            </div>
            <div v-else-if="column.key === 'dataScope'" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span>数据权限</span>
              <Checkbox v-model:checked="dataScopeBatch.visible" @change="onDataScopeBatchToggle">批量</Checkbox>
              <a-select
                v-show="dataScopeBatch.visible"
                v-model:value="dataScopeBatch.value"
                style="width:180px"
                :options="dataScopeOptions"
                placeholder="选择数据权限范围"
                @change="onDataScopeBatchChange"
              />
            </div>
          </template>
          <template #bodyCell="{ column, record }">
            <div v-if="column.key === 'menu'">
              <Checkbox :checked="flatTableData[record.id]?._granted" :indeterminate="flatTableData[record.id]?.indeterminate" @change="(e: any) => menuChange(flatTableData[record.id], e.target.checked)">{{ record.name }}</Checkbox>
            </div>
            <div v-else-if="column.key === 'action'">
              <template v-if="flatTableData[record.id]?.buttons?.length">
                <Checkbox v-for="btn in flatTableData[record.id].buttons" :key="btn.id" v-model:checked="btn.granted" @change="() => actionChange(record.id)" style="margin-right:8px;">{{ btn.name }}</Checkbox>
              </template>
              <span v-else style="color:#bfbfbf;">--</span>
            </div>
            <div v-else-if="column.key === 'dataScope'">
              <!-- 仅当该行菜单被勾选时才显示下拉选择器 -->
              <a-select
                v-if="flatTableData[record.id]?.granted || flatTableData[record.id]?._granted"
                v-model:value="flatTableData[record.id].dataScope"
                style="width:100%"
                :options="dataScopeOptions"
                placeholder="请选择数据权限"
                allowClear
              />
              <span v-else style="color:#bfbfbf;">--</span>
            </div>
          </template>
        </Table>
      </div>
      <div style="margin-top:24px;">
        <Button type="primary" :loading="permLoading" @click="savePermissions">保存</Button>
      </div>
    </div>

    <!-- ========== 用户管理 Tab（对齐 JetLinks Detail/User/index.vue） ========== -->
    <div v-if="activeTab === '2'" style="flex:1; min-height:0; display:flex; flex-direction:column; padding-top:16px;">
      <!-- 搜索栏（JetLinks：pro-search + 简单搜索栏，此处简化为 Input 行） -->
      <div style="background:#fff; padding:12px 0; margin-bottom:0; display:flex; align-items:center; gap:8px; flex-wrap:wrap; border-bottom:1px solid #f0f0f0; padding-bottom:12px; margin-bottom:12px;">
        <Input v-model:value="userSearchKeyword" placeholder="搜索姓名" allowClear style="width:200px;">
          <template #suffix><SearchOutlined /></template>
        </Input>
        <Input v-model:value="userUsernameKeyword" placeholder="搜索用户名" allowClear style="width:200px;">
          <template #suffix><SearchOutlined /></template>
        </Input>
        <Button type="primary"><SearchOutlined /> 搜索</Button>
        <Button @click="userSearchKeyword=''; userUsernameKeyword=''">重置</Button>
      </div>
      <!-- 操作按钮（JetLinks：headerLeftRender 插槽位置） -->
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
        <Button type="primary" @click="showAddUserModal = true">
          <PlusOutlined /> 绑定用户
        </Button>
        <j-permission-button
          :popConfirm="{ title: '确认移除选中的用户？', onConfirm: handleUnbindBatch }"
          :disabled="!selectedUserKeys.length"
        >
          <DisconnectOutlined /> 批量移除
        </j-permission-button>
      </div>
      <!-- 用户表格 -->
      <div style="flex:1; min-height:0;">
        <Table
          :columns="userColumns"
          :data-source="filteredRoleUsers"
          :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (t:number, r:[number,number]) => `第 ${r[0]} - ${r[1]} 条/总共 ${t} 条` }"
          row-key="id"
          :row-selection="userRowSelection"
          size="middle"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <Badge :status="record.status === 1 ? 'success' : 'error'" :text="record.status === 1 ? '启用' : '禁用'" />
            </template>
            <template v-else-if="column.key === 'action'">
              <j-permission-button type="link" style="padding:0" danger
                :tooltip="{ title: '移除' }"
                :popConfirm="{ title: '确认移除该用户？', onConfirm: () => handleUnbind(record.id) }">
                <template #icon><DisconnectOutlined /></template>
              </j-permission-button>
            </template>
          </template>
        </Table>
      </div>
    </div>

    <!-- ========== 绑定用户弹窗（对齐 JetLinks AddUserDialog） ========== -->
    <Modal v-model:open="showAddUserModal" title="绑定用户" :width="700"
      @ok="addUserConfirm" @cancel="showAddUserModal = false" :maskClosable="false" okText="确认" cancelText="取消" destroyOnClose>
      <div style="margin-bottom:12px; display:flex; gap:8px;">
        <Input v-model:value="availableUserSearchKeyword" placeholder="搜索姓名或用户名" allowClear style="flex:1;">
          <template #suffix><SearchOutlined /></template>
        </Input>
      </div>
      <div style="height: 380px; overflow:hidden;">
        <Table
          :columns="[{ title: '姓名', dataIndex: 'name', key: 'name' }, { title: '用户名', dataIndex: 'username', key: 'username', width: 140 }]"
          :data-source="filteredAvailableUsers"
          :pagination="false"
          row-key="id"
          size="middle"
          :scroll="{ y: 320 }"
          :row-selection="addUserRowSelection"
        />
      </div>
    </Modal>
  </div>
</template>

<style scoped>
:deep(.ant-table-thead > tr > th) { background: #fafafa; }
:deep(.ant-checkbox-wrapper) { margin-left: 0; }
:deep(.ant-tabs-card > .ant-tabs-nav .ant-tabs-tab) { border-radius: 2px 2px 0 0; }
:deep(.ant-tabs-card > .ant-tabs-nav) { margin-bottom: 0; }
</style>
