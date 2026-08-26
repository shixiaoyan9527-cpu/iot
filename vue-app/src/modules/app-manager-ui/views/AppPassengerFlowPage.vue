<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { Button, Select, SelectOption, Input, Space, Pagination, Empty, Drawer, message } from 'ant-design-vue'
import { SearchOutlined, DownloadOutlined, CheckOutlined, HistoryOutlined, LineChartOutlined } from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import type { Device } from '@/types'

// ============ 类型定义 ============
interface FlowGroup { id: string; name: string; total: number; in: number; out: number }
interface FlowDevice {
  id: string; name: string; key: string; groupId: string
  status: string; type: string; location: string
  total: number; in: number; out: number
}
interface AttrDef { key: string; label: string; value: string | number; unit: string; time: string }
type AggKey = 'none' | '5m' | '10m' | '15m' | '30m' | '1h' | '1d' | '1M'

const store = useAppStore()

// ============ 与「应用配置-客流统计编辑-设备绑定」的数据关联 ============
// 客流统计应用 = app2；设备来源 = app2.boundDevices（与 AppDetailPage 设备绑定 Tab 共享同一数据源）
const appModule = computed(() => store.appModules.find(a => a.id === 'app2'))
const scopedDeviceIds = computed<string[]>(() => appModule.value?.boundDevices || [])
const scopedDevices = computed<Device[]>(() => store.devices.filter(d => scopedDeviceIds.value.includes(d.id)))

// 设备所属分组（来自 store.groupDeviceBindings，与设备绑定 Tab 一致）
function deviceGroupId(deviceId: string): string {
  return store.groupDeviceBindings.find(b => b.deviceId === deviceId)?.groupId || ''
}

// 基于设备 id 生成稳定的客流统计数字（hash，避免每次渲染抖动）
function flowStatsOf(id: string): { total: number; in: number; out: number } {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  const total = 10 + Math.abs(h % 60)
  const inN = Math.max(1, Math.round(total * (0.55 + (Math.abs(h) % 20) / 100)))
  const outN = Math.max(0, total - inN)
  return { total, in: inN, out: outN }
}

// A. 客流分组统计卡片 = store.deviceGroups（与设备绑定 Tab 分组树一致）
const flowGroups = computed<FlowGroup[]>(() => store.deviceGroups.map(g => {
  const cnt = scopedDevices.value.filter(d => deviceGroupId(d.id) === g.id).length
  return { id: g.id, name: g.name, total: cnt * 10, in: cnt * 6, out: cnt * 4 }
}))

// 客流统计场景下设备展示名映射（IoT 设备 → 客流监测语义名）
const FLOW_DEVICE_NAMES: Record<string, string> = {
  d2: '大门人数监测',
  d6: 'A门人数监测',
}
// 客流设备列表（从 store 派生 + 客流统计 mock + 客流场景展示名）
const flowDevices = computed<FlowDevice[]>(() => scopedDevices.value.map(d => {
  const s = flowStatsOf(d.id)
  return {
    id: d.id, name: FLOW_DEVICE_NAMES[d.id] || d.name, key: d.id, groupId: deviceGroupId(d.id),
    status: d.status, type: d.type, location: d.location || '',
    total: s.total, in: s.in, out: s.out,
  }
}))

