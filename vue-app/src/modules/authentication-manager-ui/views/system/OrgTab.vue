<script setup lang="ts">
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import {
  Button, Input, Table, Space, Modal, Form, Select, TreeSelect, Popconfirm,
  message, Spin, Empty, Tabs, TabPane, Tag, Badge, Radio, Checkbox, Row, Col
} from 'ant-design-vue'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined,
  PlusCircleOutlined, ReloadOutlined, LinkOutlined, DisconnectOutlined, UserAddOutlined
} from '@ant-design/icons-vue'
import type { Department, Position, AssetBinding } from '@/types'

const store = useAppStore()

// ==================== 左侧树 ====================
const searchValue = ref('')
const selectedKeys = ref<string[]>([])
const expandedKeys = ref<string[]>([])
const loading = ref(false)

// 新增/编辑组织弹窗
const showOrgModal = ref(false)
const saveType = ref<'add' | 'edit'>('add')
const currentDept = ref<Partial<Department>>({})
const formRef = ref()
const userFormRef = ref()
const saving = ref(false)

const orgFormData = ref({
  parentId: '' as string | undefined,
  name: '',
  sortIndex: 1,
})

// 构建树数据
const treeData = computed(() => {
  const buildTree = (parentId: string): any[] => {
    return store.departments
      .filter(d => d.parentId === parentId || (!parentId && !d.parentId))
      .sort((a, b) => a.sortIndex - b.sortIndex)
      .map(d => {
        const children = buildTree(d.id)
        return children.length > 0
          ? { id: d.id, name: d.name, children, data: d }
          : { id: d.id, name: d.name, data: d }
      })
  }
  return buildTree('')
})

// 搜索过滤树
const filteredTree = computed(() => {
  if (!searchValue.value.trim()) return treeData.value
  const deptMap = new Map(store.departments.map(d => [d.id, d]))
  const matchSet = new Set<string>()

  deptMap.forEach((d) => {
    if (d.name.includes(searchValue.value)) {
      matchSet.add(d.id)
      let current = d
      while (current.parentId && deptMap.has(current.parentId)) {
        matchSet.add(current.parentId)
        current = deptMap.get(current.parentId)!
      }
    }
  })

  const filterTree = (nodes: any[]): any[] => {
    return nodes
      .filter(n => matchSet.has(n.id))
      .map(n => ({
        ...n,
        children: filterTree(n.children || []),
      }))
  }
  return filterTree(treeData.value)
})

// 选中组织
const selectedDept = computed(() => {
  if (!selectedKeys.value.length) return null
  return store.departments.find(d => d.id === selectedKeys.value[0]) || null
})

function onSelect(val: string[]) {
  if (val.length) selectedKeys.value = val
}

// 获取父组织名称
function getParentName(dept: Department): string {
  if (!dept.parentId) return '顶级组织'
  const parent = store.departments.find(d => d.id === dept.parentId)
  return parent?.name || '顶级组织'
}

// 组织新增/编辑
function openAddDept(parent?: Department) {
  saveType.value = 'add'
  currentDept.value = {}
  let sortIndex = 1
  if (parent) {
    const children = store.departments.filter(d => d.parentId === parent.id)
    sortIndex = children.length > 0 ? Math.max(...children.map(d => d.sortIndex)) + 1 : 1
  } else {
    const topLevel = store.departments.filter(d => !d.parentId)
    sortIndex = topLevel.length > 0 ? Math.max(...topLevel.map(d => d.sortIndex)) + 1 : 1
  }
  orgFormData.value = { parentId: parent?.id, name: '', sortIndex }
  showOrgModal.value = true
}

function openEditDept(dept: Department) {
  saveType.value = 'edit'
  currentDept.value = dept
  orgFormData.value = {
    parentId: dept.parentId || undefined,
    name: dept.name,
    sortIndex: dept.sortIndex,
  }
  showOrgModal.value = true
}

function confirmOrgSave() {
  formRef.value?.validate().then(() => {
    saving.value = true
    setTimeout(() => {
      if (saveType.value === 'edit' && currentDept.value.id) {
        store.editDepartment(currentDept.value.id, {
          name: orgFormData.value.name,
          parentId: orgFormData.value.parentId || '',
          sortIndex: orgFormData.value.sortIndex,
        })
      } else {
        store.addDepartment({
          name: orgFormData.value.name,
          parentId: orgFormData.value.parentId || '',
          sortIndex: orgFormData.value.sortIndex,
          level: orgFormData.value.parentId ? ((store.departments.find(d => d.id === orgFormData.value.parentId)?.level || 1) + 1) : 1,
        })
      }
      message.success(saveType.value === 'edit' ? '编辑成功' : '新增成功')
      saving.value = false
      showOrgModal.value = false
    }, 400)
  }).catch(() => {})
}

