<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { Tabs, Table, Button, Input, Select, Typography, Space, Card, Modal, Checkbox, Tooltip, message } from 'ant-design-vue'
import { PlusOutlined, DeleteOutlined, RightOutlined, SearchOutlined, ReloadOutlined, ExclamationCircleOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()
const store = useAppStore()
const member = computed(() => store.currentMember!)
const project = computed(() => store.currentProject!)

const activeTab = ref<'devices'|'settings'>('devices')
onMounted(() => {
  if (route.query.tab === 'settings') activeTab.value = 'settings'
})

// 设置 Tab 表单模型：进入页面/切换成员时用当前成员数据初始化
const settingsForm = ref({ nickname: '', account: '', email: '', phone: '' })
function resetSettingsForm() {
  const m = store.currentMember
  settingsForm.value = {
    nickname: m?.nickname ?? '', account: m?.account ?? '',
    email: m?.email ?? '', phone: m?.phone ?? '',
  }
}
resetSettingsForm()
watch(() => store.currentMember?.id, resetSettingsForm)

// 保存设置：写回 store，跨页生效
function saveSettings() {
  if (!store.currentMember) return
  if (!settingsForm.value.nickname.trim()) {
    message.warning('昵称不能为空')
    return
  }
  store.updateMember(store.currentMember.id, { ...settingsForm.value })
  message.success('保存成功')
}

const search = ref('')
const selectedRowKeys = ref<string[]>([])
const currentPage = ref(1)
const pageSize = ref(10)

function goBack() {
  store.currentMember = null
  router.push('/project-mgmt')
}

const allDevices = ref([
  { id: "d1", name: "温度传感器-01", status: "online", type: "传感器", product: "TMP-3000", lastOnline: "2025-06-22 16:30:00", linkedAt: "2025-03-15 10:00:00" },
  { id: "d2", name: "振动检测仪-03", status: "online", type: "检测仪", product: "VIB-200X", lastOnline: "2025-06-22 16:28:00", linkedAt: "2025-04-20 14:30:00" },
  { id: "d5", name: "流量计-02", status: "online", type: "传感器", product: "FLW-80A", lastOnline: "2025-06-22 16:31:00", linkedAt: "2025-05-10 09:00:00" },
  { id: "d6", name: "CO2检测仪-05", status: "online", type: "检测仪", product: "CO2-X1", lastOnline: "2025-06-22 16:25:00", linkedAt: "2025-02-28 11:15:00" },
  { id: "d8", name: "门禁控制器-04", status: "online", type: "控制器", product: "ACC-100", lastOnline: "2025-06-22 16:29:00", linkedAt: "2025-06-01 08:30:00" },
  { id: "d9", name: "摄像头-09", status: "online", type: "视频", product: "CAM-4K", lastOnline: "2025-06-22 16:32:00", linkedAt: "2025-04-05 16:00:00" },
  { id: "d3", name: "压力表-07", status: "offline", type: "传感器", product: "PRS-100", lastOnline: "2025-06-21 08:14:00", linkedAt: "2025-03-20 13:00:00" },
  { id: "d4", name: "电能表-12", status: "alert", type: "计量仪", product: "ELM-500", lastOnline: "2025-06-22 15:00:00", linkedAt: "2025-01-15 10:30:00" },
  { id: "d7", name: "烟雾报警器-11", status: "offline", type: "报警器", product: "SMK-V2", lastOnline: "2025-06-20 22:10:00", linkedAt: "2025-05-22 09:45:00" },
  { id: "d10", name: "水位传感器-06", status: "alert", type: "传感器", product: "WLV-50", lastOnline: "2025-06-22 14:55:00", linkedAt: "2025-02-10 14:00:00" },
  { id: "d11", name: "湿度计-08", status: "online", type: "传感器", product: "HUM-30", lastOnline: "2025-06-22 16:27:00", linkedAt: "2025-06-10 07:30:00" },
  { id: "d12", name: "智能网关-01", status: "online", type: "网关", product: "GW-Pro", lastOnline: "2025-06-22 16:33:00", linkedAt: "2025-03-01 12:00:00" },
])

const filteredDevices = computed(() => {
  const list = allDevices.value.filter(d => d.name.includes(search.value))
  return list.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
})
const totalDevices = computed(() => allDevices.value.filter(d => d.name.includes(search.value)).length)

const deviceColumns = [
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '设备活跃时间', dataIndex: 'lastOnline', key: 'lastOnline', width: 180 },
  { title: '关联时间', dataIndex: 'linkedAt', key: 'linkedAt', width: 180 },
]