// ============ 设备状态映射（在线/离线/告警） ============
// 状态只显示「在线/离线」两态：online + alert 均算在线（通信在线）
const STATUS_MAP = {
  online: { text: '在线', color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  offline: { text: '离线', color: '#9ca3af', bg: '#f3f4f6', border: '#e5e7eb' },
}
function statusInfo(s: string) {
  return s === 'offline' ? STATUS_MAP.offline : STATUS_MAP.online
}
function statusTagStyle(s: string) {
  const i = statusInfo(s)
  return { color: i.color, background: i.bg, borderColor: i.border }
}

// ============ B. 走势图（echarts 折线图：总/进/出人数） ============
const todayStr = dayjs().format('YYYY-MM-DD')
const selectedGroup = ref<string>('')                  // 走势图分组筛选（空=全部分组）
const chartDateStart = ref(todayStr)
const chartDateEnd = ref(todayStr)
const chartAgg = ref<AggKey>('1h')                     // 默认 1 小时聚合
const aggOptions = [
  { label: '不聚合', value: 'none' },
  { label: '5分钟', value: '5m' },
  { label: '10分钟', value: '10m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1h' },
  { label: '1天', value: '1d' },
  { label: '1月', value: '1M' },
]
// 各聚合方式对应的步长（分钟）；1月单独按月步进
const AGG_STEP: Record<string, number> = { none: 5, '5m': 5, '10m': 10, '15m': 15, '30m': 30, '1h': 60, '1d': 1440 }
function rand(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min }
const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

// 根据日期段 + 聚合方式生成模拟走势数据
function buildChartData() {
  const start = chartDateStart.value
  const end = chartDateEnd.value
  const agg = chartAgg.value
  // 边界处理：缺值返回空
  if (!start || !end) return { xData: [] as string[], total: [] as number[], inData: [] as number[], out: [] as number[] }
  const s = dayjs(start), e = dayjs(end)
  const xData: string[] = [], total: number[] = [], inData: number[] = [], out: number[] = []

  if (agg === '1M') {
    // 按月：从开始月初遍历到结束月末
    let c = s.startOf('month')
    while (!c.isAfter(e.endOf('month'))) {
      xData.push(c.format('YYYY/M月'))
      total.push(rand(2000, 5000))
      inData.push(rand(1200, 3100))
      out.push(rand(800, 1900))
      c = c.add(1, 'month')
    }
  } else {
    const step = AGG_STEP[agg] || 60                   // 步长（分钟），默认 1 小时
    const fmt = agg === '1d' ? 'M/D日' : agg === '1h' ? 'M/D HH:00' : 'M/D HH:mm'
    // 不同聚合量级的数据范围
    const tMin = agg === '1d' ? 100 : agg === '1h' ? 10 : 5
    const tMax = agg === '1d' ? 300 : agg === '1h' ? 70 : 40
    let c = s
    let count = 0
    while (!c.isAfter(e.endOf('day')) && count < 300) {  // 上限 300 点防过载
      xData.push(c.format(fmt))
      const t = rand(tMin, tMax)
      const inN = Math.max(1, Math.round(t * (0.55 + Math.random() * 0.2)))
      total.push(t)
      inData.push(inN)
      out.push(Math.max(0, t - inN))
      c = c.add(step, 'minute')
      count++
    }
  }
  return { xData, total, inData, out }
}

function refreshChart() {
  if (!chartInstance) return
  const { xData, total, inData, out } = buildChartData()
  chartInstance.setOption({
    xAxis: { data: xData },
    series: [{ data: total }, { data: inData }, { data: out }],
  })
}

function initChart() {
  if (chartInstance || !chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption({
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(255,255,255,.95)', borderColor: '#e5e7eb', textStyle: { color: '#1a1d23', fontSize: 12 } },
    legend: { data: ['总人数', '进人数', '出人数'], top: 4, right: 8, itemWidth: 12, itemHeight: 12, textStyle: { color: '#6b7280', fontSize: 12 } },
    grid: { top: 44, bottom: 28, left: 44, right: 16 },
    xAxis: { type: 'category', data: [], axisLine: { lineStyle: { color: '#e5e7eb' } }, axisTick: { show: false }, axisLabel: { color: '#9ca3af', fontSize: 11 } },
    yAxis: { type: 'value', axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6', type: 'dashed' } }, axisLabel: { color: '#9ca3af', fontSize: 11 } },
    series: [
      { name: '总人数', type: 'line', smooth: true, symbol: 'none', data: [], lineStyle: { color: '#3b82f6', width: 2.5 }, itemStyle: { color: '#3b82f6' }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(59,130,246,.18)' }, { offset: 1, color: 'rgba(59,130,246,0)' }] } } },
      { name: '进人数', type: 'line', smooth: true, symbol: 'none', data: [], lineStyle: { color: '#10b981', width: 2 }, itemStyle: { color: '#10b981' } },
      { name: '出人数', type: 'line', smooth: true, symbol: 'none', data: [], lineStyle: { color: '#f59e0b', width: 2 }, itemStyle: { color: '#f59e0b' } },
    ],
  })
  refreshChart()
}

function queryChart() {
  if (chartDateStart.value && chartDateEnd.value && chartDateStart.value > chartDateEnd.value) {
    message.warning('开始日期不能晚于结束日期')
    return
  }
  refreshChart()
  message.success('走势数据已刷新')
}

function exportChart() {
  if (!chartInstance) return
  try {
    const url = chartInstance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
    const link = document.createElement('a')
    link.href = url
    link.download = `客流走势_${chartDateStart.value}_${chartDateEnd.value}_${chartAgg.value}.png`
    link.click()
  } catch (e) {
    message.error('导出失败')
  }
}

// ============ C. 设备卡片网格 ============
const deviceGroupFilter = ref<string>('')  // 设备区分组筛选（空=全部分组）
const deviceSearch = ref('')

const filteredDevices = computed(() => {
  let list = flowDevices.value
  if (deviceGroupFilter.value) list = list.filter(d => d.groupId === deviceGroupFilter.value)
  const q = deviceSearch.value.trim().toLowerCase()
  if (q) list = list.filter(d => d.name.toLowerCase().includes(q) || d.id.toLowerCase().includes(q))
  return list
})

const currentPage = ref(1)
const pageSize = ref(4)
watch([deviceGroupFilter, deviceSearch], () => { currentPage.value = 1 })
const pagedDevices = computed(() => {
  const s = (currentPage.value - 1) * pageSize.value
  return filteredDevices.value.slice(s, s + pageSize.value)
})
function handleDeviceSearch() { currentPage.value = 1 }
function onPaginationChange(p: number, sz: number) { currentPage.value = p; pageSize.value = sz }

// ============ D. 设备详情抽屉（概览 / 热度图 / 运动轨迹） ============
const detailOpen = ref(false)
const detailDevice = ref<FlowDevice | null>(null)
const detailTab = ref<'overview' | 'heatmap' | 'trajectory'>('overview')

// 设备详情抽屉选中的上报属性 → 本地 Map 回写 → 设备卡片下方展示
const selectedAttrsMap = ref<Record<string, string[]>>({})
function getSelectedAttrs(deviceId: string): string[] {
  return selectedAttrsMap.value[deviceId] || []
}
function toggleAttr(deviceId: string | undefined, key: string) {
  if (!deviceId) return
  const arr = selectedAttrsMap.value[deviceId] ? [...selectedAttrsMap.value[deviceId]] : []
  const i = arr.indexOf(key)
  if (i === -1) arr.push(key)
  else arr.splice(i, 1)
  selectedAttrsMap.value = { ...selectedAttrsMap.value, [deviceId]: arr }
}
function isAttrSelected(key: string): boolean {
  const did = detailDevice.value?.id
  return did ? getSelectedAttrs(did).includes(key) : false
}
// 属性历史记录 / 历史走势（占位，后续可接入历史数据）
function showAttrHistory(key: string) {
  const a = reportedAttrDefs.value.find(x => x.key === key)
  message.info(`「${a?.label || key}」历史记录（功能开发中）`)
}
function showAttrTrend(key: string) {
  const a = reportedAttrDefs.value.find(x => x.key === key)
  message.info(`「${a?.label || key}」历史走势（功能开发中）`)
}

// 上报属性（概览展示，点击可选中 → 同步到该设备的 selectedAttrs → 卡片下方展示）
const reportedAttrDefs = ref<AttrDef[]>([
  { key: 'total', label: '区域当前总人数', value: 12, unit: '', time: '2026-08-17 14:30:00' },
  { key: 'count', label: '检测区域个数', value: 6, unit: '', time: '2026-08-17 14:30:00' },
  { key: 'area1', label: '区域1人数', value: 3, unit: '', time: '2026-08-17 14:30:00' },
  { key: 'area2', label: '区域2人数', value: 2, unit: '', time: '2026-08-17 14:30:00' },
  { key: 'area3', label: '区域3人数', value: 1, unit: '', time: '2026-08-17 14:30:00' },
  { key: 'area4', label: '区域4人数', value: 4, unit: '', time: '2026-08-17 14:30:00' },
  { key: 'temperature', label: '温度', value: 24.6, unit: '℃', time: '2026-08-17 14:29:50' },
  { key: 'humidity', label: '湿度', value: 55.2, unit: '%', time: '2026-08-17 14:29:45' },
  { key: 'battery', label: '电池电量', value: 87, unit: '%', time: '2026-08-17 14:29:40' },
])
// 下发属性（概览展示，只读）
const issuedAttrDefs = ref<AttrDef[]>([
  { key: 'reboot', label: '重启设备', value: '-', unit: '', time: '-' },
  { key: 'interval', label: '上报周期', value: 300, unit: 's', time: '2026-08-17 10:00:00' },
  { key: 'mode', label: '变化模式', value: '正常', unit: '', time: '2026-08-17 10:00:00' },
])

function attrLabel(key: string) {
  const a = [...reportedAttrDefs.value, ...issuedAttrDefs.value].find(x => x.key === key)
  return a?.label || key
}
function attrValueText(key: string) {
  const a = [...reportedAttrDefs.value, ...issuedAttrDefs.value].find(x => x.key === key)
  if (!a) return '-'
  return a.unit ? `${a.value} ${a.unit}` : String(a.value)
}

function openDeviceDetail(d: FlowDevice) {
  detailDevice.value = d
  detailTab.value = 'overview'
  detailOpen.value = true
}
function onDetailClose() {
  detailOpen.value = false
  disposeDetailCharts()
  detailDevice.value = null
}

// ---- 热度图（echarts effectScatter） ----
const heatmapStart = ref(dayjs().subtract(1, 'day').format('YYYY-MM-DDTHH:mm'))
const heatmapEnd = ref(dayjs().format('YYYY-MM-DDTHH:mm'))
const heatmapRef = ref<HTMLDivElement>()
let heatmapInstance: echarts.ECharts | null = null
const heatmapRows = ref<{ timestamp: string; value: string; region: string; remark: string }[]>([])

function initHeatmap() {
  if (heatmapInstance || !heatmapRef.value) return
  heatmapInstance = echarts.init(heatmapRef.value)
  updateHeatmap()
}
function updateHeatmap() {
  if (!heatmapInstance) return
  const regions = [
    { name: '入口区', x: 100, y: 150, size: 80 },
    { name: '营业区', x: 300, y: 100, size: 120 },
    { name: '休息区', x: 550, y: 200, size: 100 },
    { name: '出口区', x: 700, y: 150, size: 90 },
    { name: '走廊A', x: 400, y: 280, size: 60 },
    { name: '走廊B', x: 600, y: 280, size: 60 },
  ]
  const data: (number | string)[][] = []
  regions.forEach(r => {
    const v = Math.random() * 8 + 1
    data.push([r.x, r.y, v, r.name])
    for (let i = 0; i < 3; i++) {
      data.push([
        Math.round(r.x + (Math.random() - 0.5) * r.size),
        Math.round(r.y + (Math.random() - 0.5) * r.size),
        v * (0.7 + Math.random() * 0.3),
        '',
      ])
    }
  })
  heatmapInstance.setOption({
    backgroundColor: 'transparent',
    tooltip: { position: 'top', formatter: (p: any) => `区域: ${p.data[3] || '未知'}<br/>热度值: ${Number(p.data[2]).toFixed(1)}` },
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
    xAxis: { show: false, min: 0, max: 800 },
    yAxis: { show: false, min: 0, max: 400 },
    visualMap: { show: false, min: 0, max: 10, inRange: { color: ['#22c55e', '#eab308', '#ef4444'] } },
    series: [{
      name: '热度图', type: 'effectScatter', symbolSize: 15, data, label: { show: false },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(255,255,255,0.8)' } },
      itemStyle: { opacity: 0.8 },
    }],
  })
}
function loadHeatmapData() {
  const regs = ['区域A', '区域B', '区域C', '区域D', '区域E', '区域F']
  const remarks = ['正常', '高峰期', '低峰期', '异常', '维护中']
  const rows: { timestamp: string; value: string; region: string; remark: string }[] = []
  const now = Date.now()
  for (let i = 0; i < 50; i++) {
    rows.push({
      timestamp: dayjs(now - i * 5 * 60 * 1000).format('YYYY-MM-DD HH:mm'),
      value: (Math.random() * 10 + 1).toFixed(1),
      region: regs[Math.floor(Math.random() * regs.length)],
      remark: remarks[Math.floor(Math.random() * remarks.length)],
    })
  }
  heatmapRows.value = rows
  updateHeatmap()
  message.success('热度数据已加载')
}
function exportHeatmapData() {
  if (!heatmapRows.value.length) { message.warning('请先查询数据'); return }
  try {
    const csv = '时间,热力值,区域,备注\n' + heatmapRows.value.map(r => `${r.timestamp},${r.value},${r.region},${r.remark}`).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `热力图数据_${detailDevice.value?.key || ''}_${Date.now()}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  } catch (e) {
    message.error('导出失败')
  }
}
function exportHeatmapImage() {
  if (!heatmapInstance) return
  try {
    const url = heatmapInstance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
    const link = document.createElement('a')
    link.href = url
    link.download = `热力图_${detailDevice.value?.key || ''}_${Date.now()}.png`
    link.click()
  } catch (e) {
    message.error('导出失败')
  }
}

// ---- 运动轨迹（echarts line） ----
const trajectoryRef = ref<HTMLDivElement>()
let trajectoryInstance: echarts.ECharts | null = null
const trajectoryRows = ref<{ timestamp: string; x: number; y: number; speed: string }[]>([])

function initTrajectory() {
  if (trajectoryInstance || !trajectoryRef.value) return
  trajectoryInstance = echarts.init(trajectoryRef.value)
  updateTrajectory()
}
function updateTrajectory() {
  if (!trajectoryInstance) return
  const data = trajectoryRows.value.map(p => [p.x, p.y, p.speed])
  trajectoryInstance.setOption({
    backgroundColor: 'transparent',
    tooltip: { trigger: 'none' },
    grid: { left: 0, right: 0, top: 0, bottom: 0 },
    xAxis: { show: false, min: 0, max: 1000 },
    yAxis: { show: false, min: 0, max: 1000 },
    series: [{
      name: '运动轨迹', type: 'line', smooth: true, showSymbol: false, data,
      lineStyle: { color: '#00ff00', width: 3, shadowColor: 'rgba(0,255,0,0.8)', shadowBlur: 15, opacity: 0.9 },
      areaStyle: { color: 'rgba(0,255,0,0.15)', opacity: 0.8 },
      animationDuration: 3000, animationEasing: 'cubicOut',
    }],
  })
}
function loadTrajectoryData() {
  const rows: { timestamp: string; x: number; y: number; speed: string }[] = []
  const now = Date.now()
  let x = 500, y = 500
  for (let i = 0; i < 80; i++) {
    x += Math.random() * 40 - 20
    y += Math.random() * 40 - 20
    x = Math.max(0, Math.min(1000, x))
    y = Math.max(0, Math.min(1000, y))
    rows.push({
      timestamp: dayjs(now - i * 5 * 1000).format('YYYY-MM-DD HH:mm:ss'),
      x: Math.round(x), y: Math.round(y), speed: (Math.random() * 2 + 0.5).toFixed(1),
    })
  }
  trajectoryRows.value = rows.reverse()
  updateTrajectory()
  message.success('轨迹数据已加载')
}
function exportTrajectoryData() {
  if (!trajectoryRows.value.length) { message.warning('请先查询数据'); return }
  try {
    const csv = '时间,X坐标,Y坐标,速度\n' + trajectoryRows.value.map(r => `${r.timestamp},${r.x},${r.y},${r.speed}`).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `运动轨迹数据_${detailDevice.value?.key || ''}_${Date.now()}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  } catch (e) {
    message.error('导出失败')
  }
}
function exportTrajectoryImage() {
  if (!trajectoryInstance) return
  try {
    const url = trajectoryInstance.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#fff' })
    const link = document.createElement('a')
    link.href = url
    link.download = `运动轨迹_${detailDevice.value?.key || ''}_${Date.now()}.png`
    link.click()
  } catch (e) {
    message.error('导出失败')
  }
}

function disposeDetailCharts() {
  heatmapInstance?.dispose(); heatmapInstance = null
  trajectoryInstance?.dispose(); trajectoryInstance = null
}

// 抽屉 Tab 切换 → 初始化对应图表（延迟以确保 DOM 渲染 + 抽屉动画完成）
watch(detailTab, (v) => {
  if (!detailOpen.value) return
  if (v === 'heatmap') {
    nextTick(() => setTimeout(() => {
      initHeatmap()
      if (!heatmapRows.value.length) loadHeatmapData()
    }, 60))
  } else if (v === 'trajectory') {
    nextTick(() => setTimeout(() => {
      initTrajectory()
      if (!trajectoryRows.value.length) loadTrajectoryData()
    }, 60))
  }
})

// 窗口尺寸变化时重绘所有图表
function handleResize() {
  chartInstance?.resize()
  heatmapInstance?.resize()
  trajectoryInstance?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  chartInstance?.dispose(); chartInstance = null
  disposeDetailCharts()
})
</script>

<template>
  <div style="padding: 16px 24px 24px;">
    <!-- 面包屑 -->
    <div style="font-size: 14px; color: #8c8c8c; margin-bottom: 16px;">
      <span>项目应用</span>
      <span style="margin: 0 8px;">/</span>
      <span style="color: #262626;">客流统计</span>
    </div>

    <!-- A. 分组统计卡片行（默认4个一行，超出可横向滑动） -->
    <div class="pf-group-row">
      <div class="pf-group-card" v-for="g in flowGroups" :key="g.id">
        <div class="pf-group-title">
          <span class="pf-bar"></span>
          {{ g.name }}
        </div>
        <div class="pf-group-stats">
          <div class="pf-stat"><div class="pf-stat-label">总人数</div><div class="pf-stat-value">{{ g.total }}</div></div>
          <div class="pf-stat"><div class="pf-stat-label">进人数</div><div class="pf-stat-value in">{{ g.in }}</div></div>
          <div class="pf-stat"><div class="pf-stat-label">出人数</div><div class="pf-stat-value out">{{ g.out }}</div></div>
        </div>
      </div>
    </div>

    <!-- B. 走势图 -->
    <div class="pf-card">
      <div class="pf-toolbar">
        <Select v-model:value="selectedGroup" style="width: 160px;">
          <SelectOption value="">全部分组</SelectOption>
          <SelectOption v-for="g in flowGroups" :key="g.id" :value="g.id">{{ g.name }}</SelectOption>
        </Select>
        <Space :size="8" style="margin-left: auto;">
          <input type="date" v-model="chartDateStart" :max="todayStr" class="pf-date-input" title="开始日期" />
          <span style="font-size: 13px; color: #6b7280;">至</span>
          <input type="date" v-model="chartDateEnd" :max="todayStr" class="pf-date-input" title="结束日期" />
          <Select v-model:value="chartAgg" style="width: 110px;" :options="aggOptions" />
          <Button type="primary" @click="queryChart">查询</Button>
          <Button @click="exportChart"><DownloadOutlined />导出</Button>
        </Space>
      </div>
      <div ref="chartRef" style="height: 260px;"></div>
    </div>

    <!-- C. 设备卡片网格（数据来源：app2.boundDevices + store.devices） -->
    <div class="pf-card">
      <div class="pf-toolbar" style="margin-bottom: 20px;">
        <Select v-model:value="deviceGroupFilter" style="width: 160px;">
          <SelectOption value="">全部分组</SelectOption>
          <SelectOption v-for="g in flowGroups" :key="g.id" :value="g.id">{{ g.name }}</SelectOption>
        </Select>
        <Input v-model:value="deviceSearch" placeholder="搜索设备名称/ID..." style="flex: 1; min-width: 180px; max-width: 240px;" allowClear @pressEnter="handleDeviceSearch" />
        <Button type="primary" @click="handleDeviceSearch"><SearchOutlined />搜索</Button>
      </div>
      <div v-if="pagedDevices.length" class="pf-device-grid">
        <div v-for="d in pagedDevices" :key="d.id" class="pf-device-card" @click="openDeviceDetail(d)">
          <!-- 卡片头部：设备名称（左） + 设备状态标签（右上角） -->
          <div class="pf-dc-header">
            <span class="pf-dc-name">{{ d.name }}</span>
            <span class="pf-status-tag" :style="statusTagStyle(d.status)">
              <span class="pf-status-dot" :style="{ background: statusInfo(d.status).color }"></span>
              {{ statusInfo(d.status).text }}
            </span>
          </div>
          <div class="pf-dc-stats">
            <div class="pf-dc-stat"><div class="pf-dc-stat-label">总人数</div><div class="pf-dc-stat-value">{{ d.total }}</div></div>
            <div class="pf-dc-stat"><div class="pf-dc-stat-label">进人数</div><div class="pf-dc-stat-value in">{{ d.in }}</div></div>
            <div class="pf-dc-stat"><div class="pf-dc-stat-label">出人数</div><div class="pf-dc-stat-value out">{{ d.out }}</div></div>
          </div>
          <template v-if="getSelectedAttrs(d.id).length">
            <hr class="pf-dc-divider" />
            <div :class="getSelectedAttrs(d.id).length > 2 ? 'pf-dc-area-scroll' : ''">
              <div class="pf-dc-area" v-for="key in getSelectedAttrs(d.id)" :key="key">
                <span>{{ attrLabel(key) }}：</span>
                <span style="color: #2563eb;">{{ attrValueText(key) }}</span>
              </div>
            </div>
          </template>
        </div>
      </div>
      <Empty v-else style="margin: 40px 0;" description="暂无绑定设备，请到「应用配置-客流统计-设备绑定」添加" />
      <div v-if="filteredDevices.length" style="display: flex; justify-content: flex-end; margin-top: 4px;">
        <Pagination
          :current="currentPage"
          :page-size="pageSize"
          :total="filteredDevices.length"
          :page-size-options="['4', '8', '12']"
          show-size-changer
          show-quick-jumper
          :show-total="(total: number) => `共 ${total} 条`"
          @change="onPaginationChange"
        />
      </div>
    </div>

    <!-- D. 设备详情抽屉 -->
    <Drawer v-model:open="detailOpen" :width="1100" placement="right" @close="onDetailClose">
      <!-- 标题：设备名称 + 状态标签 + 设备Key -->
      <template #title>
        <span class="pf-drawer-name">{{ detailDevice?.name }}</span>
        <span v-if="detailDevice" class="pf-status-tag" :style="statusTagStyle(detailDevice.status)">
          <span class="pf-status-dot" :style="{ background: statusInfo(detailDevice.status).color }"></span>
          {{ statusInfo(detailDevice.status).text }}
        </span>
        <span class="pf-drawer-key">Key:{{ detailDevice?.key }}</span>
      </template>

      <!-- 功能切换 Tab -->
      <div class="pf-tab-container">
        <div class="pf-tab" :class="{ active: detailTab === 'overview' }" @click="detailTab = 'overview'">概览</div>
        <div class="pf-tab" :class="{ active: detailTab === 'heatmap' }" @click="detailTab = 'heatmap'">热度图</div>
        <div class="pf-tab" :class="{ active: detailTab === 'trajectory' }" @click="detailTab = 'trajectory'">运动轨迹</div>
      </div>

      <!-- 概览 -->
      <div v-if="detailTab === 'overview'">
        <div class="pf-section-title">上报数据</div>
        <div class="pf-attr-grid">
          <div
            v-for="a in reportedAttrDefs"
            :key="a.key"
            class="pf-attr-card"
            :class="{ selected: isAttrSelected(a.key) }"
            @click="toggleAttr(detailDevice?.id, a.key)"
          >
            <div class="pf-attr-top">
              <span class="pf-attr-name">{{ a.label }}</span>
              <div class="pf-attr-actions">
                <CheckOutlined v-if="isAttrSelected(a.key)" class="pf-attr-ico pf-attr-ico-check" />
                <HistoryOutlined class="pf-attr-ico" @click.stop="showAttrHistory(a.key)" />
                <LineChartOutlined class="pf-attr-ico" @click.stop="showAttrTrend(a.key)" />
              </div>
            </div>
            <div class="pf-attr-value">{{ a.value }} <span v-if="a.unit" class="pf-attr-unit">{{ a.unit }}</span></div>
            <div class="pf-attr-time">{{ a.time }}</div>
          </div>
        </div>

        <div class="pf-section-title">下发数据</div>
        <div class="pf-attr-grid">
          <div v-for="a in issuedAttrDefs" :key="a.key" class="pf-attr-card">
            <div class="pf-attr-top"><span class="pf-attr-name">{{ a.label }}</span></div>
            <div class="pf-attr-value">{{ a.value }} <span v-if="a.unit" class="pf-attr-unit">{{ a.unit }}</span></div>
            <div class="pf-attr-time">{{ a.time }}</div>
          </div>
        </div>
      </div>

      <!-- 热度图 -->
      <div v-if="detailTab === 'heatmap'">
        <div class="pf-toolbar" style="margin-bottom: 16px;">
          <input type="datetime-local" v-model="heatmapStart" class="pf-date-input" style="width: 180px;" />
          <span style="font-size: 13px; color: #6b7280;">至</span>
          <input type="datetime-local" v-model="heatmapEnd" class="pf-date-input" style="width: 180px;" />
          <Button type="primary" size="small" @click="loadHeatmapData">查询</Button>
          <Button size="small" @click="exportHeatmapData">导出数据</Button>
          <Button size="small" @click="exportHeatmapImage">导出图片</Button>
        </div>
        <div class="pf-monitor">
          <div class="pf-monitor-placeholder">监控画面（占位）</div>
          <div ref="heatmapRef" class="pf-monitor-overlay"></div>
          <div class="pf-legend">
            <div class="pf-legend-title">热度示意图</div>
            <div class="pf-legend-scale">
              <div class="pf-legend-item"><span class="pf-legend-color" style="background: #22c55e;"></span><span>低</span></div>
              <div class="pf-legend-item"><span class="pf-legend-color" style="background: #eab308;"></span><span>中</span></div>
              <div class="pf-legend-item"><span class="pf-legend-color" style="background: #ef4444;"></span><span>高</span></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 运动轨迹 -->
      <div v-if="detailTab === 'trajectory'">
        <div class="pf-monitor">
          <div class="pf-monitor-placeholder">监控画面（占位）</div>
          <div ref="trajectoryRef" class="pf-monitor-overlay"></div>
          <div class="pf-legend">
            <div class="pf-legend-title">运动轨迹</div>
            <div style="font-size: 11px; color: #6b7280;">实时人员移动轨迹</div>
          </div>
        </div>
      </div>
    </Drawer>
  </div>
</template>

<style scoped>
.pf-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px 24px;
  margin-bottom: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.pf-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.pf-date-input {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 7px 12px;
  font-size: 13px;
  color: #1a1d23;
  background: #fff;
  outline: none;
  font-family: inherit;
}
.pf-date-input:focus { border-color: #2563eb; }

/* 分组卡片横向滑动行 */
.pf-group-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  overflow-x: auto;
  flex-wrap: nowrap;
  padding-bottom: 6px;
}
.pf-group-row > .pf-group-card {
  flex: 0 0 calc(25% - 12px);   /* 默认每行 4 个 */
  min-width: 220px;
}
/* 滚动条默认隐藏，鼠标移入时显示 */
.pf-group-row { scrollbar-width: none; }
.pf-group-row::-webkit-scrollbar { height: 0; }
.pf-group-row:hover { scrollbar-width: thin; }
.pf-group-row:hover::-webkit-scrollbar { height: 6px; }
.pf-group-row:hover::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }
.pf-group-row:hover::-webkit-scrollbar-track { background: transparent; }

.pf-group-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.pf-group-title {
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.pf-bar { width: 3px; height: 14px; background: #2563eb; border-radius: 2px; display: inline-block; }
.pf-group-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.pf-stat { text-align: center; }
.pf-stat-label { font-size: 11px; color: #9ca3af; margin-bottom: 4px; }
.pf-stat-value { font-size: 22px; font-weight: 700; color: #1a1d23; }
.pf-stat-value.in { color: #16a34a; }
.pf-stat-value.out { color: #f59e0b; }

.pf-device-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.pf-device-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  background: #fafafa;
  transition: all 0.2s;
  cursor: pointer;
}
.pf-device-card:hover {
  border-color: #2563eb;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.1);
  transform: translateY(-1px);
}
/* 卡片头部：设备名称 + 状态标签 */
.pf-dc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}
.pf-dc-name {
  font-size: 13px;
  font-weight: 600;
  color: #1a1d23;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pf-dc-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; margin-bottom: 12px; }
.pf-dc-stat { text-align: center; }
.pf-dc-stat-label { font-size: 10px; color: #9ca3af; margin-bottom: 2px; }
.pf-dc-stat-value { font-size: 18px; font-weight: 700; color: #1a1d23; }
.pf-dc-stat-value.in { color: #16a34a; }
.pf-dc-stat-value.out { color: #f59e0b; }
.pf-dc-divider { border: none; border-top: 1px solid #e5e7eb; margin: 8px 0; }
.pf-dc-area-scroll { max-height: 64px; overflow-y: auto; scrollbar-width: thin; }
.pf-dc-area { display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; color: #6b7280; }

/* 设备状态标签 */
.pf-status-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  border: 1px solid;
  white-space: nowrap;
  flex-shrink: 0;
}
.pf-status-dot { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
/* 抽屉标题：设备名称 + Key 样式 */
.pf-drawer-name { font-size: 16px; font-weight: 600; color: #1a1d23; margin-right: 8px; }
.pf-drawer-key { font-size: 13px; color: #9ca3af; font-family: monospace; margin-left: 12px; }

.pf-tab-container {
  position: relative;
  display: flex;
  gap: 0;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 24px;
}
.pf-tab {
  position: relative;
  padding: 12px 16px;
  font-size: 14px;
  color: #6b7280;
  cursor: pointer;
  transition: color 0.2s;
  white-space: nowrap;
}
.pf-tab:hover { color: #1a1d23; }
.pf-tab.active { color: #2563eb; font-weight: 500; }
.pf-tab.active::after {
  content: '';
  position: absolute;
  bottom: -1px;
  left: 0;
  right: 0;
  height: 2px;
  background: #2563eb;
  border-radius: 2px 2px 0 0;
}

.pf-section-title {
  font-size: 14px;
  font-weight: 600;
  color: #1a1d23;
  margin-bottom: 16px;
  padding-left: 10px;
  border-left: 3px solid #2563eb;
}
.pf-attr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
.pf-attr-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: border-color 0.2s;
  background: #fff;
  cursor: pointer;
}
.pf-attr-card.selected { border-color: #2563eb; background: #eff6ff; }
.pf-attr-card.selected .pf-attr-name { color: #2563eb; }
.pf-attr-top { display: flex; align-items: center; }
/* 属性卡片右上角操作图标（选中/历史记录/历史走势） */
.pf-attr-actions { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.pf-attr-ico { color: #2563eb; font-size: 16px; cursor: pointer; }
.pf-attr-ico-check { font-size: 14px; }
.pf-attr-name { font-size: 13px; color: #6b7280; }
.pf-attr-value { font-size: 20px; font-weight: 600; color: #1a1d23; padding: 4px 0; }
.pf-attr-unit { font-size: 14px; font-weight: 400; color: #6b7280; }
.pf-attr-time { font-size: 10px; color: #9ca3af; }

.pf-monitor {
  position: relative;
  width: 100%;
  height: 350px;
  background: #1a1d23;
  border-radius: 12px;
  overflow: hidden;
}
.pf-monitor-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.15);
  font-size: 14px;
}
.pf-monitor-overlay {
  position: absolute;
  inset: 0;
}
.pf-legend {
  position: absolute;
  bottom: 16px;
  right: 16px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}
.pf-legend-title { font-size: 12px; font-weight: 600; color: #1a1d23; margin-bottom: 8px; }
.pf-legend-scale { display: flex; gap: 12px; }
.pf-legend-item { display: flex; align-items: center; gap: 4px; }
.pf-legend-item span { font-size: 11px; color: #6b7280; }
.pf-legend-color { width: 16px; height: 16px; border-radius: 2px; }
</style>
