<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useAppStore } from '@/stores/app'
import * as echarts from 'echarts'
import {
  FullscreenOutlined, FullscreenExitOutlined,
  BulbOutlined, BulbFilled,
  ArrowUpOutlined, ArrowDownOutlined, DownloadOutlined,
  DashboardOutlined, ThunderboltOutlined, WarningOutlined,
} from '@ant-design/icons-vue'
import { Select, Button, message } from 'ant-design-vue'
import dayjs from 'dayjs'
import type { Device } from '@/types'

const store = useAppStore()

// ============ 主题切换（深色 / 浅色） ============
const theme = ref<'dark' | 'light'>('light')
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  nextTick(() => { renderTrend(); renderLoad() })
}

// ============ 全屏控制 ============
const fullscreen = computed(() => store.dashboardFullscreen)
function toggleFullscreen() {
  store.toggleDashboardFullscreen()
  nextTick(() => { trendChart?.resize(); loadChart?.resize() })
}

// ============ 实时时钟 ============
const now = ref(new Date())
let clockTimer: ReturnType<typeof setInterval> | undefined
const clockText = computed(() => dayjs(now.value).format('HH:mm:ss'))
const dateText = computed(() => {
  const d = dayjs(now.value)
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.day()]
  return `${d.format('YYYY-MM-DD')} 星期${week}`
})

// ============ 数据层：从 app3（能耗看板）绑定设备派生 ============
const energyApp = computed(() => store.appModules.find(a => a.id === 'app3'))
const scopedDeviceIds = computed<string[]>(() => energyApp.value?.boundDevices || [])
const scopedDevices = computed<Device[]>(() => store.devices.filter(d => scopedDeviceIds.value.includes(d.id)))

const ENERGY_DEVICE_NAMES: Record<string, string> = {
  d4: '总进线主柜',
  d10: '一楼动力配电柜',
}
const energyDevices = computed(() => scopedDevices.value.map(d => ({
  id: d.id,
  name: ENERGY_DEVICE_NAMES[d.id] || d.name,
  status: d.status,
})))

// ============ 设备状态统计（在线 / 告警 / 离线） ============
const statusCount = computed(() => {
  const list = energyDevices.value
  return {
    total: list.length,
    online: list.filter(d => d.status === 'online').length,
    alert: list.filter(d => d.status === 'alert').length,
    offline: list.filter(d => d.status === 'offline').length,
  }
})
const statusItems = computed(() => [
  { key: 'online', label: '在线', count: statusCount.value.online, color: '#36cfc9' },
  { key: 'alert', label: '告警', count: statusCount.value.alert, color: '#ff4d4f' },
  { key: 'offline', label: '离线', count: statusCount.value.offline, color: '#8c9bbd' },
])

// ============ 隐患监测（温度 / 功率 / 漏电） ============
const hazardItems = [
  { icon: DashboardOutlined, label: '温度', value: '42.1', unit: '℃', color: '#ffa940' },
  { icon: ThunderboltOutlined, label: '功率', value: '128.5', unit: 'kW', color: '#4fc3f7' },
  { icon: WarningOutlined, label: '漏电', value: '0.5', unit: 'mA', color: '#ff4d4f' },
]

// ============ 告警消息（设备 / 信息 / 状态 / 时间） ============
const MOCK_ALARMS = [
  { device: '总进线主柜', info: 'A 相电流过载', status: '未处理', levelKey: 'critical', time: '15:10:24' },
  { device: '一楼动力配电柜', info: '电压越上限', status: '未处理', levelKey: 'critical', time: '14:58:12' },
  { device: '中央空调回路', info: '功率因数偏低', status: '已处理', levelKey: 'warning', time: '14:30:00' },
  { device: '照明系统回路', info: '负荷不平衡', status: '已处理', levelKey: 'warning', time: '13:45:33' },
  { device: '二楼动力柜', info: '谐波超标', status: '已处理', levelKey: 'warning', time: '12:20:18' },
  { device: '电梯供电柜', info: '峰值功率超限', status: '未处理', levelKey: 'warning', time: '11:08:46' },
]
const alarmList = computed(() => {
  // 绑定设备实时告警/离线置顶
  const live = energyDevices.value
    .filter(d => d.status === 'alert' || d.status === 'offline')
    .map(d => ({
      device: d.name,
      info: d.status === 'alert' ? '设备上报异常' : '设备离线',
      status: '未处理',
      levelKey: d.status === 'alert' ? 'critical' : 'warning',
      time: clockText.value,
    }))
  return [...live, ...MOCK_ALARMS].slice(0, 8)
})

