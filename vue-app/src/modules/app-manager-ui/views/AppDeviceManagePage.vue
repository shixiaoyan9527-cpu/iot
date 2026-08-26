<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { Button, Select, Input, Space, Pagination, Empty, Tooltip, Row, Col, Card, message } from 'ant-design-vue'
import {
  SearchOutlined, ReloadOutlined, UnorderedListOutlined,
  WifiOutlined, DatabaseOutlined, PoweroffOutlined, WarningOutlined,
} from '@ant-design/icons-vue'
import GroupTreePanel from '@/components/binding/GroupTreePanel.vue'
import dayjs from 'dayjs'
import type { Device } from '@/types'

const router = useRouter()
const store = useAppStore()

// ============ 设备范围：当前「设备监控」应用(app1)绑定的设备 ============
const appModule = computed(() => store.appModules.find(a => a.id === 'app1'))
const scopedDevices = computed<Device[]>(() => {
  const ids = appModule.value?.boundDevices || []
  return store.devices.filter(d => ids.includes(d.id))
})

// ============ D. 左侧分组树（数据源与「应用配置-设备绑定」页一致） ============
const showGroupPanel = ref(true)            // 分组树显隐
const selectedGroupKeys = ref<string[]>(['all'])

// 分组树：store.deviceGroups + "全部"根节点（同 AppDetailPage 设备绑定 Tab）
const deviceGroupTreeData = computed(() => [
  {
    id: 'all',
    name: '全部',
    children: store.deviceGroups.map(g => ({
      id: g.id,
      name: g.name,
      isLeaf: true,
      data: g,
    })),
  },
])
const selectedGroupId = computed(() => selectedGroupKeys.value[0] || 'all')
function handleTreeSelect(keys: string[]) {
  selectedGroupKeys.value = keys
}

// ============ C. 统一搜索三件套：字段 + 包含/不包含 + 关键字 ============
const searchField = ref<string>('name')
const searchMode = ref<'include' | 'exclude'>('include')
const searchKeyword = ref('')

const searchFieldOptions = [
  { label: '设备名称', value: 'name' },
  { label: '产品Key', value: 'product' },
  { label: '在线状态', value: 'online' },
  { label: '报警状态', value: 'alarm' },
  { label: '业务状态', value: 'propStatus' },
]
const searchModeOptions = [
  { label: '包含', value: 'include' },
  { label: '不包含', value: 'exclude' },
]

// ============ 设备筛选：分组 → 关键字（字段 + 包含/不包含） ============
const filteredDevices = computed<Device[]>(() => {
  let list = scopedDevices.value
  // 1. 分组筛选
  if (selectedGroupId.value !== 'all') {
    const groupDeviceIds = store.groupDeviceBindings
      .filter(b => b.groupId === selectedGroupId.value)
      .map(b => b.deviceId)
    list = list.filter(d => groupDeviceIds.includes(d.id))
  }
  // 2. 关键字筛选（按选中字段 + 包含/不包含模式）
  const kw = searchKeyword.value.trim().toLowerCase()
  if (kw) {
    const include = searchMode.value === 'include'
    list = list.filter(d => {
      let match = false
      if (searchField.value === 'online') {
        // 在线状态：中文关键词映射（在线=online+alert，离线=offline）
        const map: Record<string, string> = { '在线': 'online', '离线': 'offline' }
        const target = map[kw] || kw
        if (target === 'online') match = d.status === 'online' || d.status === 'alert'
        else if (target === 'offline') match = d.status === 'offline'
      } else if (searchField.value === 'alarm') {
        // 报警状态：告警=alert，正常=非alert
        if (kw.includes('告警') || kw === 'alert') match = d.status === 'alert'
        else if (kw.includes('正常') || kw === 'normal') match = d.status !== 'alert'
      } else {
        // 通用字段：字符串包含
        const val = String((d as any)[searchField.value] ?? '').toLowerCase()
        match = val.includes(kw)
      }
      return include ? match : !match
    })
  }
  return list
})

// ============ B. 状态统计卡片（总数/在线/离线/告警） ============
const stats = computed(() => {
  const total = filteredDevices.value.length
  const online = filteredDevices.value.filter(d => d.status === 'online' || d.status === 'alert').length
  const offline = filteredDevices.value.filter(d => d.status === 'offline').length
  const alarm = filteredDevices.value.filter(d => d.status === 'alert').length
  return [
    { label: '总数', value: total, color: '#1677ff', bg: '#e6f4ff', icon: DatabaseOutlined },
    { label: '在线', value: online, color: '#52c41a', bg: '#f6ffed', icon: WifiOutlined },
    { label: '离线', value: offline, color: '#8c8c8c', bg: '#fafafa', icon: PoweroffOutlined },
    { label: '告警', value: alarm, color: '#ff4d4f', bg: '#fff2f0', icon: WarningOutlined },
  ]
})