function handleDeleteOrg(id: string) {
  store.deleteDepartment(id)
  if (selectedKeys.value[0] === id) {
    selectedKeys.value = treeData.value.length ? [treeData.value[0].id] : []
  }
  message.success('删除成功')
}

// 树选择器数据（编辑时禁用自身节点）
const treeDataForSelect = computed(() => {
  const cloneTree = (nodes: any[]): any[] =>
    nodes.map(n => ({
      ...n,
      children: n.children?.length ? cloneTree(n.children) : undefined,
      disabled: saveType.value === 'edit' ? n.id === currentDept.value.id : false,
    }))
  return cloneTree(treeData.value)
})

// ==================== 右侧搜索栏 ====================
const rightSearchField = ref('name')
const rightSearchMode = ref<'include' | 'exclude'>('include')
const rightSearchKeyword = ref('')
const rightSearchFields = [
  { label: '姓名', value: 'name' },
  { label: '用户名', value: 'username' },
  { label: '手机号', value: 'telephone' },
  { label: '邮箱', value: 'email' },
]

// 当前组织下的用户（按搜索过滤）
const filteredDeptUsers = computed(() => {
  if (!selectedDept.value) return []
  const list = deptUsers.value
  if (!rightSearchKeyword.value.trim()) return list
  const kw = rightSearchKeyword.value.toLowerCase()
  return list.filter(u => {
    const fieldVal = String((u as any)[rightSearchField.value] ?? '')
    if (rightSearchMode.value === 'include') return fieldVal.toLowerCase().includes(kw)
    return !fieldVal.toLowerCase().includes(kw)
  })
})

function resetRightSearch() {
  rightSearchKeyword.value = ''
  rightSearchField.value = 'name'
  rightSearchMode.value = 'include'
}

// ==================== 右侧 Tab ====================
const activeTab = ref('user')

// 切换组织时重置搜索
watch(() => selectedKeys.value[0], () => {
  resetRightSearch()
})

onMounted(() => {
  nextTick(() => {
    if (treeData.value.length && !selectedKeys.value.length) {
      selectedKeys.value = [treeData.value[0].id]
      // 默认展开第一级
      expandedKeys.value = treeData.value.map(t => t.id)
    }
  })
})

// ==================== 用户 Tab ====================
const deptUsers = computed(() => {
  if (!selectedKeys.value.length) return []
  return store.systemUsers.filter(u =>
    u.orgList?.some(o => o.id === selectedKeys.value[0])
  )
})

// 用户多选
const selectedUserRowKeys = ref<string[]>([])

// 用户列配置
const userSearchFields2 = [
  { label: '姓名', value: 'name' },
  { label: '用户名', value: 'username' },
]

// 新增/绑定用户弹窗
const showUserBindModal = ref(false)
const userBindMode = ref<'add' | 'bind'>('bind')
const userBindSearchKeyword = ref('')
const userBindSelected = ref<string[]>([])
const orgNewUserForm = ref({
  name: '', username: '', password: '', confirmPassword: '',
  telephone: '', email: '', roleIdList: [] as string[], orgIdList: [] as string[],
})

// 可绑定用户（排除已绑定的）
const availableBindUsers = computed(() => {
  const boundIds = new Set(deptUsers.value.map(u => u.id))
  const list = store.systemUsers.filter(u => !boundIds.has(u.id))
  if (!userBindSearchKeyword.value.trim()) return list
  const kw = userBindSearchKeyword.value.toLowerCase()
  return list.filter(u => u.name.includes(kw) || u.username.includes(kw))
})

function openBindUser() {
  userBindMode.value = 'bind'
  userBindSelected.value = []
  userBindSearchKeyword.value = ''
  showUserBindModal.value = true
}

function openAddUserToOrg() {
  userBindMode.value = 'add'
  userBindSelected.value = []
  userBindSearchKeyword.value = ''
  // 初始化新增用户表单，组织默认选中当前组织
  orgNewUserForm.value = {
    name: '', username: '', password: '', confirmPassword: '',
    telephone: '', email: '', roleIdList: [], orgIdList: selectedDept.value ? [selectedDept.value.id] : [],
  }
  showUserBindModal.value = true
}

