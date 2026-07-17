<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { PlusOutlined, UploadOutlined, DownloadOutlined, EditOutlined, CopyOutlined, SettingOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined, UnorderedListOutlined, AppstoreOutlined, RightOutlined } from '@ant-design/icons-vue'
import { Table, Button, Select, Input, Space, Row, Col, Card } from 'ant-design-vue'

const store = useAppStore()
const project = computed(() => store.currentProject!)

const search = ref('')
const viewMode = ref<'list'|'grid'>('list')
const filteredDevices = computed(() => [
  { id: "d1", name: "温度传感器-01", status: "online", type: "传感器", product: "TMP-3000", lastOnline: "2025-06-22 16:30:00" },
  { id: "d2", name: "振动检测仪-03", status: "online", type: "检测仪", product: "VIB-200X", lastOnline: "2025-06-22 16:28:00" },
  { id: "d3", name: "压力表-07", status: "offline", type: "传感器", product: "PRS-100", lastOnline: "2025-06-21 08:14:00" },
  { id: "d4", name: "电能表-12", status: "alert", type: "计量仪", product: "ELM-500", lastOnline: "2025-06-22 15:00:00" },
  { id: "d5", name: "流量计-02", status: "online", type: "传感器", product: "FLW-80A", lastOnline: "2025-06-22 16:31:00" },
  { id: "d6", name: "CO2检测仪-05", status: "online", type: "检测仪", product: "CO2-X1", lastOnline: "2025-06-22 16:25:00" },
  { id: "d7", name: "烟雾报警器-11", status: "offline", type: "报警器", product: "SMK-V2", lastOnline: "2025-06-20 22:10:00" },
  { id: "d8", name: "门禁控制器-04", status: "online", type: "控制器", product: "ACC-100", lastOnline: "2025-06-22 16:29:00" },
  { id: "d9", name: "摄像头-09", status: "online", type: "视频", product: "CAM-4K", lastOnline: "2025-06-22 16:32:00" },
  { id: "d10", name: "水位传感器-06", status: "alert", type: "传感器", product: "WLV-50", lastOnline: "2025-06-22 14:55:00" },
  { id: "d11", name: "湿度计-08", status: "online", type: "传感器", product: "HUM-30", lastOnline: "2025-06-22 16:27:00" },
  { id: "d12", name: "智能网关-01", status: "online", type: "网关", product: "GW-Pro", lastOnline: "2025-06-22 16:33:00" },
].filter(d => d.name.includes(search.value)))

const columns = [
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '设备状态', dataIndex: 'status', key: 'status', width: 110 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '所属产品', dataIndex: 'product', key: 'product', width: 140 },
  { title: '最后上线时间', dataIndex: 'lastOnline', key: 'lastOnline', width: 180 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' as const },
]

const stats = computed(() => [
  { label: '设备总数', value: 12, color: '#1677ff', bg: '#e6f4ff' },
  { label: '在线设备', value: 8, color: '#52c41a', bg: '#f6ffed' },
  { label: '离线设备', value: 2, color: '#8c8c8c', bg: '#fafafa' },
  { label: '告警设备', value: 2, color: '#ff4d4f', bg: '#fff2f0' },
])

const statusColorMap: Record<string, { dotColor: string; textColor: string; bgColor: string; borderColor: string }> = {
  online:  { dotColor: '#52c41a', textColor: '#52c41a', bgColor: '#f6ffed', borderColor: '#b7eb8f' },
  offline: { dotColor: '#d9d9d9', textColor: '#8c8c8c', bgColor: '#fafafa', borderColor: '#d9d9d9' },
  alert:   { dotColor: '#ff4d4f', textColor: '#ff4d4f', bgColor: '#fff2f0', borderColor: '#ffccc7' },
}
function statusStyle(s: string) {
  const c = statusColorMap[s] || statusColorMap.offline
  return {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    padding: '2px 10px', borderRadius: '4px',
    color: c.textColor, background: c.bgColor, border: `1px solid ${c.borderColor}`,
    fontSize: '13px',
  }
}
function statusDotStyle(s: string) {
  const c = statusColorMap[s] || statusColorMap.offline
  return { display: 'inline-block', width: '6px', height: '6px', borderRadius: '50%', background: c.dotColor, flexShrink: '0' }
}
function statusText(s: string) { return s === 'online' ? '在线' : s === 'alert' ? '告警' : '离线' }
</script>