// ============ 耗电统计 ============
const statRows = computed(() => [
  { curr: { label: '当年耗电', value: '128,560' }, prev: { label: '上年耗电', value: '132,450' } },
  { curr: { label: '当月耗电', value: '11,280' }, prev: { label: '上月耗电', value: '10,850' } },
  { curr: { label: '当日耗电', value: '362' }, prev: { label: '上日耗电', value: '398' } },
])

// ============ 环比分析 ============
const compareRows = computed(() => [
  { currLabel: '当日耗电', curr: 362, prevLabel: '上日同期', prev: 398, rateLabel: '日环比', rate: Number(((362 - 398) / 398 * 100).toFixed(1)) },
  { currLabel: '当月耗电', curr: 11280, prevLabel: '上月同期', prev: 10850, rateLabel: '月环比', rate: Number(((11280 - 10850) / 10850 * 100).toFixed(1)) },
])

// ============ 耗电趋势折线图 ============
const trendGran = ref<'day' | 'week' | 'month'>('day')
const trendOptions = [
  { label: '日', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
]
const trendRef = ref<HTMLElement | null>(null)
let trendChart: echarts.ECharts | null = null

function chartColors() {
  const light = theme.value === 'light'
  return {
    text: light ? '#1f2937' : '#d6e6ff',
    sub: light ? '#6b7280' : '#6b88b3',
    axisLine: light ? 'rgba(0,0,0,0.15)' : 'rgba(107,136,179,0.3)',
    split: light ? 'rgba(0,0,0,0.06)' : 'rgba(107,136,179,0.12)',
    tooltipBg: light ? 'rgba(255,255,255,0.95)' : 'rgba(10,25,47,0.92)',
    tooltipBorder: light ? 'rgba(22,119,255,0.2)' : 'rgba(64,169,255,0.3)',
  }
}

function buildTrendData(gran: 'day' | 'week' | 'month') {
  const xLabels: string[] = []
  if (gran === 'day') for (let i = 0; i < 24; i++) xLabels.push(String(i).padStart(2, '0') + ':00')
  else if (gran === 'week') xLabels.push('周一', '周二', '周三', '周四', '周五', '周六', '周日')
  else for (let i = 1; i <= 30; i++) xLabels.push(String(i))
  const prev = xLabels.map((_, i) => Number((20 + Math.sin(i * 0.6) * 8 + (i % 5) * 1.5).toFixed(1)))
  const curr = xLabels.map((_, i) => Number((22 + Math.sin(i * 0.6 + 0.5) * 9 + (i % 4) * 1.2).toFixed(1)))
  return { xLabels, prev, curr }
}

function renderTrend() {
  if (!trendChart) return
  const c = chartColors()
  const { xLabels, prev, curr } = buildTrendData(trendGran.value)
  trendChart.setOption({
    backgroundColor: 'transparent',
    color: ['#4fc3f7', '#1677ff'],
    grid: { left: 48, right: 16, top: 40, bottom: 28 },
    tooltip: { trigger: 'axis', backgroundColor: c.tooltipBg, borderColor: c.tooltipBorder, textStyle: { color: c.text } },
    legend: { data: ['上期', '当期'], right: 0, top: 6, textStyle: { color: c.sub }, icon: 'roundRect', itemWidth: 12, itemHeight: 6 },
    xAxis: { type: 'category', data: xLabels, boundaryGap: false, axisLine: { lineStyle: { color: c.axisLine } }, axisLabel: { color: c.sub, fontSize: 10 } },
    yAxis: { type: 'value', name: 'kWh', nameTextStyle: { color: c.sub }, axisLine: { show: false }, axisLabel: { color: c.sub, fontSize: 10 }, splitLine: { lineStyle: { color: c.split } } },
    series: [
      { name: '上期', type: 'line', smooth: true, data: prev, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(79,195,247,0.35)' }, { offset: 1, color: 'rgba(79,195,247,0)' }] } }, lineStyle: { width: 2 }, symbol: 'circle', symbolSize: 5 },
      { name: '当期', type: 'line', smooth: true, data: curr, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(22,119,255,0.4)' }, { offset: 1, color: 'rgba(22,119,255,0)' }] } }, lineStyle: { width: 2.5 }, symbol: 'circle', symbolSize: 5 },
    ],
  })
}

// ============ 负荷趋势图 ============
const loadRef = ref<HTMLElement | null>(null)
let loadChart: echarts.ECharts | null = null
function renderLoad() {
  if (!loadChart) return
  const c = chartColors()
  const xLabels: string[] = []
  const values: number[] = []
  for (let i = 0; i < 48; i++) {
    xLabels.push(String(Math.floor(i / 2)).padStart(2, '0') + ':' + (i % 2 ? '30' : '00'))
    values.push(Number((150 + Math.sin(i * 0.4) * 60 + (i % 7) * 5).toFixed(1)))
  }
  loadChart.setOption({
    backgroundColor: 'transparent',
    color: ['#36cfc9'],
    grid: { left: 48, right: 16, top: 40, bottom: 28 },
    tooltip: { trigger: 'axis', backgroundColor: c.tooltipBg, borderColor: c.tooltipBorder, textStyle: { color: c.text } },
    xAxis: { type: 'category', data: xLabels, boundaryGap: false, axisLine: { lineStyle: { color: c.axisLine } }, axisLabel: { color: c.sub, fontSize: 10, interval: 3 } },
    yAxis: { type: 'value', name: 'kW', nameTextStyle: { color: c.sub }, axisLine: { show: false }, axisLabel: { color: c.sub, fontSize: 10 }, splitLine: { lineStyle: { color: c.split } } },
    series: [{ type: 'line', smooth: true, data: values, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(54,207,201,0.4)' }, { offset: 1, color: 'rgba(54,207,201,0)' }] } }, lineStyle: { width: 2.5, color: '#36cfc9' }, symbol: 'none' }],
  })
}

// ============ 耗电排名 ============
const rankPeriod = ref<'prev-day' | 'prev-week' | 'prev-month'>('prev-day')
const rankOptions = [
  { label: '上日', value: 'prev-day' },
  { label: '上周', value: 'prev-week' },
  { label: '上月', value: 'prev-month' },
]
const RANK_NAMES = ['总进线柜', '一楼动力', '中央空调', '照明系统', '二楼动力', '电梯系统', '水泵房', '消防系统']
const RANK_BASE = [1280, 960, 820, 540, 480, 360, 280, 120]
const rankList = computed(() => {
  const factor = rankPeriod.value === 'prev-day' ? 1 : rankPeriod.value === 'prev-week' ? 7.2 : 30.5
  const arr = RANK_NAMES.map((name, i) => ({ name, kwh: Math.round(RANK_BASE[i] * factor) }))
  arr.sort((a, b) => b.kwh - a.kwh)
  const total = arr.reduce((s, c) => s + c.kwh, 0) || 1
  return arr.map((c, i) => ({ ...c, rank: i + 1, percent: Number((c.kwh / total * 100).toFixed(1)) }))
})
function exportRank() {
  try {
    const rows: string[][] = [['排名', '设备/回路', '耗电量(kWh)', '占比']]
    rankList.value.forEach(r => rows.push([String(r.rank), r.name, String(r.kwh), r.percent + '%']))
    const csv = rows.map(r => r.map(x => `"${x}"`).join(',')).join('\n')
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `耗电排名_${rankPeriod.value}.csv`
    a.click()
    URL.revokeObjectURL(url)
    message.success('排名数据已导出')
  } catch (e) {
    console.error('export rank error', e)
    message.error('导出失败')
  }
}

// ============ echarts 生命周期 ============
function resizeAll() { trendChart?.resize(); loadChart?.resize() }
function onResize() { resizeAll() }

onMounted(() => {
  clockTimer = setInterval(() => { now.value = new Date() }, 1000)
  nextTick(() => {
    try {
      if (trendRef.value) { trendChart = echarts.init(trendRef.value); renderTrend() }
      if (loadRef.value) { loadChart = echarts.init(loadRef.value); renderLoad() }
    } catch (e) {
      console.error('echarts init error', e)
    }
  })
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
  window.removeEventListener('resize', onResize)
  trendChart?.dispose(); trendChart = null
  loadChart?.dispose(); loadChart = null
})

watch(trendGran, () => renderTrend())
watch(fullscreen, () => { nextTick(() => { resizeAll(); renderTrend(); renderLoad() }) })
</script>

<template>
  <div class="energy-dashboard" :class="{ 'is-fullscreen': fullscreen, 'light': theme === 'light' }">
    <!-- A. 顶部通栏 -->
    <header class="ed-topbar">
      <div class="ed-topbar__spacer"></div>
      <h1 class="ed-title">智慧用电数字化服务平台</h1>
      <div class="ed-topbar__right">
        <div class="ed-clock">
          <div class="ed-clock__time">{{ clockText }}</div>
          <div class="ed-clock__date">{{ dateText }}</div>
        </div>
        <button class="ed-tool-btn" type="button" :title="theme === 'dark' ? '切换浅色' : '切换深色'" @click="toggleTheme">
          <BulbOutlined v-if="theme === 'dark'" />
          <BulbFilled v-else />
        </button>
        <button class="ed-tool-btn" type="button" :title="fullscreen ? '退出全屏' : '全屏'" @click="toggleFullscreen">
          <FullscreenExitOutlined v-if="fullscreen" />
          <FullscreenOutlined v-else />
        </button>
      </div>
    </header>

    <!-- B / C / D 三列网格 -->
    <div class="ed-grid">
      <!-- B. 左列：能耗趋势 -->
      <div class="ed-col ed-col--left">
        <section class="ed-card">
          <div class="ed-card__head"><span class="ed-card__title">耗电统计<span class="ed-unit">（kWh）</span></span></div>
          <div class="ed-stat">
            <div v-for="r in statRows" :key="r.curr.label" class="ed-stat__row">
              <div class="ed-stat__group">
                <span class="ed-stat__label">{{ r.curr.label }}</span>
                <span class="ed-stat__val ed-stat__val--curr">{{ r.curr.value }}</span>
              </div>
              <span class="ed-stat__sep">|</span>
              <div class="ed-stat__group">
                <span class="ed-stat__label">{{ r.prev.label }}</span>
                <span class="ed-stat__val ed-stat__val--prev">{{ r.prev.value }}</span>
              </div>
            </div>
          </div>
        </section>
        <section class="ed-card ed-card--chart">
          <div class="ed-card__head">
            <span class="ed-card__title">耗电趋势<span class="ed-unit">（kWh）</span></span>
            <Select v-model:value="trendGran" :options="trendOptions" size="small" />
          </div>
          <div ref="trendRef" class="ed-chart"></div>
        </section>
        <section class="ed-card ed-card--chart">
          <div class="ed-card__head"><span class="ed-card__title">负荷趋势<span class="ed-unit">（kW）</span></span></div>
          <div ref="loadRef" class="ed-chart"></div>
        </section>
      </div>

      <!-- C. 中列：状态 / 隐患 / 告警 -->
      <div class="ed-col ed-col--mid">
        <!-- C① 设备状态（数字 + 标签，无图标/色点/横条） -->
        <section class="ed-card">
          <div class="ed-card__head">
            <span class="ed-card__title">设备状态<span class="ed-unit">（台）</span></span>
            <span class="ed-card__ext">共 {{ statusCount.total }} 台</span>
          </div>
          <div class="ed-status">
            <div v-for="s in statusItems" :key="s.key" class="ed-status__item">
              <div class="ed-status__num" :style="{ color: s.color }">{{ s.count }}</div>
              <div class="ed-status__label">{{ s.label }}</div>
            </div>
          </div>
        </section>
        <!-- C② 隐患监测（温度 / 功率 / 漏电） -->
        <section class="ed-card">
          <div class="ed-card__head"><span class="ed-card__title">隐患监测</span></div>
          <div class="ed-hazard">
            <div v-for="h in hazardItems" :key="h.label" class="ed-hazard__item">
              <div class="ed-hazard__icon" :style="{ background: h.color + '22', color: h.color }"><component :is="h.icon" /></div>
              <div class="ed-hazard__data">
                <div class="ed-hazard__label">{{ h.label }}</div>
                <div class="ed-hazard__val" :style="{ color: h.color }">{{ h.value }}<span class="ed-hazard__unit">{{ h.unit }}</span></div>
              </div>
            </div>
          </div>
        </section>
        <!-- C③ 告警消息（设备 / 信息 / 状态 / 时间） -->
        <section class="ed-card ed-card--list">
          <div class="ed-card__head">
            <span class="ed-card__title">告警消息</span>
            <span class="ed-card__badge">{{ alarmList.length }}</span>
          </div>
          <div class="ed-alarm">
            <div class="ed-alarm__row ed-alarm__head">
              <span class="ed-alarm__dot ed-alarm__dot--ph"></span>
              <span class="ed-alarm__col ed-alarm__col--dev">告警设备</span>
              <span class="ed-alarm__col ed-alarm__col--info">告警信息</span>
              <span class="ed-alarm__col ed-alarm__col--status">告警状态</span>
              <span class="ed-alarm__col ed-alarm__col--time">告警时间</span>
            </div>
            <div v-for="(a, i) in alarmList" :key="i" class="ed-alarm__row ed-alarm__item">
              <span :class="['ed-alarm__dot', 'lv-' + a.levelKey]"></span>
              <span class="ed-alarm__col ed-alarm__col--dev" :title="a.device">{{ a.device }}</span>
              <span class="ed-alarm__col ed-alarm__col--info" :title="a.info">{{ a.info }}</span>
              <span class="ed-alarm__col ed-alarm__col--status">
                <span :class="['ed-alarm__lv', a.status === '未处理' ? 'lv-critical' : 'lv-done']">{{ a.status }}</span>
              </span>
              <span class="ed-alarm__col ed-alarm__col--time">{{ a.time }}</span>
            </div>
          </div>
        </section>
      </div>

      <!-- D. 右列：分析与排名 -->
      <div class="ed-col ed-col--right">
        <section class="ed-card">
          <div class="ed-card__head"><span class="ed-card__title">环比分析<span class="ed-unit">（kWh）</span></span></div>
          <div class="ed-compare">
            <div v-for="c in compareRows" :key="c.rateLabel" class="ed-compare__row">
              <div class="ed-compare__cell">
                <span class="ed-compare__label">{{ c.currLabel }}</span>
                <span class="ed-compare__val">{{ c.curr.toLocaleString() }}</span>
              </div>
              <div class="ed-compare__cell">
                <span class="ed-compare__label">{{ c.prevLabel }}</span>
                <span class="ed-compare__val">{{ c.prev.toLocaleString() }}</span>
              </div>
              <div class="ed-compare__rate" :class="c.rate >= 0 ? 'up' : 'down'">
                <component :is="c.rate >= 0 ? ArrowUpOutlined : ArrowDownOutlined" />
                {{ Math.abs(c.rate) }}%
              </div>
            </div>
          </div>
        </section>
        <section class="ed-card ed-card--list">
          <div class="ed-card__head">
            <span class="ed-card__title">耗电排名<span class="ed-unit">（kWh）</span></span>
            <div class="ed-card__head-right">
              <Select v-model:value="rankPeriod" :options="rankOptions" size="small" />
              <Button size="small" type="primary" @click="exportRank">
                <template #icon><DownloadOutlined /></template>导出
              </Button>
            </div>
          </div>
          <div class="ed-rank">
            <div v-for="r in rankList" :key="r.rank" class="ed-rank__item">
              <div :class="['ed-rank__no', r.rank <= 3 ? 'no-' + r.rank : 'no-n']">{{ r.rank }}</div>
              <div class="ed-rank__name">{{ r.name }}</div>
              <div class="ed-rank__kwh">{{ r.kwh.toLocaleString() }}</div>
              <div class="ed-rank__pct">{{ r.percent }}%</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ===== 深色（默认）主题变量 ===== */
.energy-dashboard {
  --ed-bg-grad: radial-gradient(circle at 20% 0%, #0d2240 0%, #050b1a 55%);
  --ed-card-bg: linear-gradient(160deg, rgba(16,40,75,0.55) 0%, rgba(8,20,40,0.55) 100%);
  --ed-card-border: rgba(64,169,255,0.18);
  --ed-text: #d6e6ff;
  --ed-text-sub: #6b88b3;
  --ed-text-label: #8aa9c9;
  --ed-accent: #4fc3f7;
  --ed-row-bg: rgba(22,119,255,0.06);
  --ed-row-border: rgba(64,169,255,0.1);
  --ed-title-grad: linear-gradient(180deg, #eaf6ff 0%, #4fc3f7 100%);
  --ed-shadow: 0 0 14px rgba(79,195,247,0.4);
  --ed-select-bg: rgba(22,119,255,0.1);
  --ed-select-border: rgba(64,169,255,0.3);
  --ed-btn-bg: rgba(22,119,255,0.12);
  --ed-btn-border: rgba(64,169,255,0.3);

  height: calc(100vh - 56px);
  background: var(--ed-bg-grad);
  color: var(--ed-text);
  padding: 12px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-family: -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  overflow: hidden;
  transition: background 0.3s;
}
.energy-dashboard.is-fullscreen { height: 100vh; }

/* ===== 浅色主题变量覆盖 ===== */
.energy-dashboard.light {
  --ed-bg-grad: radial-gradient(circle at 20% 0%, #e6f0ff 0%, #f0f4fa 55%);
  --ed-card-bg: #ffffff;
  --ed-card-border: rgba(22,119,255,0.14);
  --ed-text: #1f2937;
  --ed-text-sub: #6b7280;
  --ed-text-label: #4b5563;
  --ed-accent: #1677ff;
  --ed-row-bg: #f8fafc;
  --ed-row-border: rgba(22,119,255,0.1);
  --ed-title-grad: linear-gradient(180deg, #1677ff 0%, #0958d9 100%);
  --ed-shadow: 0 4px 14px rgba(22,119,255,0.14);
  --ed-select-bg: #f0f5ff;
  --ed-select-border: rgba(22,119,255,0.3);
  --ed-btn-bg: #f0f5ff;
  --ed-btn-border: rgba(22,119,255,0.3);
}

/* ===== 顶部通栏 ===== */
.ed-topbar {
  height: 60px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  background: var(--ed-card-bg);
  border: 1px solid var(--ed-card-border);
  border-radius: 6px;
  padding: 0 12px;
}
.ed-topbar__spacer { flex: 1; }
.ed-title {
  margin: 0; flex: 0 0 auto;
  font-size: 26px; font-weight: 800; letter-spacing: 4px;
  background: var(--ed-title-grad);
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.ed-topbar__right { flex: 1; display: flex; align-items: center; gap: 14px; justify-content: flex-end; }
.ed-clock { text-align: right; line-height: 1.25; }
.ed-clock__time { font-size: 22px; font-weight: 700; color: var(--ed-accent); font-family: 'Consolas', 'Menlo', monospace; }
.ed-clock__date { font-size: 12px; color: var(--ed-text-sub); }
.ed-tool-btn {
  width: 34px; height: 34px; border-radius: 8px;
  border: 1px solid var(--ed-btn-border);
  background: var(--ed-btn-bg);
  color: var(--ed-accent); cursor: pointer; font-size: 16px;
  display: inline-flex; align-items: center; justify-content: center;
  transition: all 0.18s;
}
.ed-tool-btn:hover { box-shadow: var(--ed-shadow); transform: translateY(-1px); }

/* ===== 三列网格 ===== */
.ed-grid { flex: 1; display: flex; gap: 12px; min-height: 0; }
.ed-col { display: flex; flex-direction: column; gap: 12px; min-height: 0; }
.ed-col--left { flex: 1.3; min-width: 0; }
.ed-col--mid { flex: 1; min-width: 0; }
.ed-col--right { flex: 1.05; min-width: 0; }

/* ===== 卡片 ===== */
.ed-card {
  background: var(--ed-card-bg);
  border: 1px solid var(--ed-card-border);
  border-radius: 6px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.ed-card--chart { flex: 1; }
.ed-card--list { flex: 1; }
.ed-card__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; flex-shrink: 0; }
.ed-card__head-right { display: flex; align-items: center; gap: 8px; }
.ed-card__title { font-size: 15px; font-weight: 700; color: var(--ed-text); position: relative; padding-left: 10px; }
.ed-card__title::before {
  content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 14px; border-radius: 2px;
  background: linear-gradient(180deg, #4fc3f7, #1677ff);
}
.ed-unit { font-size: 12px; font-weight: 400; color: var(--ed-text-sub); margin-left: 2px; }
.ed-card__ext { font-size: 11px; color: var(--ed-text-sub); }
.ed-card__badge {
  min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px;
  background: rgba(255,77,79,0.18); color: #ff7875;
  font-size: 12px; display: inline-flex; align-items: center; justify-content: center;
}
.ed-chart { flex: 1; min-height: 0; width: 100%; }

/* ===== 耗电统计 ===== */
.ed-stat { display: flex; flex-direction: column; gap: 8px; }
.ed-stat__row {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 12px; border-radius: 4px;
  background: var(--ed-row-bg);
  border: 1px solid var(--ed-row-border);
}
.ed-stat__group { display: flex; align-items: baseline; gap: 6px; flex: 1; min-width: 0; }
.ed-stat__label { font-size: 12px; color: var(--ed-text-label); white-space: nowrap; }
.ed-stat__val { font-size: 15px; font-weight: 700; font-family: 'Consolas', 'Menlo', monospace; }
.ed-stat__val--curr { color: var(--ed-accent); }
.ed-stat__val--prev { color: var(--ed-text-sub); }
.ed-stat__sep { color: var(--ed-text-sub); opacity: 0.4; }

/* ===== 设备状态（数字 + 标签） ===== */
.ed-status { display: flex; gap: 8px; }
.ed-status__item {
  flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px;
  padding: 10px 4px; border-radius: 4px;
  background: var(--ed-row-bg);
}
.ed-status__num { font-size: 26px; font-weight: 800; font-family: 'Consolas', 'Menlo', monospace; line-height: 1; }
.ed-status__label { font-size: 12px; color: var(--ed-text-label); }

/* ===== 隐患监测（温度 / 功率 / 漏电） ===== */
.ed-hazard { display: flex; gap: 8px; }
.ed-hazard__item {
  flex: 1; display: flex; align-items: center; gap: 8px;
  padding: 8px 10px; border-radius: 4px;
  background: var(--ed-row-bg);
  border: 1px solid var(--ed-row-border);
}
.ed-hazard__icon {
  width: 30px; height: 30px; border-radius: 6px; flex-shrink: 0;
  display: inline-flex; align-items: center; justify-content: center; font-size: 16px;
}
.ed-hazard__data { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ed-hazard__label { font-size: 11px; color: var(--ed-text-label); }
.ed-hazard__val { font-size: 16px; font-weight: 700; font-family: 'Consolas', 'Menlo', monospace; line-height: 1.2; }
.ed-hazard__unit { font-size: 10px; font-weight: 400; color: var(--ed-text-sub); margin-left: 2px; }

/* ===== 告警消息（四列表格） ===== */
.ed-alarm { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
.ed-alarm__row { display: flex; align-items: center; gap: 8px; padding: 6px 8px; }
.ed-alarm__head { font-size: 11px; color: var(--ed-text-label); border-bottom: 1px solid var(--ed-row-border); padding-bottom: 6px; margin-bottom: 2px; }
.ed-alarm__item { background: var(--ed-row-bg); border-left: 3px solid rgba(255,77,79,0.6); border-radius: 4px; }
.ed-alarm__dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.ed-alarm__dot--ph { background: transparent; }
.ed-alarm__dot.lv-critical { background: #ff4d4f; box-shadow: 0 0 6px rgba(255,77,79,0.7); }
.ed-alarm__dot.lv-warning { background: #ffa940; box-shadow: 0 0 6px rgba(255,169,64,0.6); }
.ed-alarm__col--dev { width: 84px; flex-shrink: 0; font-size: 12px; font-weight: 600; color: var(--ed-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ed-alarm__col--info { flex: 1; min-width: 0; font-size: 12px; color: var(--ed-text-label); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ed-alarm__col--status { width: 52px; flex-shrink: 0; display: flex; justify-content: center; }
.ed-alarm__col--time { width: 56px; flex-shrink: 0; font-size: 11px; color: var(--ed-text-sub); font-family: 'Consolas', 'Menlo', monospace; text-align: right; }
.ed-alarm__lv { font-size: 10px; padding: 1px 6px; border-radius: 8px; white-space: nowrap; }
.ed-alarm__lv.lv-critical { background: rgba(255,77,79,0.18); color: #ff7875; }
.ed-alarm__lv.lv-done { background: rgba(82,196,26,0.18); color: #52c41a; }

/* ===== 环比分析 ===== */
.ed-compare { display: flex; flex-direction: column; gap: 8px; }
.ed-compare__row {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: 4px;
  background: var(--ed-row-bg);
  border: 1px solid var(--ed-row-border);
}
.ed-compare__cell { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
.ed-compare__label { font-size: 11px; color: var(--ed-text-label); }
.ed-compare__val { font-size: 15px; font-weight: 600; color: var(--ed-text); font-family: 'Consolas', 'Menlo', monospace; }
.ed-compare__rate { width: 78px; flex-shrink: 0; font-size: 16px; font-weight: 700; font-family: 'Consolas', 'Menlo', monospace; display: inline-flex; align-items: center; justify-content: flex-end; gap: 2px; }
.ed-compare__rate.up { color: #ff4d4f; }
.ed-compare__rate.down { color: #36cfc9; }

/* ===== 耗电排名 ===== */
.ed-rank { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
.ed-rank__item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 4px; background: var(--ed-row-bg); }
.ed-rank__no { width: 24px; height: 24px; border-radius: 4px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; background: rgba(107,136,179,0.2); color: var(--ed-text-label); }
.ed-rank__no.no-1 { background: linear-gradient(135deg, #ffd666, #ffa940); color: #5a3a00; }
.ed-rank__no.no-2 { background: linear-gradient(135deg, #ff7875, #ff4d4f); color: #fff; }
.ed-rank__no.no-3 { background: linear-gradient(135deg, #5cdbd3, #36cfc9); color: #003a36; }
.ed-rank__name { flex: 1; font-size: 13px; color: var(--ed-text); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ed-rank__kwh { font-size: 13px; font-weight: 600; color: var(--ed-accent); font-family: 'Consolas', 'Menlo', monospace; }
.ed-rank__pct { width: 50px; text-align: right; font-size: 11px; color: var(--ed-text-sub); font-family: 'Consolas', 'Menlo', monospace; }

/* ===== 滚动条 ===== */
.ed-alarm::-webkit-scrollbar, .ed-rank::-webkit-scrollbar { width: 4px; }
.ed-alarm::-webkit-scrollbar-thumb, .ed-rank::-webkit-scrollbar-thumb { background: var(--ed-card-border); border-radius: 2px; }
.ed-alarm::-webkit-scrollbar-track, .ed-rank::-webkit-scrollbar-track { background: transparent; }

/* ===== ant 组件主题适配 ===== */
.ed-card :deep(.ant-select-selector) { background: var(--ed-select-bg) !important; border-color: var(--ed-select-border) !important; color: var(--ed-text) !important; }
.ed-card :deep(.ant-select-arrow) { color: var(--ed-text-sub) !important; }
.ed-card :deep(.ant-select-selection-item) { color: var(--ed-text) !important; }
</style>
