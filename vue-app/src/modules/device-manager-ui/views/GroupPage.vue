<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import { Button, Input, Table, Space, Tree, Modal, Form, Card, Empty, Badge, Tabs, Select, message } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined, LinkOutlined } from '@ant-design/icons-vue'
import type { DeviceGroup, Device } from '@/types'

const store = useAppStore()

// ============ 左侧树面板 ============

const treeSearchKeyword = ref('')
const selectedKeys = ref<string[]>([])
const expandedKeys = ref<string[]>(['all'])

const treeData = computed(() => {
  let groups = store.deviceGroups
  if (treeSearchKeyword.value.trim()) {
    const kw = treeSearchKeyword.value.toLowerCase()
    groups = groups.filter(g => g.name.toLowerCase().includes(kw))
  }
  return [
    {
      key: 'all',
      title: '全部',
      children: groups.map(g => ({
        key: g.id,
        title: g.name,
        isLeaf: true,
        data: g,
      })),
    },
  ]
})

function onSelect(keys: string[]) {
  if (keys.length) {
    selectedKeys.value = keys
  }
}

// 当前选中的分组
const selectedGroup = computed(() => {
  if (!selectedKeys.value.length || selectedKeys.value[0] === 'all') return null
  return store.deviceGroups.find(g => g.id === selectedKeys.value[0])
})

// ============ 右侧设备列表 ============

const searchKeyword = ref('')
const searchField = ref('name')
const searchMode = ref<'include' | 'exclude'>('include')
const searchFieldOptions = [
  { label: '设备名称', value: 'name' },
  { label: '所属产品', value: 'product' },
  { label: '状态', value: 'status' },
]

// 获取当前分组下的设备列表（未选分组时显示全部设备）
const groupDevices = computed(() => {
  if (!selectedGroup.value) {
    // 未选分组时显示所有设备
    return store.devices
  }
  // 查找该分组的所有绑定关系
  const bindings = store.groupDeviceBindings.filter(b => b.groupId === selectedGroup.value!.id)
  // 根据绑定关系中的 deviceId 查找设备详情
  return bindings
    .map(b => store.devices.find(d => d.id === b.deviceId))
    .filter(Boolean) as Device[]
})

// 搜索过滤后的设备（支持字段选择与包含/不包含模式）
const filteredDevices = computed(() => {
  let list = groupDevices.value
  if (searchKeyword.value.trim()) {
    const kw = searchKeyword.value.toLowerCase()
    // 状态字段特殊处理：中文关键词映射
    if (searchField.value === 'status') {
      const statusMap: Record<string, string> = { '在线': 'online', '离线': 'offline', '告警': 'alert' }
      const mapped = statusMap[kw] || kw
      list = list.filter(d => {
        const match = d.status === mapped || d.status === kw
        return searchMode.value === 'include' ? match : !match
      })
    } else {
      list = list.filter(d => {
        const fieldVal = String((d as any)[searchField.value] ?? '').toLowerCase()
        const match = fieldVal.includes(kw)
        return searchMode.value === 'include' ? match : !match
      })
    }
  }
  return list
})

function resetSearch() {
  searchKeyword.value = ''
  searchField.value = 'name'
  searchMode.value = 'include'
}

// 选中树节点时重置右侧搜索
watch(() => selectedKeys.value[0], () => {
  searchKeyword.value = ''
  searchField.value = 'name'
  searchMode.value = 'include'
})

// 设备状态样式
const statusColorMap: Record<string, { dotColor: string; textColor: string; bgColor: string; borderColor: string }> = {
  online:  { dotColor: '#52c41a', textColor: '#52c41a', bgColor: '#f6ffed', borderColor: '#b7eb8f' },
  offline: { dotColor: '#d9d9d9', textColor: '#8c8c8c', bgColor: '#fafafa', borderColor: '#d9d9d9' },
  alert:   { dotColor: '#ff4d4f', textColor: '#ff4d4f', bgColor: '#fff2f0', borderColor: '#ffccc7' },
}
function statusText(s: string) {
  return s === 'online' ? '在线' : s === 'alert' ? '告警' : '离线'
}
const statusStyle = (s: string) => ({
  display: 'inline-flex', alignItems: 'center', gap: '6px',
  padding: '2px 10px', borderRadius: '4px',
  color: statusColorMap[s]?.textColor || '#8c8c8c',
  background: statusColorMap[s]?.bgColor || '#fafafa',
  border: `1px solid ${statusColorMap[s]?.borderColor || '#d9d9d9'}`,
  fontSize: '13px',
})
const statusDotStyle = (s: string) => ({
  display: 'inline-block', width: 6, height: 6, borderRadius: '50%',
  background: statusColorMap[s]?.dotColor || '#d9d9d9',
})

