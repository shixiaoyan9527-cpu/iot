<script setup lang="ts">
import { ref, computed, nextTick, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { Card, Tabs, Form, Input, Select, Button, Space, Modal, Popconfirm, message, TreeSelect } from 'ant-design-vue'
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import GroupTreePanel from '@/components/binding/GroupTreePanel.vue'
import AddBindModal from '@/components/binding/AddBindModal.vue'
import BoundTable from '@/components/binding/BoundTable.vue'
import type { AppModule, Device, DeviceGroup } from '@/types'

const route = useRoute()
const router = useRouter()
const store = useAppStore()

// 根据 URL 参数获取应用模块
const appModule = computed<AppModule | undefined>(() => {
  const id = route.params.id as string
  return store.appModules.find(a => a.id === id)
})

// 二级 Tab 活动项
const activeTab = ref('basic')

// ============ 基础信息 Tab ============

const formData = ref({
  name: '',
  icon: '📦',
  description: '',
  version: '',
  provider: '',
})

function initFormData() {
  if (appModule.value) {
    formData.value = {
      name: appModule.value.name,
      icon: appModule.value.icon,
      description: appModule.value.description,
      version: appModule.value.version || '',
      provider: appModule.value.provider || '',
    }
  }
}
initFormData()

const iconOptions = [
  { label: '📦 包裹', value: '📦' },
  { label: '📊 图表', value: '📊' },
  { label: '⚡ 闪电', value: '⚡' },
  { label: '🔔 通知', value: '🔔' },
  { label: '📹 视频', value: '📹' },
  { label: '🖥️ 服务器', value: '🖥️' },
  { label: '🔊 音频', value: '🔊' },
  { label: '🗺️ 地图', value: '🗺️' },
  { label: '📈 趋势', value: '📈' },
  { label: '🔄 循环', value: '🔄' },
  { label: '🔗 链接', value: '🔗' },
  { label: '🏠 首页', value: '🏠' },
]

function saveBasicInfo() {
  if (!appModule.value) return
  if (!formData.value.name.trim()) {
    message.warning('请输入应用名称')
    return
  }
  store.editAppModule(appModule.value.id, {
    name: formData.value.name,
    icon: formData.value.icon,
    description: formData.value.description,
    version: formData.value.version,
    provider: formData.value.provider,
  })
  message.success('保存成功')
}

// ============ 设备绑定 Tab — 使用共享组件 ============

const boundDevices = computed<string[]>(() => appModule.value?.boundDevices || [])

// ---- 左侧分组树 ----
const treeSearchKeyword = ref('')
const selectedGroupKeys = ref<string[]>(['all'])
const expandedGroupKeys = ref<string[]>(['all'])

// 构建设备分组树数据（Ant Design Tree 格式，含"全部"根节点）
const deviceGroupTreeData = computed(() => {
  let groups = store.deviceGroups
  if (treeSearchKeyword.value.trim()) {
    const kw = treeSearchKeyword.value.toLowerCase()
    groups = groups.filter(g => g.name.toLowerCase().includes(kw))
  }
  return [
    {
      id: 'all',
      name: '全部',
      children: groups.map(g => ({
        id: g.id,
        name: g.name,
        isLeaf: true,
        data: g,
      })),
    },
  ]
})

// 当前选中的分组
const selectedGroup = computed<DeviceGroup | null>(() => {
  if (!selectedGroupKeys.value.length || selectedGroupKeys.value[0] === 'all') return null
  return store.deviceGroups.find(g => g.id === selectedGroupKeys.value[0]) || null
})

// 分组树选中回调
function handleTreeSelect(keys: string[]) {
  selectedGroupKeys.value = keys
}

// 分组树展开回调
function handleTreeExpand(keys: string[]) {
  expandedGroupKeys.value = keys
}

// ---- 右侧已绑定设备列表 ----

// 当前分组下已绑定的设备
const groupBoundDevices = computed<Device[]>(() => {
  if (!selectedGroup.value) {
    // 未选分组时显示所有已绑定设备
    return store.devices.filter(d => boundDevices.value.includes(d.id))
  }
  // 选了分组时，显示该分组中且已绑定的设备
  const bindings = store.groupDeviceBindings.filter(b => b.groupId === selectedGroup.value!.id)
  const groupDeviceIds = bindings.map(b => b.deviceId)
  return store.devices.filter(d => groupDeviceIds.includes(d.id) && boundDevices.value.includes(d.id))
})

// 设备状态样式
const statusStyle = (status: string) => ({
  display: 'inline-flex', alignItems: 'center', gap: '6px',
  padding: '2px 10px', borderRadius: '4px',
  color: status === 'online' ? '#52c41a' : status === 'alert' ? '#faad14' : '#ff4d4f',
  background: status === 'online' ? '#f6ffed' : status === 'alert' ? '#fffbe6' : '#fff2f0',
  border: `1px solid ${status === 'online' ? '#b7eb8f' : status === 'alert' ? '#ffe58f' : '#ffccc7'}`,
  fontSize: '13px',
})
const statusText: Record<string, string> = { online: '在线', offline: '离线', alert: '告警' }

// 已绑定设备表格列（增加安装位置）
const boundDeviceColumns = [
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '设备状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 90 },
  { title: '所属产品', dataIndex: 'product', key: 'product', width: 120 },
  { title: '安装位置', dataIndex: 'location', key: 'location', width: 130, ellipsis: true },
  { title: '操作', key: 'action', width: 70 },
]

// BoundTable 搜索字段选项
const boundSearchFields = [
  { label: '设备名称', value: 'name' },
  { label: '设备状态', value: 'status' },
]

// BoundTable 单条解绑回调
function handleUnbindDevice(record: any) {
  if (!appModule.value) return
  store.unbindDeviceFromApp(appModule.value.id, record.id)
  message.success('解绑成功')
}

// BoundTable 批量解绑回调
function handleBatchUnbind(ids: string[]) {
  if (!appModule.value) return
  for (const deviceId of ids) {
    store.unbindDeviceFromApp(appModule.value.id, deviceId)
  }
  message.success('批量解绑成功')
}

// BoundTable 批量移动回调
function handleBatchMove(params: { ids: string[]; targetGroupId: string }) {
  if (!appModule.value) return
  const targetGroup = store.deviceGroups.find(g => g.id === params.targetGroupId)
  // 将设备绑定到目标分组
  for (const deviceId of params.ids) {
    store.bindDeviceToGroup(params.targetGroupId, deviceId)
  }
  message.success(`已将 ${params.ids.length} 台设备移动到分组「${targetGroup?.name || params.targetGroupId}」`)
}

// BoundTable 批量移动可选分组
const batchMoveGroups = computed(() => store.deviceGroups.map(g => ({ id: g.id, name: g.name })))

// ---- 添加绑定弹窗 ----
const showBindModal = ref(false)
const bindModalRef = ref()

// 未绑定的设备列表（根据分组筛选）
const unboundDevices = computed<Device[]>(() => {
  const allUnbound = store.devices.filter(d => !boundDevices.value.includes(d.id))
  if (!selectedGroup.value) return allUnbound
  // 如果选了分组，优先显示该分组下的设备
  const bindings = store.groupDeviceBindings.filter(b => b.groupId === selectedGroup.value!.id)
  const groupDeviceIds = bindings.map(b => b.deviceId)
  const inGroup = allUnbound.filter(d => groupDeviceIds.includes(d.id))
  return inGroup.length > 0 ? inGroup : allUnbound
})

// 弹窗表格列（增加安装位置）
const bindModalColumns = [
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '设备状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 90 },
  { title: '所属产品', dataIndex: 'product', key: 'product', width: 120 },
  { title: '安装位置', dataIndex: 'location', key: 'location', width: 130, ellipsis: true },
]

// 弹窗搜索字段选项（设备名称、设备状态、所属产品）
const bindSearchFields = [
  { label: '设备名称', value: 'name' },
  { label: '设备状态', value: 'status' },
  { label: '所属产品', value: 'product' },
]

function openBindModal() {
  showBindModal.value = true
}

function confirmBind(selectedIds: string[]) {
  if (!appModule.value) return
  if (selectedIds.length === 0) {
    message.warning('请先选择要绑定的设备')
    return
  }
  for (const deviceId of selectedIds) {
    store.bindDeviceToApp(appModule.value.id, deviceId)
  }
  showBindModal.value = false
  message.success(`成功绑定 ${selectedIds.length} 台设备`)
}

function cancelBind() {
  showBindModal.value = false
}

// ---- 分组管理弹窗（新增/编辑分组） ----
const showGroupModal = ref(false)
const groupSaveType = ref<'add' | 'edit'>('add')
const currentGroup = ref<Partial<DeviceGroup>>({})
const groupFormRef = ref()
const groupSaving = ref(false)
const groupFormData = ref({
  name: '',
  description: '',
})

function openAddGroup() {
  groupSaveType.value = 'add'
  currentGroup.value = {}
  groupFormData.value = { name: '', description: '' }
  showGroupModal.value = true
}

function openEditGroup(group: DeviceGroup) {
  groupSaveType.value = 'edit'
  currentGroup.value = group
  groupFormData.value = {
    name: group.name,
    description: group.description,
  }
  showGroupModal.value = true
}

function confirmGroupSave() {
  groupFormRef.value?.validate().then(() => {
    groupSaving.value = true
    setTimeout(() => {
      if (groupSaveType.value === 'edit' && currentGroup.value.id) {
        store.editDeviceGroup(currentGroup.value.id, {
          name: groupFormData.value.name,
          description: groupFormData.value.description,
        })
      } else {
        store.addDeviceGroup({
          name: groupFormData.value.name,
          description: groupFormData.value.description,
        })
      }
      message.success(groupSaveType.value === 'edit' ? '编辑成功' : '新增成功')
      groupSaving.value = false
      showGroupModal.value = false
    }, 400)
  }).catch(() => {})
}

function handleDeleteGroup(id: string) {
  store.deleteDeviceGroup(id)
  // 如果删除的是当前选中的分组，重置选中到"全部"
  if (selectedGroupKeys.value[0] === id) {
    selectedGroupKeys.value = ['all']
  }
  message.success('删除成功')
}
</script>

<template>
  <div v-if="appModule" style="padding: 0;">
    <!-- 面包屑 + 返回 -->
    <div style="padding: 16px 24px 0; display: flex; align-items: center; gap: 12px;">
      <Button type="text" @click="router.push('/app-config')" style="color: #1677ff;">
        <ArrowLeftOutlined /> 返回应用配置
      </Button>
      <span style="font-size: 14px; color: #8c8c8c;">
        项目应用 <span style="margin: 0 8px;">/</span>
        应用配置 <span style="margin: 0 8px;">/</span>
        <span style="color: #262626;">{{ appModule.name }}</span>
      </span>
    </div>

    <!-- 二级 Tab -->
    <Card :body-style="{ padding: '0' }" style="margin: 16px 24px 24px; border-radius: 8px;">
      <Tabs v-model:activeKey="activeTab" style="padding: 0 24px;" :animated="false">

        <!-- 基础信息 Tab -->
        <Tabs.TabPane key="basic" tab="基础信息">
          <div style="padding: 16px 24px 24px; max-width: 600px;">
            <Form layout="vertical">
              <Form.Item label="应用名称" required>
                <Input v-model:value="formData.name" placeholder="请输入应用名称" />
              </Form.Item>
              <Form.Item label="应用图标">
                <Select v-model:value="formData.icon" :options="iconOptions" />
              </Form.Item>
              <Form.Item label="应用描述">
                <Input.TextArea v-model:value="formData.description" placeholder="请输入应用描述" :rows="3" />
              </Form.Item>
              <Form.Item label="版本号">
                <Input v-model:value="formData.version" placeholder="请输入版本号" />
              </Form.Item>
              <Form.Item label="提供方">
                <Input v-model:value="formData.provider" placeholder="请输入提供方" />
              </Form.Item>
              <Form.Item>
                <Button type="primary" @click="saveBasicInfo">保存</Button>
              </Form.Item>
            </Form>
          </div>
        </Tabs.TabPane>

        <!-- 设备绑定 Tab：使用共享组件的左右分栏布局 -->
        <Tabs.TabPane key="device" tab="设备绑定">
          <div style="display: flex; padding: 16px 0 24px; background: #fff; gap: 0; min-height: 400px;">
            <!-- 左侧：分组树面板 -->
            <GroupTreePanel
              :treeData="deviceGroupTreeData"
              searchPlaceholder="搜索分组"
              :showAddBtn="true"
              addBtnText="新增分组"
              :width="280"
              :fieldNames="{ key: 'id', title: 'name' }"
              :showLine="{ showLeafIcon: false }"
              :defaultExpandedKeys="['all']"
              @select="handleTreeSelect"
              @expand="handleTreeExpand"
              @add="openAddGroup"
            >
              <!-- 分组树节点操作按钮（编辑/删除） -->
              <template #nodeActions="{ node }">
                <Space style="flex-shrink: 0; margin-left: 4px;" :size="0">
                  <!-- "全部"根节点不显示操作按钮 -->
                  <template v-if="node.id !== 'all' && node.data">
                    <j-permission-button type="link" style="padding:0;font-size:13px;"
                      :tooltip="{ title: '编辑' }" @click.stop="openEditGroup(node.data)">
                      <template #icon><EditOutlined /></template>
                    </j-permission-button>
                    <j-permission-button type="link" danger style="padding:0;font-size:13px;"
                      :tooltip="{ title: '删除' }"
                      :popConfirm="{ title: '确认删除该分组？', onConfirm: () => handleDeleteGroup(node.data.id) }">
                      <template #icon><DeleteOutlined /></template>
                    </j-permission-button>
                  </template>
                </Space>
              </template>
            </GroupTreePanel>

            <!-- 右侧：已绑定设备列表 -->
            <div style="flex: 1; padding: 0 24px 0 16px; min-width: 0; display: flex; flex-direction: column;">
              <BoundTable
                :columns="boundDeviceColumns"
                :dataSource="groupBoundDevices"
                rowKey="id"
                addBtnText="添加绑定"
                :showBatchAction="true"
                batchActionText="批量操作"
                :showSearch="true"
                :searchFields="boundSearchFields"
                searchPlaceholder="请输入关键字"
                :batchMoveGroups="batchMoveGroups"
                emptyText="暂无绑定设备"
                :pagination="{ pageSize: 8, size: 'small', showTotal: (total: number) => `共 ${total} 台` }"
                @add="openBindModal"
                @unbind="handleUnbindDevice"
                @batchUnbind="handleBatchUnbind"
                @batchMove="handleBatchMove"
              >
                <!-- 自定义表格单元格 -->
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'name'">
                    <a style="color: #1677ff; font-weight: 500;">{{ record.name }}</a>
                  </template>
                  <template v-else-if="column.key === 'status'">
                    <span :style="statusStyle(record.status)">
                      <span :style="{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: record.status === 'online' ? '#52c41a' : record.status === 'alert' ? '#faad14' : '#ff4d4f' }"></span>
                      {{ statusText[record.status] || record.status }}
                    </span>
                  </template>
                </template>
              </BoundTable>
            </div>
          </div>
        </Tabs.TabPane>
      </Tabs>
    </Card>
  </div>

  <!-- 模块不存在时的空状态 -->
  <div v-else style="padding: 48px 24px; text-align: center; color: #8c8c8c;">
    <div style="font-size: 16px;">应用模块不存在或已被移除</div>
    <Button type="primary" style="margin-top: 16px;" @click="router.push('/app-config')">返回应用配置</Button>
  </div>

  <!-- 添加绑定弹窗（共享组件） -->
  <AddBindModal
    ref="bindModalRef"
    :visible="showBindModal"
    title="绑定设备"
    :dataSource="unboundDevices"
    :columns="bindModalColumns"
    :showSearch="true"
    :searchFields="bindSearchFields"
    searchPlaceholder="请输入关键字"
    :width="720"
    rowKey="id"
    @confirm="confirmBind"
    @cancel="cancelBind"
  >
    <!-- 弹窗表格单元格自定义 -->
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'name'">
        <a style="color: #1677ff; font-weight: 500;">{{ record.name }}</a>
      </template>
      <template v-else-if="column.key === 'status'">
        <span :style="statusStyle(record.status)">
          <span :style="{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: record.status === 'online' ? '#52c41a' : record.status === 'alert' ? '#faad14' : '#ff4d4f' }"></span>
          {{ statusText[record.status] || record.status }}
        </span>
      </template>
    </template>
  </AddBindModal>

  <!-- 分组新增/编辑弹窗 -->
  <Modal
    v-model:open="showGroupModal"
    :title="groupSaveType === 'add' ? '新增分组' : '编辑分组'"
    :width="480"
    @ok="confirmGroupSave"
    @cancel="showGroupModal = false"
    :confirmLoading="groupSaving"
    okText="确认"
    cancelText="取消"
    destroyOnClose
  >
    <Form ref="groupFormRef" :model="groupFormData" layout="vertical" style="margin-top: 12px;">
      <Form.Item
        name="name"
        label="分组名称"
        :rules="[{ required: true, message: '请输入分组名称' }, { max: 64, message: '最多64个字符' }]"
      >
        <Input v-model:value="groupFormData.name" placeholder="请输入分组名称" :maxlength="64" />
      </Form.Item>
      <Form.Item name="description" label="分组描述">
        <Input.TextArea v-model:value="groupFormData.description" placeholder="请输入分组描述" :rows="3" />
      </Form.Item>
    </Form>
  </Modal>
</template>