function confirmUserBind() {
  if (userBindMode.value === 'add') {
    // 新增用户模式：走表单校验
    userFormRef.value?.validate().then(() => {
      const form = orgNewUserForm.value
      if (form.password !== form.confirmPassword) {
        message.error('两次输入密码不一致')
        return
      }
      store.addSystemUser({
        name: form.name,
        username: form.username,
        telephone: form.telephone,
        email: form.email,
        type: 'user',
        typeId: 'user',
        status: 1,
        roleList: form.roleIdList.map((id: string) => {
          const r = store.roles.find(role => role.id === id)
          return { id, name: r?.name || '' }
        }),
        orgList: [{ id: selectedDept?.value?.id || '', name: selectedDept?.value?.name || '' }],
      } as any)
      message.success('新增用户成功')
      showUserBindModal.value = false
    }).catch(() => {})
    return
  }
  if (!userBindSelected.value.length) {
    message.warning('请选择用户')
    return
  }
  message.success(`已绑定 ${userBindSelected.value.length} 个用户`)
  showUserBindModal.value = false
}

// 批量解绑
const showUnbindConfirm = ref(false)
const unbindTargetUsers = ref<string[]>([])

function confirmUnbind() {
  message.success(`已解绑 ${unbindTargetUsers.value.length} 个用户`)
  selectedUserRowKeys.value = selectedUserRowKeys.value.filter(k => !unbindTargetUsers.value.includes(k))
  showUnbindConfirm.value = false
}

function batchUnbind() {
  if (!selectedUserRowKeys.value.length) {
    message.warning('请先选择用户')
    return
  }
  unbindTargetUsers.value = [...selectedUserRowKeys.value]
  showUnbindConfirm.value = true
}

// 单个解绑
function handleUnbindUser(user: any) {
  unbindTargetUsers.value = [user.id]
  showUnbindConfirm.value = true
}

const userColumns = [
  { title: '姓名', dataIndex: 'name', key: 'name', width: 110 },
  { title: '用户名', dataIndex: 'username', key: 'username', width: 130 },
  { title: '角色', key: 'roles', width: 160 },
  { title: '职位', key: 'positions', width: 120 },
  { title: '手机号', dataIndex: 'telephone', key: 'telephone', width: 140 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 200, ellipsis: true },
  { title: '状态', key: 'status', width: 90 },
  { title: '操作', key: 'action', width: 80 },
]

const userRowSelection = computed(() => ({
  selectedRowKeys: selectedUserRowKeys.value,
  onChange: (keys: string[]) => { selectedUserRowKeys.value = keys },
}))

// ==================== 资产 Tab ====================
// 合并产品+设备为统一资产列表
const orgAllAssets = computed(() => {
  if (!selectedDept.value) return []
  return store.orgAssets.filter(a => a.orgId === selectedDept.value!.id)
})

const assetColumns = [
  { title: 'ID', dataIndex: 'targetId', key: 'targetId', width: 160 },
  { title: '名称', dataIndex: 'targetName', key: 'targetName', width: 180 },
  { title: '所属产品', key: 'product', width: 150 },
  { title: '资产权限', key: 'permission', width: 100 },
  { title: '状态', key: 'assetStatus', width: 100 },
  { title: '说明', key: 'description', width: 200, ellipsis: true },
  { title: '操作', key: 'action', width: 80 },
]

// 资产多选
const selectedAssetRowKeys = ref<string[]>([])

const assetRowSelection = computed(() => ({
  selectedRowKeys: selectedAssetRowKeys.value,
  onChange: (keys: string[]) => { selectedAssetRowKeys.value = keys },
}))

// 资产批量解绑
function batchAssetUnbind() {
  if (!selectedAssetRowKeys.value.length) {
    message.warning('请先选择资产')
    return
  }
  selectedAssetRowKeys.value.forEach(id => {
    store.deleteAssetBinding(id)
  })
  message.success(`已移除 ${selectedAssetRowKeys.value.length} 个资产`)
  selectedAssetRowKeys.value = []
}

// 资产绑定弹窗
const showAssetModal = ref(false)
const assetBindType = ref<'product' | 'device'>('product')
const assetSearchKeyword = ref('')
const assetBindMode = ref<'all' | 'custom'>('all')
const assetBindOrgKeys = ref<string[]>([])
// 绑定权限记录 { [assetId]: ['read', 'write', ...] }
const assetBindPerms = ref<Record<string, string[]>>({})

// 批量权限选择（资产权限列头部的 Checkbox）
const assetBindBatchPerms = ref({ read: false, write: false, delete: false })

function assetPermsBatchChange(checked: boolean, perm: string) {
  assetBindBatchPerms.value[perm as keyof typeof assetBindBatchPerms.value] = checked
  // 将当前页数据全部同步此权限
  filteredAvailableAssets.value.forEach((item: any) => {
    if (!assetBindPerms.value[item.id]) {
      assetBindPerms.value[item.id] = []
    }
    if (checked) {
      if (!assetBindPerms.value[item.id].includes(perm)) {
        assetBindPerms.value[item.id].push(perm)
      }
    } else {
      assetBindPerms.value[item.id] = assetBindPerms.value[item.id].filter((p: string) => p !== perm)
    }
  })
}

