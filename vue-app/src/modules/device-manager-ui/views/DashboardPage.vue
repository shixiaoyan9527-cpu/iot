<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { Row, Col, Card, Typography } from 'ant-design-vue'
import { DatabaseOutlined, WifiOutlined, MessageOutlined, ThunderboltOutlined } from '@ant-design/icons-vue'

const store = useAppStore()

// 仪表板统计数据
const stats = computed(() => {
  const total = store.products.length
  const active = store.products.filter(p => p.status === 1).length
  const totalDevices = store.products.reduce((s, p) => s + p.deviceCount, 0)
  const onlineDevices = 8  // Mock 在线设备数
  return [
    { label: '产品总数', value: total, sub: `启用 ${active} / 禁用 ${total - active}`, icon: DatabaseOutlined, color: '#1677ff', bg: '#e6f4ff' },
    { label: '设备总数', value: totalDevices, sub: `在线 ${onlineDevices} / 离线 ${totalDevices - onlineDevices}`, icon: WifiOutlined, color: '#52c41a', bg: '#f6ffed' },
    { label: '当前在线', value: onlineDevices, sub: '24小时在线趋势', icon: ThunderboltOutlined, color: '#fa8c16', bg: '#fff7e6' },
    { label: '今日消息量', value: '12.8K', sub: '本月累计 256K', icon: MessageOutlined, color: '#722ed1', bg: '#f9f0ff' },
  ]
})

// 产品设备排行
const productRank = computed(() =>
  [...store.products].sort((a, b) => b.deviceCount - a.deviceCount).slice(0, 5)
)

// 最近新增产品
const recentProducts = computed(() =>
  [...store.products].sort((a, b) => b.createTime.localeCompare(a.createTime)).slice(0, 5)
)

// 趋势图模拟数据
const hourlyTrend = computed(() => {
  const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']
  const values = [120, 80, 200, 350, 280, 160]
  const max = Math.max(...values)
  return { hours, values, max }
})
</script>

<template>
  <div>
    <!-- 统计卡片 -->
    <Row :gutter="16" style="margin-bottom: 20px;">
      <Col :span="6" v-for="s in stats" :key="s.label">
        <Card :body-style="{ padding: '20px' }" size="small" hoverable>
          <div style="display: flex; align-items: flex-start; gap: 12px;">
            <div :style="{ width: 48, height: 48, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: '0' }">
              <component :is="s.icon" :style="{ fontSize: 22, color: s.color }" />
            </div>
            <div>
              <div style="font-size: 13px; color: #8c8c8c; margin-bottom: 4px;">{{ s.label }}</div>
              <div style="font-size: 28px; font-weight: 700; color: #262626; line-height: 1.2;">{{ s.value }}</div>
              <div style="font-size: 12px; color: #8c8c8c; margin-top: 2px;">{{ s.sub }}</div>
            </div>
          </div>
        </Card>
      </Col>
    </Row>

    <Row :gutter="16" style="margin-bottom: 20px;">
      <!-- 设备消息量趋势 -->
      <Col :span="16">
        <Card title="设备消息量趋势" size="small" :body-style="{ padding: '16px 24px' }">
          <!-- 时间选择 -->
          <div style="display: flex; gap: 8px; margin-bottom: 16px;">
            <a v-for="t in ['小时', '天', '周']" :key="t"
              :style="{ padding: '4px 14px', borderRadius: 4, fontSize: 13, cursor: 'pointer', background: t === '小时' ? '#e6f4ff' : '#f5f5f5', color: t === '小时' ? '#1677ff' : '#595959' }">{{ t }}</a>
          </div>
          <!-- 简易柱状图 -->
          <div style="display: flex; align-items: flex-end; gap: 12px; height: 160px; padding: 0 8px;">
            <div v-for="(v, i) in hourlyTrend.values" :key="i"
              style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end;">
              <span style="font-size: 11px; color: #8c8c8c; margin-bottom: 4px;">{{ v }}</span>
              <div :style="{
                width: '100%', maxWidth: 36,
                height: (v / hourlyTrend.max * 130) + 'px',
                background: 'linear-gradient(180deg, #1677ff 0%, #69b1ff 100%)',
                borderRadius: '4px 4px 0 0',
                minHeight: 4,
              }" />
              <span style="font-size: 11px; color: #8c8c8c; margin-top: 8px;">{{ hourlyTrend.hours[i] }}</span>
            </div>
          </div>
        </Card>
      </Col>

      <!-- 最近新增产品 -->
      <Col :span="8">
        <Card title="最近新增产品" size="small" :body-style="{ padding: '8px 16px' }">
          <div v-for="p in recentProducts" :key="p.id"
            style="display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f5f5f5;">
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ p.name }}</div>
              <div style="font-size: 12px; color: #8c8c8c;">{{ p.createTime }}</div>
            </div>
            <div style="font-size: 13px; color: #1677ff; font-weight: 500; flex-shrink: 0;">{{ p.deviceCount }} 台</div>
          </div>
          <div v-if="!recentProducts.length" style="text-align: center; padding: 16px; color: #bfbfbf;">暂无产品</div>
        </Card>
      </Col>
    </Row>

    <!-- 产品设备排行 -->
    <Card title="产品设备排行" size="small" :body-style="{ padding: '8px 16px' }">
      <div v-for="(p, i) in productRank" :key="p.id"
        style="display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #f5f5f5;">
        <div :style="{ width: 24, height: 24, borderRadius: '50%', background: i < 3 ? '#1677ff' : '#8c8c8c', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flexShrink: '0' }">{{ i + 1 }}</div>
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: 14px; font-weight: 500;">{{ p.name }}</div>
          <div style="font-size: 12px; color: #8c8c8c;">{{ p.deviceType }} · {{ p.accessType }}</div>
        </div>
        <div style="flex: 1; background: #f5f5f5; height: 8px; border-radius: 4px; overflow: hidden;">
          <div :style="{ width: (p.deviceCount / productRank[0].deviceCount * 100) + '%', height: '100%', background: i < 3 ? '#1677ff' : '#d9d9d9', borderRadius: 4 }" />
        </div>
        <span style="font-size: 14px; font-weight: 600; width: 50px; text-align: right; flex-shrink: 0;">{{ p.deviceCount }} 台</span>
      </div>
      <div v-if="!productRank.length" style="text-align: center; padding: 16px; color: #bfbfbf;">暂无产品</div>
    </Card>
  </div>
</template>