// 从分组中移除设备（解绑）
function handleRemoveDevice(d: Device) {
  if (!selectedGroup.value) return
  store.unbindDeviceFromGroup(selectedGroup.value.id, d.id)
  message.success('已移除设备')
}

// ============ 分组弹窗（添加/编辑） ============

const showModal = ref(false)
const editMode = ref<'add' | 'edit'>('add')
const currentGroup = ref<DeviceGroup | null>(null)
const formRef = ref()
const formData = ref({ name: '', description: '' })

function openAdd() {
  editMode.value = 'add'
  currentGroup.value = null
  formData.value = { name: '', description: '' }
  showModal.value = true
}

function openEdit(g: DeviceGroup) {
  editMode.value = 'edit'
  currentGroup.value = g
  formData.value = { name: g.name, description: g.description }
  showModal.value = true
}

function submitGroup() {
  formRef.value?.validate().then(() => {
    if (!formData.value.name.trim()) return message.warning('请输入分组名称')
    if (editMode.value === 'add') {
      store.addDeviceGroup(formData.value)
    } else if (currentGroup.value) {
      store.editDeviceGroup(currentGroup.value.id, formData.value)
    }
    showModal.value = false
    message.success(editMode.value === 'add' ? '新增成功' : '编辑成功')
  }).catch(() => {})
}

function handleDelete(g: DeviceGroup) {
  if (selectedKeys.value[0] === g.id) {
    selectedKeys.value = []
  }
  store.deleteDeviceGroup(g.id)
  message.success('删除成功')
}

function handleTreeDelete(g: DeviceGroup) {
  if (selectedKeys.value[0] === g.id) {
    selectedKeys.value = []
  }
  store.deleteDeviceGroup(g.id)
  message.success('删除成功')
}

// ============ 关联设备弹窗 ============

const showBindModal = ref(false)
const bindSearchKeyword = ref('')
const bindSearchField = ref('name')
const bindSearchMode = ref<'include' | 'exclude'>('include')
const bindSearchFields = [
  { label: '设备名称', value: 'name' },
  { label: '所属产品', value: 'product' },
  { label: '设备类型', value: 'type' },
  { label: '状态', value: 'status' },
]
const selectedDeviceIds = ref<string[]>([])

// 弹窗中可选的设备列表（排除已在当前分组中的设备）
const availableDevices = computed(() => {
  if (!selectedGroup.value) return []
  // 已绑定到当前分组的设备ID集合
  const boundIds = new Set(
    store.groupDeviceBindings
      .filter(b => b.groupId === selectedGroup.value!.id)
      .map(b => b.deviceId)
  )
  // 过滤掉已绑定的设备
  return store.devices.filter(d => !boundIds.has(d.id))
})

// 弹窗中搜索过滤后的可选设备（支持字段选择与包含/不包含模式）
const filteredAvailableDevices = computed(() => {
  let list = availableDevices.value
  if (bindSearchKeyword.value.trim()) {
    const kw = bindSearchKeyword.value.toLowerCase()
    // 状态字段特殊处理：中文关键词映射
    if (bindSearchField.value === 'status') {
      const statusMap: Record<string, string> = { '在线': 'online', '离线': 'offline', '告警': 'alert' }
      const mapped = statusMap[kw] || kw
      list = list.filter(d => {
        const match = d.status === mapped || d.status === kw
        return bindSearchMode.value === 'include' ? match : !match
      })
    } else {
      list = list.filter(d => {
        const fieldVal = String((d as any)[bindSearchField.value] ?? '').toLowerCase()
        const match = fieldVal.includes(kw)
        return bindSearchMode.value === 'include' ? match : !match
      })
    }
  }
  return list
})