// 单个资产权限切换
function assetPermToggle(assetId: string, perm: string) {
  if (!assetBindPerms.value[assetId]) {
    assetBindPerms.value[assetId] = []
  }
  const idx = assetBindPerms.value[assetId].indexOf(perm)
  if (idx >= 0) {
    assetBindPerms.value[assetId].splice(idx, 1)
  } else {
    assetBindPerms.value[assetId].push(perm)
  }
}

const assetBindProductColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 130 },
  { title: '名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '资产权限', key: 'permission', width: 260, titleSlot: 'title-slot-permission' },
  { title: '说明', key: 'desc', width: 160, ellipsis: true },
  { title: '状态', key: 'status', width: 80 },
]

const assetBindDeviceColumns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 130 },
  { title: '名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '资产权限', key: 'permission', width: 260, titleSlot: 'title-slot-permission' },
  { title: '说明', key: 'desc', width: 160, ellipsis: true },
  { title: '状态', key: 'status', width: 80 },
]

// 可选资产列表（Mock数据）
const MOCK_DEVICES_FOR_ASSET = [
  { id: 'd1', name: '温度传感器-01', accessType: 'MQTT', status: 1 },
  { id: 'd2', name: '振动检测仪-03', accessType: 'HTTP', status: 1 },
  { id: 'd3', name: '压力表-07', accessType: 'CoAP', status: 0 },
  { id: 'd4', name: '电能表-12', accessType: 'Modbus', status: 1 },
  { id: 'd5', name: '流量计-02', accessType: 'MQTT', status: 1 },
  { id: 'd6', name: 'CO2检测仪-05', accessType: 'MQTT', status: 1 },
  { id: 'd7', name: '烟雾报警器-11', accessType: 'MQTT', status: 0 },
  { id: 'd8', name: '门禁控制器-04', accessType: 'HTTP', status: 1 },
  { id: 'd9', name: '摄像头-09', accessType: 'HTTP', status: 1 },
  { id: 'd10', name: '水位传感器-06', accessType: 'MQTT', status: 1 },
  { id: 'd11', name: '湿度计-08', accessType: 'MQTT', status: 1 },
  { id: 'd12', name: '智能网关-01', accessType: 'MQTT', status: 1 },
]

const availableProducts4Bind = computed(() => {
  const boundIds = new Set(orgAllAssets.value.map(a => a.targetId))
  return store.products.filter(p => !boundIds.has(p.id))
})

const availableDevices4Bind = computed(() => {
  const boundIds = new Set(orgAllAssets.value.map(a => a.targetId))
  return MOCK_DEVICES_FOR_ASSET.filter(d => !boundIds.has(d.id))
})

const filteredAvailableAssets = computed(() => {
  const list = assetBindType.value === 'product' ? availableProducts4Bind.value : availableDevices4Bind.value
  if (!assetSearchKeyword.value.trim()) return list
  const kw = assetSearchKeyword.value.toLowerCase()
  return list.filter((item: any) => item.name.toLowerCase().includes(kw))
})

// 已选资产
const selectedAssetIds = ref<string[]>([])

function openAssetBind(type: 'product' | 'device') {
  assetBindType.value = type
  selectedAssetIds.value = []
  assetSearchKeyword.value = ''
  showAssetModal.value = true
}

function confirmAssetBind() {
  if (!selectedAssetIds.value.length) {
    message.warning('请选择要绑定的资产')
    return
  }
  selectedAssetIds.value.forEach(id => {
    const list = assetBindType.value === 'product' ? availableProducts4Bind.value : availableDevices4Bind.value
    const item = (list as any[]).find((i: any) => i.id === id)
    // 获取该资产在弹窗中勾选的权限
    const perms = assetBindPerms.value[id] || []
    // 权限映射：read>查看, write>编辑, delete>删除 → 组合为前端显示名
    const permNames = perms.map((p: string) => p === 'read' ? '查看' : p === 'write' ? '编辑' : '删除')
    if (item) {
      store.addAssetBinding({
        orgId: selectedDept.value!.id,
        type: assetBindType.value,
        targetId: item.id,
        targetName: item.name,
        permission: permNames.join('、'),  // 例："查看、编辑"
        accessType: item.accessType,
        status: item.status,
      })
    }
  })
  message.success(`已绑定 ${selectedAssetIds.value.length} 个${assetBindType.value === 'product' ? '产品' : '设备'}`)
  showAssetModal.value = false
}
</script>