<template>
  <div style="padding: 16px 24px 24px;">
    <!-- 顶部模块 -->
    <div style="background: #fff; margin: -16px -24px 16px; padding: 16px 24px 20px; border-bottom: 1px solid #f0f0f0;">
    <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
      <span>物联网</span>
      <RightOutlined style="font-size: 12px;" />
      <a class="breadcrumb-link" @click="$router.push('/projects')">我的项目</a>
      <RightOutlined style="font-size: 12px;" />
      <span>{{ project?.name }}</span>
      <RightOutlined style="font-size: 12px;" />
      <span style="color: #262626;">设备列表</span>
    </div>

    <!-- Stats -->
    <Row :gutter="16" style="margin-bottom: 16px;">
      <Col :span="6" v-for="s in stats" :key="s.label">
        <Card :body-style="{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }" size="small">
          <div :style="{ width: 48, height: 48, borderRadius: 8, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }">
            <span :style="{ fontSize: 22, fontWeight: 700, color: s.color }">{{ s.value }}</span>
          </div>
          <span style="font-size: 15px; color: #8c8c8c;">{{ s.label }}</span>
        </Card>
      </Col>
    </Row>
    </div>

    <!-- Search Bar — JetLinks 对齐：默认 middle 尺寸 -->
    <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none;">
      <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
        <Space wrap :size="12">
          <Select :value="'name'" style="width: 120px;" :options="[{value:'name',label:'设备名称'},{value:'type',label:'设备类型'}]" />
          <Select :value="'include'" style="width: 100px;" :options="[{value:'include',label:'包含'},{value:'exclude',label:'不包含'}]" />
          <Input v-model:value="search" placeholder="请输入关键字" style="width: 200px;" allowClear />
          <Button type="primary"><SearchOutlined /> 搜索</Button>
          <Button @click="search = ''"><ReloadOutlined /> 重置</Button>
        </Space>
        <Space wrap :size="8">
          <Button type="primary"><PlusOutlined /> 新增</Button>
          <Button><UploadOutlined /> 导入</Button>
          <Button><DownloadOutlined /> 导出</Button>
        </Space>
      </Space>
    </Card>

    <!-- Table -->
    <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
      <div style="padding: 8px 24px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 13px; color: #8c8c8c;">共 {{ filteredDevices.length }} 台设备</span>
        <div style="flex: 1;" />
        <Space.Compact>
          <Button size="small" :type="viewMode==='list'?'primary':'default'" @click="viewMode='list'"><UnorderedListOutlined /></Button>
          <Button size="small" :type="viewMode==='grid'?'primary':'default'" @click="viewMode='grid'"><AppstoreOutlined /></Button>
        </Space.Compact>
      </div>
      <Table
        :columns="columns"
        :data-source="filteredDevices"
        :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total:number, range:[number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <span :style="statusStyle(record.status)">
              <span :style="statusDotStyle(record.status)"></span>
              {{ statusText(record.status) }}
            </span>
          </template>
          <template v-else-if="column.key === 'name'">
            <a style="color: #1677ff; cursor: pointer;">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space :size="16">
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '编辑' }">
                <template #icon><EditOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '复制' }">
                <template #icon><CopyOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '下载' }">
                <template #icon><DownloadOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '设置' }">
                <template #icon><SettingOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" danger style="padding:0"
                :tooltip="{ title: '删除' }" :popConfirm="{ title: '确认删除？' }">
                <template #icon><DeleteOutlined /></template>
              </j-permission-button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>
  </div>
</template>

<style scoped>
.breadcrumb-link { color: #8c8c8c; cursor: pointer; }
.breadcrumb-link:hover { color: #1677ff; }
</style>