// ============ E. 分页 ============
const currentPage = ref(1)
const pageSize = ref(12)
function resetPage() { currentPage.value = 1 }
// 筛选条件变化时回到第一页
watch([selectedGroupId, searchField, searchMode, searchKeyword], () => { resetPage() })

const pagedDevices = computed<Device[]>(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredDevices.value.slice(start, start + pageSize.value)
})

// ============ 设备实物图：按类型映射 emoji 图标 + 主题色块（与预览页一致） ============
const typeIconMap: Record<string, { icon: string; bg: string }> = {
  '网关':   { icon: '📡', bg: '#e6f4ff' },
  '传感器': { icon: '🌡️', bg: '#f6ffed' },
  '检测仪': { icon: '🔬', bg: '#f9f0ff' },
  '计量仪': { icon: '⚡', bg: '#fffbe6' },
  '报警器': { icon: '🔔', bg: '#fff7e6' },
  '控制器': { icon: '🔒', bg: '#e6fffb' },
  '视频':   { icon: '📹', bg: '#fff0f6' },
}
function typeIcon(d: Device) {
  return typeIconMap[d.type] || { icon: '📦', bg: '#fafafa' }
}

// ============ 遥测字段配置（按设备类型动态） ============
// 「状态」字段显示设备上报的业务属性状态(propStatus)，与在线/离线/告警独立
interface TeleField { label: string; key: string; unit?: string; format?: (v: any) => string }
// 通用：电池 / 温度 / 湿度 / 业务状态
const COMMON_FIELDS: TeleField[] = [
  { label: '电池', key: 'battery', unit: '%', format: (v) => (v == null ? '' : `${v}`) },
  { label: '温度', key: 'temperature', unit: '℃', format: (v) => (v == null ? '' : `${v}`) },
  { label: '湿度', key: 'humidity', unit: '%', format: (v) => (v == null ? '' : `${v}`) },
  { label: '状态', key: 'propStatus', format: (v) => (v == null ? '' : String(v)) },
]
// 环境传感器：CO2 / 温度 / 湿度 / 业务状态
const ENV_FIELDS: TeleField[] = [
  { label: 'CO2', key: 'co2', unit: 'ppm', format: (v) => (v == null ? '' : `${v}`) },
  { label: '温度', key: 'temperature', unit: '℃', format: (v) => (v == null ? '' : `${v}`) },
  { label: '湿度', key: 'humidity', unit: '%', format: (v) => (v == null ? '' : `${v}`) },
  { label: '状态', key: 'propStatus', format: (v) => (v == null ? '' : String(v)) },
]
// 门磁：开关状态 / 防拆 / 电池（门磁业务状态即开关）
const DOOR_FIELDS: TeleField[] = [
  { label: '状态', key: 'doorState', format: (v) => (v === 'open' ? '开门' : v === 'closed' ? '关门' : '') },
  { label: '防拆', key: 'tamper', format: (v) => (v === true ? '已触发' : v === false ? '正常' : '') },
  { label: '电池', key: 'battery', unit: '%', format: (v) => (v == null ? '' : `${v}`) },
]
function getTelemetryFields(d: Device): TeleField[] {
  // CO2 检测仪 → 环境传感器字段
  if ((d.product || '').includes('CO2') || d.name.includes('CO2')) return ENV_FIELDS
  // 门禁控制器 → 门磁字段
  if (d.type === '控制器' || d.name.includes('门禁')) return DOOR_FIELDS
  // 其余 → 通用字段
  return COMMON_FIELDS
}
// 取字段显示值（无值显示 `-` 占位）
function fieldText(d: Device, f: TeleField): string {
  const raw = (d as any)[f.key]
  if (raw == null) return '-'
  const formatted = f.format ? f.format(raw) : String(raw)
  if (formatted === '') return '-'
  return f.unit ? `${formatted}${f.unit}` : formatted
}
// 判断字段值是否为告警态（异常业务属性状态标红显示）
function isAlarmValue(d: Device, f: TeleField): boolean {
  const raw = (d as any)[f.key]
  if (raw == null) return false
  if (f.key === 'propStatus') return raw !== '正常'    // 超标/漏水/高温等标红
  if (f.key === 'doorState') return raw === 'open'     // 门磁开门标红
  if (f.key === 'tamper') return raw === true          // 防拆触发标红
  return false
}