<template>
  <div style="display: flex; background: #fff; height: 100%; gap: 0;">
    <!-- ========== 左侧组织树 ========== -->
    <div style="width: 300px; border-right: 1px solid #f0f0f0; padding: 16px; display: flex; flex-direction: column; min-height: 0;">
      <Input v-model:value="searchValue" placeholder="搜索组织" allowClear
        style="margin-bottom: 12px;">
        <template #suffix><SearchOutlined /></template>
      </Input>
      <Button type="primary" block  style="margin-bottom: 8px;"
        @click="openAddDept()">
        <PlusOutlined /> 新增组织
      </Button>
      <div style="flex: 1; min-height: 0; overflow-y: auto;">
        <Spin :spinning="loading">
          <div v-if="filteredTree.length > 0">
            <a-tree
              :tree-data="filteredTree"
              :selected-keys="selectedKeys"
              v-model:expandedKeys="expandedKeys"
              :show-line="{ showLeafIcon: false }"
              :field-names="{ key: 'id', title: 'name' }"
              block-node
              @select="onSelect"
              style="font-size: 14px;"
            >
              <template #title="{ name, data }">
                <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                  <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ name }}</span>
                  <Space style="flex-shrink: 0; margin-left: 4px;" :size="0">
                    <j-permission-button type="link" style="padding:0;font-size:13px;" :tooltip="{ title: '编辑' }" @click.stop="openEditDept(data.data)">
                      <template #icon><EditOutlined /></template>
                    </j-permission-button>
                    <j-permission-button v-if="data.data?.level && data.data.level < 8" type="link" style="padding:0;font-size:13px;"
                      :tooltip="{ title: '添加子组织' }" @click.stop="openAddDept(data.data)">
                      <template #icon><PlusCircleOutlined /></template>
                    </j-permission-button>
                    <j-permission-button type="link" danger style="padding:0;font-size:13px;"
                      :tooltip="{ title: '删除' }"
                      :popConfirm="{ title: '确认删除该组织？', onConfirm: () => handleDeleteOrg(data.data.id) }">
                      <template #icon><DeleteOutlined /></template>
                    </j-permission-button>
                  </Space>
                </div>
              </template>
            </a-tree>
          </div>
          <Empty v-else style="margin-top: 80px;" description="暂无组织数据" />
        </Spin>
      </div>
    </div>

    <!-- ========== 右侧内容区 ========== -->
    <div style="flex: 1; min-width: 0; display: flex; flex-direction: column;">
      <div v-if="selectedDept" style="padding: 0 16px; display: flex; flex-direction: column; height: 100%;">
        <!-- Tab 区域 -->
        <Tabs v-model:activeKey="activeTab" style="flex: 1; display: flex; flex-direction: column;">
          <!-- 搜索栏（Tab 栏下方） -->
          <div style="padding: 12px 0;">
            <Space wrap :size="12">
              <Select v-model:value="rightSearchField"  style="width: 120px;" :options="rightSearchFields" />
              <Select v-model:value="rightSearchMode"  style="width: 110px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
              <Input v-model:value="rightSearchKeyword" placeholder="请输入关键字"  style="width: 220px;" allowClear />
              <Button type="primary" ><SearchOutlined /> 搜索</Button>
              <Button  @click="resetRightSearch"><ReloadOutlined /> 重置</Button>
            </Space>
          </div>

          <!-- ===== 用户 Tab ===== -->
          <TabPane key="user" tab="用户">
              <!-- 操作按钮栏 -->
              <div style="margin-bottom: 12px; display: flex; gap: 8px;">
                <Button type="primary"  @click="openAddUserToOrg"><UserAddOutlined /> 新增用户</Button>
                <Button  @click="openBindUser"><LinkOutlined /> 绑定用户</Button>
                <Button danger  :disabled="!selectedUserRowKeys.length" @click="batchUnbind"><DisconnectOutlined /> 批量解绑</Button>
              </div>

              <Table :columns="userColumns" :data-source="filteredDeptUsers" row-key="id"
                size="middle" :pagination="false" :row-selection="userRowSelection">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'roles'">
                    <span v-if="record.roleList?.length">{{ record.roleList.map((r: any) => r.name).join(', ') }}</span>
                    <span v-else style="color: #bfbfbf;">--</span>
                  </template>
                  <template v-else-if="column.key === 'positions'">
                    <span v-if="record.positions?.length">{{ record.positions.map((p: any) => p.name).join(', ') }}</span>
                    <span v-else style="color: #bfbfbf;">--</span>
                  </template>
                  <template v-else-if="column.key === 'status'">
                    <Badge :status="record.status === 1 ? 'success' : 'error'" :text="record.status === 1 ? '启用' : '禁用'" />
                  </template>
                  <template v-else-if="column.key === 'action'">
                    <Popconfirm title="确认解绑该用户？" @confirm="handleUnbindUser(record)">
                      <a style="color: #bfbfbf;" class="tree-act-del" title="解绑"><DisconnectOutlined /></a>
                    </Popconfirm>
                  </template>
                </template>
              </Table>
              <Empty v-if="!filteredDeptUsers.length" style="margin-top: 60px;" description="暂无用户" />
            </TabPane>

            <!-- ===== 资产 Tab ===== -->
            <TabPane key="asset" tab="资产">
              <div style="margin-bottom: 12px; display: flex; gap: 8px;">
                <Button type="primary"  @click="openAssetBind('product')"><PlusOutlined /> 添加绑定</Button>
                <Button danger  :disabled="!selectedAssetRowKeys.length" @click="batchAssetUnbind"><DisconnectOutlined /> 批量解绑</Button>
              </div>

              <Table :columns="assetColumns" :data-source="orgAllAssets" row-key="id"
                size="middle" :pagination="false" :row-selection="assetRowSelection">
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'product'">
                    <span>{{ record.type === 'product' ? '--' : (record.targetName || '--') }}</span>
                  </template>
                  <template v-else-if="column.key === 'permission'">
                    <span>{{ record.permission }}</span>
                  </template>
                  <template v-else-if="column.key === 'assetStatus'">
                    <Badge :status="record.status === 1 ? 'success' : (record.status === 0 ? 'error' : 'default')"
                      :text="record.type === 'product' ? '--' : (record.status === 1 ? '在线' : record.status === 0 ? '离线' : '--')" />
                  </template>
                  <template v-else-if="column.key === 'description'">
                    <span>{{ record.type === 'product' ? '产品资产绑定' : '设备资产绑定' }}</span>
                  </template>
                  <template v-else-if="column.key === 'action'">
                    <Popconfirm title="确认移除该资产？" @confirm="store.deleteAssetBinding(record.id)">
                      <a style="color: #bfbfbf;" class="tree-act-del" title="移除">
                        <DeleteOutlined />
                      </a>
                    </Popconfirm>
                  </template>
                </template>
              </Table>

              <Empty v-if="!orgAllAssets.length" style="margin-top: 60px;" description="暂无绑定资产" />
            </TabPane>
          </Tabs>
      </div>
      <div v-else style="flex: 1; display: flex; align-items: center; justify-content: center; color: #8c8c8c;">
        请在左侧选择组织
      </div>
    </div>

    <!-- ========== 组织新增/编辑弹窗 ========== -->
    <Modal v-model:open="showOrgModal" :title="saveType === 'add' ? '新增组织' : '编辑组织'" :width="480"
      @ok="confirmOrgSave" @cancel="showOrgModal = false" :confirmLoading="saving" okText="确认" cancelText="取消" destroyOnClose>
      <Form ref="formRef" :model="orgFormData" layout="vertical" style="margin-top: 12px;">
        <Form.Item name="parentId" label="上级组织">
          <TreeSelect v-model:value="orgFormData.parentId" style="width: 100%;" placeholder="请选择上级组织（留空为顶级）"
            :tree-data="treeDataForSelect" :field-names="{ value: 'id', label: 'name', children: 'children' }"
            :allow-clear="true"  />
        </Form.Item>
        <Form.Item name="name" label="组织名称" :rules="[{ required: true, message: '请输入组织名称' }, { max: 64, message: '最多64个字符' }]">
          <Input v-model:value="orgFormData.name" placeholder="请输入组织名称"  :maxlength="64" />
        </Form.Item>
        <Form.Item name="sortIndex" label="排序" :rules="[{ required: true, message: '请输入排序值' }]">
          <Input v-model:value="orgFormData.sortIndex" placeholder="请输入排序值"  />
        </Form.Item>
      </Form>
    </Modal>


    <!-- ========== 资产绑定弹窗 ========== -->
    <Modal v-model:open="showAssetModal" title="添加绑定" :width="800"
      @ok="confirmAssetBind" @cancel="showAssetModal = false" okText="确认" cancelText="取消">
      <!-- Tab 切换产品和设备 -->
      <Tabs v-model:activeKey="assetBindType" style="margin-top: -8px;">
        <TabPane key="product" tab="产品">
          <div style="margin-bottom: 12px;">
            <Input v-model:value="assetSearchKeyword" placeholder="请输入产品名称搜索" allowClear >
              <template #suffix><SearchOutlined /></template>
            </Input>
          </div>
          <Table
            :columns="assetBindProductColumns"
            :data-source="filteredAvailableAssets" row-key="id" size="middle"
            :pagination="{ pageSize: 10, size: 'small', showTotal: (total: number) => '共 ' + total + ' 条' }"
            :row-selection="{ selectedRowKeys: selectedAssetIds, onChange: (keys: string[]) => selectedAssetIds = keys }"
            style="flex: 1;">
            <template #title-slot-permission>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span>资产权限</span>
                <Checkbox :checked="assetBindBatchPerms.read" @change="(e: any) => assetPermsBatchChange(e.target.checked, 'read')">查看</Checkbox>
                <Checkbox :checked="assetBindBatchPerms.write" @change="(e: any) => assetPermsBatchChange(e.target.checked, 'write')">编辑</Checkbox>
                <Checkbox :checked="assetBindBatchPerms.delete" @change="(e: any) => assetPermsBatchChange(e.target.checked, 'delete')">删除</Checkbox>
              </div>
            </template>
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'permission'">
                <div style="display: flex; gap: 8px;">
                  <Checkbox :checked="assetBindPerms[record.id]?.includes('read')" @change="() => assetPermToggle(record.id, 'read')">查看</Checkbox>
                  <Checkbox :checked="assetBindPerms[record.id]?.includes('write')" @change="() => assetPermToggle(record.id, 'write')">编辑</Checkbox>
                  <Checkbox :checked="assetBindPerms[record.id]?.includes('delete')" @change="() => assetPermToggle(record.id, 'delete')">删除</Checkbox>
                </div>
              </template>
            </template>
          </Table>
        </TabPane>
        <TabPane key="device" tab="设备">
          <div style="margin-bottom: 12px;">
            <Input v-model:value="assetSearchKeyword" placeholder="请输入设备名称搜索" allowClear >
              <template #suffix><SearchOutlined /></template>
            </Input>
          </div>
          <Table
            :columns="assetBindDeviceColumns"
            :data-source="filteredAvailableAssets" row-key="id" size="middle"
            :pagination="{ pageSize: 10, size: 'small', showTotal: (total: number) => '共 ' + total + ' 条' }"
            :row-selection="{ selectedRowKeys: selectedAssetIds, onChange: (keys: string[]) => selectedAssetIds = keys }"
            style="flex: 1;">
            <template #title-slot-permission>
              <div style="display: flex; align-items: center; gap: 8px;">
                <span>资产权限</span>
                <Checkbox :checked="assetBindBatchPerms.read" @change="(e: any) => assetPermsBatchChange(e.target.checked, 'read')">查看</Checkbox>
                <Checkbox :checked="assetBindBatchPerms.write" @change="(e: any) => assetPermsBatchChange(e.target.checked, 'write')">编辑</Checkbox>
                <Checkbox :checked="assetBindBatchPerms.delete" @change="(e: any) => assetPermsBatchChange(e.target.checked, 'delete')">删除</Checkbox>
              </div>
            </template>
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <Badge :status="record.status === 1 ? 'success' : 'error'" :text="record.status === 1 ? '在线' : '离线'" />
              </template>
              <template v-else-if="column.key === 'permission'">
                <div style="display: flex; gap: 8px;">
                  <Checkbox :checked="assetBindPerms[record.id]?.includes('read')" @change="() => assetPermToggle(record.id, 'read')">查看</Checkbox>
                  <Checkbox :checked="assetBindPerms[record.id]?.includes('write')" @change="() => assetPermToggle(record.id, 'write')">编辑</Checkbox>
                  <Checkbox :checked="assetBindPerms[record.id]?.includes('delete')" @change="() => assetPermToggle(record.id, 'delete')">删除</Checkbox>
                </div>
              </template>
            </template>
          </Table>
        </TabPane>
      </Tabs>
    </Modal>
    <!-- ========== 绑定用户弹窗 ========== -->
    <Modal v-model:open="showUserBindModal" :title="userBindMode === 'bind' ? '绑定用户' : '新增用户'" :width="675"
      @ok="confirmUserBind" @cancel="showUserBindModal = false" :maskClosable="false" okText="确认" cancelText="取消">
      <!-- 绑定用户模式：表格选择 -->
      <template v-if="userBindMode === 'bind'">
        <div style="margin-bottom: 12px;">
          <Input v-model:value="userBindSearchKeyword" placeholder="搜索姓名或用户名" allowClear>
            <template #suffix><SearchOutlined /></template>
          </Input>
        </div>
        <Table :columns="[
          { title: '姓名', dataIndex: 'name', key: 'name' },
          { title: '用户名', dataIndex: 'username', key: 'username', width: 140 },
          { title: '角色', key: 'roles', width: 160 },
          { title: '状态', key: 'status', width: 80 },
        ]" :data-source="availableBindUsers" row-key="id" :pagination="false"
          :row-selection="{ selectedRowKeys: userBindSelected, onChange: (keys: string[]) => userBindSelected = keys }"
          style="max-height: 400px; overflow-y: auto;">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'roles'">
              <span v-if="record.roleList?.length">{{ record.roleList.map((r: any) => r.name).join(', ') }}</span>
              <span v-else style="color: #bfbfbf;">--</span>
            </template>
            <template v-else-if="column.key === 'status'">
              <Badge :status="record.status === 1 ? 'success' : 'error'" :text="record.status === 1 ? '启用' : '禁用'" />
            </template>
          </template>
        </Table>
        <Empty v-if="!availableBindUsers.length" style="margin-top: 40px;" description="暂无可绑定的用户" />
      </template>
      <!-- 新增用户模式：JetLinks 标准表单 -->
      <template v-else>
        <Form ref="userFormRef" :model="orgNewUserForm" layout="vertical">
          <div class="form-section-name">基本信息</div>
          <Row :gutter="24">
            <Col :span="24">
              <Form.Item name="name" label="姓名" :rules="[{ required: true, message: '请输入姓名' }, { max: 64, message: '最多64个字符' }]">
                <Input v-model:value="orgNewUserForm.name" placeholder="请输入姓名" :maxlength="64" />
              </Form.Item>
            </Col>
          </Row>
          <Row :gutter="24">
            <Col :span="12">
              <Form.Item name="telephone" label="手机号"
                :rules="[{ pattern: /^1[3456789]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }]">
                <Input v-model:value="orgNewUserForm.telephone" placeholder="请输入手机号" :maxlength="64" />
              </Form.Item>
            </Col>
            <Col :span="12">
              <Form.Item name="email" label="邮箱"
                :rules="[{ pattern: /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/, message: '请输入正确的邮箱', trigger: 'blur' }]">
                <Input v-model:value="orgNewUserForm.email" placeholder="请输入邮箱" :maxlength="64" />
              </Form.Item>
            </Col>
          </Row>
          <Row :gutter="24">
            <Col :span="12">
              <Form.Item name="roleIdList" label="角色">
                <Select v-model:value="orgNewUserForm.roleIdList" mode="multiple" placeholder="请选择角色"
                  :options="store.roles.map(r => ({ value: r.id, label: r.name }))" />
              </Form.Item>
            </Col>
            <Col :span="12">
              <Form.Item name="orgIdList" label="组织">
                <Select v-model:value="orgNewUserForm.orgIdList" mode="multiple" placeholder="请选择组织" disabled>
                  <Select.Option v-if="selectedDept" :value="selectedDept.id">{{ selectedDept.name }}</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <div class="form-section-name">登录设置</div>
          <Row :gutter="24">
            <Col :span="24">
              <Form.Item name="username" label="用户名" :rules="[{ required: true, message: '请输入用户名' }, { max: 64, message: '最多64个字符' }]">
                <Input v-model:value="orgNewUserForm.username" placeholder="请输入用户名" :maxlength="64" />
              </Form.Item>
            </Col>
          </Row>
          <Row :gutter="24">
            <Col :span="24">
              <Form.Item name="password" label="密码" :rules="[{ required: true, message: '' }, { min: 8, message: '密码至少8位' }]">
                <Input.Password v-model:value="orgNewUserForm.password" placeholder="请输入密码（至少8位）" :maxlength="64" />
              </Form.Item>
            </Col>
          </Row>
          <Row :gutter="24">
            <Col :span="24">
              <Form.Item name="confirmPassword" label="确认密码" :rules="[{ required: true, message: '' }]">
                <Input.Password v-model:value="orgNewUserForm.confirmPassword" placeholder="请再次输入密码" :maxlength="64" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </template>
    </Modal>

    <!-- ========== 批量解绑确认弹窗 ========== -->
    <Modal v-model:open="showUnbindConfirm" title="确认解绑" :width="420"
      @ok="confirmUnbind" @cancel="showUnbindConfirm = false" okText="确认解绑" cancelText="取消">
      <div style="padding: 8px 0;">
        <div style="margin-bottom: 12px;">
          确认解绑选中的 <span style="font-weight: 600; color: #1677ff;">{{ unbindTargetUsers.length }}</span> 个用户？
        </div>
      </div>
    </Modal>
  </div>
</template>

<style scoped>
.form-section-name {
  margin-bottom: 10px;
  font-size: 16px;
}
.form-section-name::before {
  width: 2px;
  background-color: #b8b8b8;
  display: inline-block;
  height: 13px;
  margin-right: 3px;
  content: '';
}
:deep(.ant-tree .ant-tree-node-content-wrapper) { flex: 1; min-width: 0; }
:deep(.ant-tabs) { flex: 1; display: flex; flex-direction: column; }
:deep(.ant-tabs-content-holder) { flex: 1; min-height: 0; overflow-y: auto; }
</style>