const showAddDeviceModal = ref(false)
const addDeviceSearch = ref('')
const addDeviceSelected = ref<string[]>([])

// 可添加设备候选池：项目内尚未关联到该成员的设备
const devicePool = [
  { id: "d13", name: "红外感应器-13", status: "online", type: "传感器", product: "IR-90", lastOnline: "2025-06-22 16:20:00" },
  { id: "d14", name: "电磁阀-14", status: "offline", type: "执行器", product: "VAL-70", lastOnline: "2025-06-21 10:05:00" },
  { id: "d15", name: "光照传感器-15", status: "online", type: "传感器", product: "LUX-20", lastOnline: "2025-06-22 16:15:00" },
  { id: "d16", name: "PM2.5检测仪-16", status: "alert", type: "检测仪", product: "PM-X2", lastOnline: "2025-06-22 13:40:00" },
  { id: "d17", name: "智能插座-17", status: "online", type: "控制器", product: "SKT-10", lastOnline: "2025-06-22 16:18:00" },
]
// 候选 = 设备池中排除已关联的设备，并按关键词过滤
const availableDevices = computed(() => {
  const linkedIds = new Set(allDevices.value.map(d => d.id))
  return devicePool.filter(d =>
    !linkedIds.has(d.id) && d.name.includes(addDeviceSearch.value)
  )
})
function openAddDevice() { addDeviceSearch.value = ''; addDeviceSelected.value = []; showAddDeviceModal.value = true }
function doAddDevices() {
  const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
  // 将勾选的候选设备补充关联时间后加入已关联列表
  const added = devicePool
    .filter(d => addDeviceSelected.value.includes(d.id))
    .map(d => ({ ...d, linkedAt: now }))
  if (added.length) allDevices.value = [...added, ...allDevices.value]
  showAddDeviceModal.value = false
  addDeviceSelected.value = []
}

const showRemoveDeviceModal = ref(false)
function confirmRemoveDevices() {
  if (selectedRowKeys.value.length === 0) return
  showRemoveDeviceModal.value = true
}
function doRemoveDevices() {
  allDevices.value = allDevices.value.filter(d => !selectedRowKeys.value.includes(d.id))
  selectedRowKeys.value = []
  showRemoveDeviceModal.value = false
}

const showRemoveMemberModal = ref(false)
function doRemoveMember() {
  // 通过 store 移除成员，返回项目设置页后列表同步刷新
  if (store.currentMember) store.removeMember(store.currentMember.id)
  showRemoveMemberModal.value = false
  router.push('/project-mgmt')
}
</script>