// ============ WiFi 信号（右上角图标，区分在线/离线） ============
function signalBars(level: number | undefined): number {
  if (level == null) return 0
  return Math.max(0, Math.min(4, level))
}
// WiFi 图标颜色：离线灰；在线满信号绿、弱信号橙
function wifiColor(d: Device): string {
  if (d.status === 'offline') return '#bfbfbf'
  const lvl = signalBars(d.wifiSignal)
  return lvl >= 3 ? '#52c41a' : lvl >= 1 ? '#faad14' : '#bfbfbf'
}
function signalText(d: Device): string {
  const lvl = signalBars(d.wifiSignal)
  const text = ['无信号', '弱', '中', '良', '强'][lvl]
  const online = d.status === 'offline' ? '离线' : '在线'
  return `${d.signalType || '未知'} · 信号${text} · ${online}`
}

// ============ 状态样式（在线/离线/告警） ============
const statusMap: Record<string, { text: string; color: string; bg: string; border: string; dot: string }> = {
  online:  { text: '正常', color: '#52c41a', bg: '#f6ffed', border: '#b7eb8f', dot: '#52c41a' },
  alert:   { text: '告警', color: '#ff4d4f', bg: '#fff2f0', border: '#ffccc7', dot: '#ff4d4f' },
  offline: { text: '离线', color: '#8c8c8c', bg: '#fafafa', border: '#d9d9d9', dot: '#bfbfbf' },
}
function statusInfo(s: string) {
  return statusMap[s] || statusMap.offline
}

// ============ 操作 ============
function handleSearch() { resetPage() }
function handleRefresh() {
  searchField.value = 'name'
  searchMode.value = 'include'
  searchKeyword.value = ''
  resetPage()
  message.success('已刷新筛选条件')
}
// 手动刷新单台设备数据（模拟遥测上报）
function refreshDevice(d: Device) {
  const idx = store.devices.findIndex(x => x.id === d.id)
  if (idx < 0) return
  const dev = store.devices[idx]
  dev.updateTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
  // 遥测数据微调（带边界 clamp）
  if (dev.temperature != null) {
    dev.temperature = +Math.max(-40, Math.min(85, dev.temperature + (Math.random() * 0.4 - 0.2))).toFixed(1)
  }
  if (dev.humidity != null) {
    dev.humidity = Math.max(0, Math.min(100, Math.round(dev.humidity + (Math.random() * 0.6 - 0.3))))
  }
  if (dev.co2 != null) {
    dev.co2 = Math.max(400, Math.min(2000, Math.round(dev.co2 + (Math.random() * 20 - 10))))
  }
  if (dev.battery != null) {
    dev.battery = Math.max(0, Math.min(100, dev.battery))
  }
  message.success(`「${d.name}」数据已更新`)
}
function goDetail(d: Device) {
  router.push(`/device-detail/${d.id}`)
}
function onPaginationChange(page: number, size: number) {
  currentPage.value = page
  pageSize.value = size
}
</script>

