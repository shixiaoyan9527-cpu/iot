<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/stores/app'
import { Tabs, TabPane, Card, Tag, Space, Button } from 'ant-design-vue'
import { RightOutlined, ArrowLeftOutlined } from '@ant-design/icons-vue'

const store = useAppStore()

// 当前激活的 Tab
const activeTab = ref('config')

// Tab 选项
const tabItems = [
  { key: 'config', label: '配置信息' },
  { key: 'model', label: '物模型' },
  { key: 'settings', label: '设置' },
]

/** 返回公共产品列表 */
function goBack() {
  store.exitPublicProduct()
}
</script>

<template>
  <div>
    <!-- 面包屑导航 -->
    <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
      <span>系统管理</span>
      <RightOutlined style="font-size: 12px;" />
      <a style="color: #1677ff; cursor: pointer;" @click="goBack">公共产品</a>
      <RightOutlined style="font-size: 12px;" />
      <span style="color: #262626;">{{ store.currentPublicProduct?.name }}</span>
    </div>

    <!-- 产品名称 -->
    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 20px;">
      <Button type="text" @click="goBack" style="padding: 0 4px;">
        <ArrowLeftOutlined style="font-size: 16px;" />
      </Button>
      <h2 style="margin: 0; font-size: 20px; font-weight: 600; color: #262626;">
        {{ store.currentPublicProduct?.name }}
      </h2>
      <Tag v-if="store.currentPublicProduct?.productKey" color="blue" style="font-size: 12px; border-radius: 4px;">
        {{ store.currentPublicProduct.productKey }}
      </Tag>
    </div>

    <!-- Tab 区域 -->
    <Card :body-style="{ padding: 0 }">
      <Tabs v-model:activeKey="activeTab" style="padding: 0 24px;">
        <TabPane v-for="tab in tabItems" :key="tab.key" :tab="tab.label">
          <!-- 配置信息 Tab 占位 -->
          <div v-if="tab.key === 'config' && activeTab === 'config'" style="padding: 24px 0; text-align: center; color: #8c8c8c; min-height: 300px; display: flex; align-items: center; justify-content: center;">
            <div>
              <div style="font-size: 48px; margin-bottom: 12px;">📋</div>
              <div style="font-size: 16px;">配置信息</div>
              <div style="font-size: 13px; margin-top: 4px;">功能开发中，敬请期待</div>
            </div>
          </div>

          <!-- 物模型 Tab 占位 -->
          <div v-if="tab.key === 'model' && activeTab === 'model'" style="padding: 24px 0; text-align: center; color: #8c8c8c; min-height: 300px; display: flex; align-items: center; justify-content: center;">
            <div>
              <div style="font-size: 48px; margin-bottom: 12px;">🔧</div>
              <div style="font-size: 16px;">物模型</div>
              <div style="font-size: 13px; margin-top: 4px;">功能开发中，敬请期待</div>
            </div>
          </div>

          <!-- 设置 Tab 占位 -->
          <div v-if="tab.key === 'settings' && activeTab === 'settings'" style="padding: 24px 0; text-align: center; color: #8c8c8c; min-height: 300px; display: flex; align-items: center; justify-content: center;">
            <div>
              <div style="font-size: 48px; margin-bottom: 12px;">⚙️</div>
              <div style="font-size: 16px;">设置</div>
              <div style="font-size: 13px; margin-top: 4px;">功能开发中，敬请期待</div>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </Card>
  </div>
</template>

<style scoped>
:deep(.ant-tabs-nav) { margin-bottom: 0; }
:deep(.ant-tabs-tab) { font-size: 14px; }
</style>