<template>
  <div style="padding: 16px 24px 24px;">
    <!-- 顶部模块（白色背景，独立于内容卡片） -->
    <div style="background: #fff; margin: -16px -24px 16px; padding: 16px 24px 24px; border-bottom: 1px solid #f0f0f0;">
      <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 16px;">
        <span>物联网</span><RightOutlined style="font-size: 12px;" />
        <a class="breadcrumb-link" @click="router.push('/projects')">我的项目</a><RightOutlined style="font-size: 12px;" />
        <a class="breadcrumb-link" @click="router.push('/project-mgmt')">{{ project?.name }}</a><RightOutlined style="font-size: 12px;" />
        <a class="breadcrumb-link" @click="goBack">项目设置</a><RightOutlined style="font-size: 12px;" />
        <span style="color: #262626;">用户详情</span>
      </div>
      <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
        <Button @click="goBack">返回</Button>
        <Typography.Title :level="3" style="margin: 0;">{{ member?.nickname }}</Typography.Title>
      </div>
      <Typography.Text type="secondary" style="display: block;">用户ID: {{ member?.id?.replace('m', 'user-') }}</Typography.Text>

      <Tabs v-model:activeKey="activeTab" style="margin-top: 8px; margin-bottom: -24px;">
        <Tabs.TabPane key="devices" tab="关联设备" />
        <Tabs.TabPane key="settings" tab="设置" />
      </Tabs>
    </div>

    <!-- 关联设备 Tab -->
    <div v-if="activeTab === 'devices'" style="margin-top: 8px;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
        <Input v-model:value="search" placeholder="搜索设备名称" style="width: 220px;">
          <template #prefix><SearchOutlined /></template>
        </Input>
        <Space>
          <Button type="primary" @click="openAddDevice"><PlusOutlined /> 添加关联设备</Button>
          <Button danger @click="confirmRemoveDevices" :disabled="selectedRowKeys.length === 0"><DeleteOutlined /> 移除关联设备</Button>
          <Button @click="search = ''"><ReloadOutlined /> 刷新</Button>
        </Space>
      </div>
      <Card :body-style="{ padding: 0 }">
        <Table
          :columns="deviceColumns"
          :data-source="filteredDevices"
          row-key="id"
          size="middle"
          :row-selection="{ selectedRowKeys, onChange: (keys: any[]) => selectedRowKeys = keys as string[] }"
          :pagination="{
            current: currentPage,
            pageSize: pageSize,
            total: totalDevices,
            showTotal: (total: number) => `共 ${total} 条`,
            showSizeChanger: false,
            onChange: (p: number) => currentPage = p,
          }"
        >
          <template #bodyCell="{ column, record }: { column: any; record: any }">
            <template v-if="column.key === 'name'">
              <a style="color: #1677ff; cursor: pointer;">{{ record.name }}</a>
            </template>
          </template>
        </Table>
      </Card>
    </div>

    <!-- 设置 Tab -->
    <Card v-if="activeTab === 'settings'" :body-style="{ padding: '24px' }" style="max-width: 480px;">
      <Space direction="vertical" :size="16" style="width: 100%;">
        <div v-for="row in [{label:'昵称',key:'nickname'},{label:'账号',key:'account'},{label:'邮箱',key:'email'},{label:'手机号',key:'phone'}]" :key="row.key" style="display: flex; align-items: center; gap: 16px;">
          <span style="width: 72px; text-align: right; font-weight: 500;">{{ row.label }}</span>
          <Input v-model:value="settingsForm[row.key as keyof typeof settingsForm]" size="large" style="flex: 1;" />
        </div>
        <div style="padding-left: 88px; display: flex; gap: 12px; align-items: center;">
          <Button type="primary" @click="saveSettings">保存</Button>
          <Button danger style="border-color: #ff4d4f; color: #ff4d4f;" @click="showRemoveMemberModal = true">移除成员</Button>
        </div>
      </Space>
    </Card>

    <!-- Modals -->
    <Modal v-model:open="showAddDeviceModal" title="添加关联设备" :width="600" @ok="doAddDevices" @cancel="showAddDeviceModal = false" okText="确定" cancelText="取消">
      <Input v-model:value="addDeviceSearch" placeholder="搜索设备" style="margin-bottom: 12px;">
        <template #prefix><SearchOutlined /></template>
      </Input>
      <Checkbox.Group v-model:value="addDeviceSelected" style="width: 100%;">
        <div v-for="d in availableDevices" :key="d.id" style="padding: 8px 0; border-bottom: 1px solid #f5f5f5;">
          <Checkbox :value="d.id">{{ d.name }} ({{ d.type }})</Checkbox>
        </div>
      </Checkbox.Group>
    </Modal>

    <Modal v-model:open="showRemoveDeviceModal" title="移除关联设备" :width="400" @ok="doRemoveDevices" @cancel="showRemoveDeviceModal = false" okText="确认移除" cancelText="取消">
      <p>确定要移除选中的 {{ selectedRowKeys.length }} 台关联设备吗？</p>
    </Modal>

    <Modal v-model:open="showRemoveMemberModal" title="移除成员" :width="400" @ok="doRemoveMember" @cancel="showRemoveMemberModal = false" okText="确认移除" cancelText="取消">
      <p>确定要移除成员 <b>{{ member?.nickname }}</b> 吗？</p>
    </Modal>
  </div>
</template>

<style scoped>
.breadcrumb-link { color: #8c8c8c; cursor: pointer; }
.breadcrumb-link:hover { color: #1677ff; }
:deep(.ant-table-thead > tr > th),
:deep(.ant-table-tbody > tr > td) {
  padding: 8px 24px !important;
}
</style>