function openBindModal() {
  if (!selectedGroup.value) {
    message.warning('请先在左侧选择一个分组')
    return
  }
  bindSearchKeyword.value = ''
  bindSearchField.value = 'name'
  bindSearchMode.value = 'include'
  selectedDeviceIds.value = []
  showBindModal.value = true
}

function resetBindSearch() {
  bindSearchKeyword.value = ''
  bindSearchField.value = 'name'
  bindSearchMode.value = 'include'
}

function confirmBindDevices() {
  if (!selectedDeviceIds.value.length) {
    message.warning('请选择要关联的设备')
    return
  }
  if (!selectedGroup.value) return
  selectedDeviceIds.value.forEach(deviceId => {
    store.bindDeviceToGroup(selectedGroup.value!.id, deviceId)
  })
  message.success(`已关联 ${selectedDeviceIds.value.length} 个设备`)
  showBindModal.value = false
}

// ============ 表格列配置 ============

// 右侧设备表格列
const deviceColumns = [
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '所属产品', dataIndex: 'product', key: 'product', width: 180 },
  { title: '状态', key: 'status', width: 100 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
]

// 关联设备弹窗中的表格列
const bindDeviceColumns = [
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '所属产品', dataIndex: 'product', key: 'product', width: 160 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '状态', key: 'status', width: 90 },
]
</script>