<template>
  <div style="padding: 16px 24px 24px;">
    <!-- A. 面包屑导航 -->
    <div style="font-size: 14px; color: #8c8c8c; margin-bottom: 16px;">
      <span>设备监控</span>
      <span style="margin: 0 8px;">/</span>
      <span style="color: #262626;">设备管理</span>
    </div>

    <!-- B. 状态统计卡片：总数 / 在线 / 离线 / 告警 -->
    <Row :gutter="16" style="margin-bottom: 12px;">
      <Col :span="6" v-for="s in stats" :key="s.label">
        <Card :body-style="{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }" size="small">
          <div :style="{ width: 48, height: 48, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }">
            <component :is="s.icon" :style="{ fontSize: 22, color: s.color }" />
          </div>
          <div style="min-width: 0;">
            <div style="font-size: 13px; color: #8c8c8c;">{{ s.label }}</div>
            <div style="font-size: 26px; font-weight: 700; color: #262626; line-height: 1.2;">{{ s.value }}</div>
          </div>
        </Card>
      </Col>
    </Row>

    <!-- C. 筛选工具栏：分组按钮 + 统一三件套搜索 -->
    <div style="background: #fff; padding: 12px 20px; border-radius: 8px; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
      <Space wrap :size="12">
        <Button :type="showGroupPanel ? 'primary' : 'default'" @click="showGroupPanel = !showGroupPanel">
          <UnorderedListOutlined /> 分组
        </Button>
        <Select v-model:value="searchField" style="width: 130px;" :options="searchFieldOptions" />
        <Select v-model:value="searchMode" style="width: 110px;" :options="searchModeOptions" />
        <Input v-model:value="searchKeyword" placeholder="请输入关键字" style="width: 220px;" allowClear @pressEnter="handleSearch" />
        <Button type="primary" @click="handleSearch"><SearchOutlined /> 搜索</Button>
        <Button @click="handleRefresh"><ReloadOutlined /> 刷新</Button>
      </Space>
    </div>

    <!-- 主体：D 分组树 + E 卡片网格 + F 分页 -->
    <div style="display: flex; background: #fff; border-radius: 8px; min-height: 420px;">
      <!-- D. 左侧分组树 -->
      <div v-if="showGroupPanel" style="flex-shrink: 0; align-self: stretch;">
        <GroupTreePanel
          :treeData="deviceGroupTreeData"
          searchPlaceholder="搜索分组"
          :showAddBtn="false"
          :width="260"
          :fieldNames="{ key: 'id', title: 'name' }"
          :showLine="{ showLeafIcon: false }"
          :defaultSelectedKey="'all'"
          :defaultExpandedKeys="['all']"
          title="设备分组"
          @select="handleTreeSelect"
        />
      </div>

      <!-- E + F. 右侧卡片网格 + 分页 -->
      <div style="flex: 1; min-width: 0; padding: 16px; display: flex; flex-direction: column;">
        <div v-if="pagedDevices.length > 0" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px;">
          <div v-for="d in pagedDevices" :key="d.id" class="device-card" style="border: 1px solid #f0f0f0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column;">
            <!-- 1. 卡片头部：设备名称 + 右上角 WiFi 信号图标 -->
            <div style="padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #f5f5f5; gap: 8px;">
              <span style="font-size: 14px; font-weight: 600; color: #262626; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0;">{{ d.name }}</span>
              <Tooltip :title="signalText(d)">
                <WifiOutlined :style="{ fontSize: 18, color: wifiColor(d), cursor: 'default' }" />
              </Tooltip>
            </div>

            <!-- 2/3/4. 主体：左(图片+状态标签) + 右(遥测两列键值对) -->
            <div style="display: flex; padding: 14px; gap: 14px; flex: 1;">
              <!-- 左：实物图 + 状态标签 -->
              <div style="width: 96px; flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 10px;">
                <div :style="{ width: 72, height: 72, borderRadius: 10, background: typeIcon(d).bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px' }">
                  {{ typeIcon(d).icon }}
                </div>
                <span :style="{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 10px', borderRadius: 4, fontSize: 12, color: statusInfo(d.status).color, background: statusInfo(d.status).bg, border: '1px solid ' + statusInfo(d.status).border }">
                  <span :style="{ width: 6, height: 6, borderRadius: '50%', background: statusInfo(d.status).dot }"></span>
                  {{ statusInfo(d.status).text }}
                </span>
              </div>
              <!-- 右：遥测数据（两列：label / value） -->
              <div style="flex: 1; min-width: 0; display: grid; grid-template-columns: 56px 1fr; row-gap: 8px; column-gap: 8px; align-content: center;">
                <template v-for="f in getTelemetryFields(d)" :key="f.key">
                  <span style="font-size: 12px; color: #8c8c8c;">{{ f.label }}</span>
                  <span :style="{ fontSize: '13px', fontWeight: 500, color: isAlarmValue(d, f) ? '#ff4d4f' : '#262626', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }">{{ fieldText(d, f) }}</span>
                </template>
              </div>
            </div>

            <!-- 5. 底部操作行：更新时间 + 更新/详情按钮 -->
            <div style="padding: 10px 14px; border-top: 1px solid #f5f5f5; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
              <span style="font-size: 12px; color: #8c8c8c; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0;">更新时间：{{ d.updateTime || d.lastOnline || '-' }}</span>
              <Space :size="4" style="flex-shrink: 0;">
                <Button size="small" @click="refreshDevice(d)"><ReloadOutlined /> 更新</Button>
                <Button size="small" type="primary" ghost @click="goDetail(d)">详情</Button>
              </Space>
            </div>
          </div>
        </div>

        <Empty v-else style="margin: 60px 0;" description="暂无匹配设备" />

        <!-- F. 分页栏 -->
        <div v-if="filteredDevices.length > 0" style="padding: 16px 0 0; margin-top: 16px; border-top: 1px solid #f0f0f0; display: flex; justify-content: flex-end;">
          <Pagination
            :current="currentPage"
            :page-size="pageSize"
            :total="filteredDevices.length"
            :page-size-options="['12', '24', '48']"
            show-size-changer
            show-quick-jumper
            :show-total="(total: number) => `共 ${total} 台设备`"
            @change="onPaginationChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.device-card { transition: box-shadow 0.2s, border-color 0.2s; }
.device-card:hover { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); border-color: #d9d9d9; }
:deep(.ant-tree .ant-tree-node-content-wrapper) { flex: 1; min-width: 0; }
</style>