<template>
  <div style="display: flex; background: #fff; height: 100%;">
    <!-- 左侧分组树面板 -->
    <div style="width: 300px; border-right: 1px solid #f0f0f0; padding: 16px; display: flex; flex-direction: column; min-height: 0;">
      <Input v-model:value="treeSearchKeyword" placeholder="搜索分组" allowClear style="margin-bottom: 12px;">
        <template #suffix><SearchOutlined style="color: #bfbfbf;" /></template>
      </Input>
      <Button type="primary" block style="margin-bottom: 12px;" @click="openAdd">
        <PlusOutlined /> 添加分组
      </Button>
      <div style="flex: 1; min-height: 0; overflow-y: auto;">
        <Tree
          :tree-data="treeData"
          :selected-keys="selectedKeys"
          v-model:expandedKeys="expandedKeys"
          :show-line="{ showLeafIcon: false }"
          :field-names="{ key: 'key', title: 'title' }"
          block-node
          @select="onSelect"
          style="font-size: 14px;"
        >
          <template #title="nodeData">
            <div v-if="nodeData.isLeaf" style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
              <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ nodeData.title }}</span>
              <Space style="flex-shrink: 0; margin-left: 4px;" :size="0" @click.stop>
                <j-permission-button type="link" style="padding:0; font-size: 12px;" :tooltip="{ title: '编辑' }" @click.stop="openEdit(nodeData.data)">
                  <template #icon><EditOutlined /></template>
                </j-permission-button>
                <j-permission-button type="link" danger style="padding:0; font-size: 12px;"
                  :tooltip="{ title: '删除' }"
                  :popConfirm="{ title: '确认删除该分组？', onConfirm: () => handleTreeDelete(nodeData.data) }">
                  <template #icon><DeleteOutlined /></template>
                </j-permission-button>
              </Space>
            </div>
            <span v-else>{{ nodeData.title }}</span>
          </template>
        </Tree>
        <Empty v-if="store.deviceGroups.length === 0" description="暂无分组数据" :image="Empty.PRESENTED_IMAGE_SIMPLE" />
      </div>
    </div>

    <!-- 右侧内容区 -->
    <div style="flex: 1; min-width: 0; display: flex; flex-direction: column;">
      <!-- 搜索栏（与左侧分组搜索栏对齐同一行） -->
      <div style="padding: 16px 24px; display: flex; align-items: center; justify-content: space-between;">
        <Space wrap :size="12">
          <Select v-model:value="searchField" style="width: 120px;" :options="searchFieldOptions" />
          <Select v-model:value="searchMode" style="width: 110px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
          <Input v-model:value="searchKeyword" placeholder="请输入关键字" style="width: 220px;" allowClear @pressEnter="() => {}" />
          <Button type="primary"><SearchOutlined /> 搜索</Button>
          <Button @click="resetSearch"><ReloadOutlined /> 重置</Button>
        </Space>
        <Button v-if="selectedGroup" type="primary" @click="openBindModal"><LinkOutlined /> 关联设备</Button>
      </div>

      <!-- 设备表格 -->
      <Card :body-style="{ padding: 0 }" style="border-radius: 8px;">
        <div style="padding: 8px 24px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 13px; color: #8c8c8c;">
            <template v-if="selectedGroup">{{ selectedGroup.name }} · </template>
            共 {{ filteredDevices.length }} 台设备
          </span>
        </div>

        <Table :columns="deviceColumns" :data-source="filteredDevices" row-key="id"
          :scroll="{ x: 600 }"
          :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total: number, range: [number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'name'">
              <a style="color: #1677ff; font-weight: 500;">{{ record.name }}</a>
            </template>
            <template v-else-if="column.key === 'product'">
              <span>{{ record.product }}</span>
            </template>
            <template v-else-if="column.key === 'status'">
              <span :style="statusStyle(record.status)">
                <span :style="statusDotStyle(record.status)"></span>
                {{ statusText(record.status) }}
              </span>
            </template>
            <template v-else-if="column.key === 'action'">
              <!-- 仅选中分组时才显示移除按钮 -->
              <j-permission-button v-if="selectedGroup" type="link" danger style="padding:0"
                :tooltip="{ title: '移除' }"
                :popConfirm="{ title: '确认从该分组移除此设备？', onConfirm: () => handleRemoveDevice(record) }">
                <template #icon><DeleteOutlined /></template>
              </j-permission-button>
            </template>
          </template>
        </Table>
      </Card>
    </div>
  </div>

  <!-- 新增/编辑分组弹窗 -->
  <Modal v-model:open="showModal" :title="editMode === 'add' ? '添加分组' : '编辑分组'" :width="480"
    @ok="submitGroup" @cancel="showModal = false" okText="确认" cancelText="取消" destroyOnClose>
    <Form ref="formRef" :model="formData" layout="vertical" style="margin-top: 12px;">
      <Form.Item name="name" label="分组名称" :rules="[{ required: true, message: '请输入分组名称' }]">
        <Input v-model:value="formData.name" placeholder="请输入分组名称" :maxlength="64" />
      </Form.Item>
      <Form.Item name="description" label="分组描述">
        <Input.TextArea v-model:value="formData.description" placeholder="请输入分组描述" :rows="3" :maxlength="200" />
      </Form.Item>
    </Form>
  </Modal>

  <!-- 关联设备弹窗（与标准搜索组件一致，支持包含/不包含模式） -->
  <Modal v-model:open="showBindModal" title="关联设备" :width="800"
    @ok="confirmBindDevices" @cancel="showBindModal = false" okText="确认" cancelText="取消" destroyOnClose>
    <div style="margin-bottom: 12px; margin-top: -8px; display: flex; align-items: center; gap: 8px;">
      <Select v-model:value="bindSearchField" style="width: 120px;" :options="bindSearchFields" />
      <Select v-model:value="bindSearchMode" style="width: 110px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
      <Input v-model:value="bindSearchKeyword" placeholder="请输入关键字" allowClear style="width: 220px;" @pressEnter="() => {}">
        <template #suffix><SearchOutlined style="color: #bfbfbf;" /></template>
      </Input>
      <Button type="primary" @click="() => {}"><SearchOutlined /> 搜索</Button>
      <Button @click="resetBindSearch"><ReloadOutlined /> 重置</Button>
    </div>
    <Table
      :columns="bindDeviceColumns"
      :data-source="filteredAvailableDevices" row-key="id" size="middle"
      :pagination="{ pageSize: 10, size: 'small', showTotal: (total: number) => '共 ' + total + ' 条' }"
      :row-selection="{ selectedRowKeys: selectedDeviceIds, onChange: (keys: string[]) => selectedDeviceIds = keys }">
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <span style="font-weight: 500;">{{ record.name }}</span>
        </template>
        <template v-else-if="column.key === 'product'">
          <span>{{ record.product }}</span>
        </template>
        <template v-else-if="column.key === 'status'">
          <Badge :status="record.status === 'online' ? 'success' : record.status === 'alert' ? 'warning' : 'error'"
            :text="statusText(record.status)" />
        </template>
      </template>
    </Table>
  </Modal>
</template>

<style scoped>
:deep(.ant-tree .ant-tree-node-content-wrapper) { flex: 1; min-width: 0; }
:deep(.ant-tree-treenode) { width: 100%; }
</style>
