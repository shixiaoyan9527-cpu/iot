<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { Card, Input, Button, Space, Modal, Form, Select, Upload, Tabs, message } from 'ant-design-vue'
import { SearchOutlined, ReloadOutlined, ImportOutlined, UploadOutlined } from '@ant-design/icons-vue'
import AppCard from './AppCard.vue'

const store = useAppStore()

// 搜索
const searchKeyword = ref('')

const filteredApps = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()
  const base = keyword
    ? store.appModules.filter(app => app.name.toLowerCase().includes(keyword))
    : store.appModules
  // 排序：已启用排前，未添加排后
  return [
    ...base.filter(a => a.status === 'enabled'),
    ...base.filter(a => a.status === 'not-added'),
  ]
})

// 导入应用弹窗
const showImportModal = ref(false)
const importFormData = ref({
  name: '',
  icon: '📦',
  description: '',
})
const codeContent = ref('')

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

// 导入方式 Tab：文件导入 / 手动编辑
const importTab = ref('file')

function openImport() {
  importFormData.value = { name: '', icon: '📦', description: '' }
  codeContent.value = ''
  importTab.value = 'file'
  showImportModal.value = true
}

// 文件选择回调：读取文件内容填充到代码编辑框
function handleFileUpload(file: File) {
  const reader = new FileReader()
  reader.onload = (e) => {
    const content = e.target?.result as string
    codeContent.value = content
    try {
      const data = JSON.parse(content)
      if (data.name) importFormData.value.name = data.name
      if (data.icon) importFormData.value.icon = data.icon
      if (data.description) importFormData.value.description = data.description
    } catch {
      // 非 JSON 格式，仅填充代码编辑框
    }
  }
  reader.readAsText(file)
  return false
}

function submitImport() {
  if (!importFormData.value.name.trim()) {
    message.warning('请输入应用名称')
    return
  }
  store.addAppModule(importFormData.value)
  showImportModal.value = false
  message.success('导入成功')
}

// 卡片操作回调
function handleAdd(id: string) {
  store.enableAppModule(id)
  message.success('已添加')
}

function handleRemove(id: string) {
  store.disableAppModule(id)
  message.success('已移除，应用变为未添加状态')
}
</script>

<template>
  <div style="padding: 0;">
    <!-- 面包屑 -->
    <div style="padding: 16px 24px 0; font-size: 14px; color: #8c8c8c;">
      <span>项目应用</span>
      <span style="margin: 0 8px;">/</span>
      <span style="color: #262626;">应用配置</span>
    </div>

    <!-- 搜索栏 -->
    <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none; margin: 16px 24px 0;">
      <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
        <Space wrap :size="12">
          <Input v-model:value="searchKeyword" placeholder="请输入应用名称" style="width: 200px;" allowClear />
          <Button type="primary"><SearchOutlined /> 搜索</Button>
          <Button @click="searchKeyword = ''"><ReloadOutlined /> 重置</Button>
        </Space>
        <Button type="primary" @click="openImport"><ImportOutlined /> 导入应用</Button>
      </Space>
    </Card>

    <!-- 内容区 -->
    <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px; margin: 0 24px 24px;">
      <!-- 统计条 -->
      <div style="padding: 8px 24px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center;">
        <span style="font-size: 13px; color: #8c8c8c;">
          共 {{ filteredApps.length }} 个应用，
          {{ filteredApps.filter(a => a.status === 'enabled').length }} 个已启用
        </span>
      </div>

      <!-- 卡片网格（一行5个） -->
      <div style="padding: 16px 24px; display: flex; flex-wrap: wrap; gap: 16px;">
        <div v-for="app in filteredApps" :key="app.id" style="width: calc((100% - 64px) / 5); min-width: 160px;">
          <AppCard
            :app="app"
            @add="handleAdd"
            @remove="handleRemove"
          />
        </div>

        <!-- 空状态 -->
        <div v-if="filteredApps.length === 0" style="text-align: center; padding: 48px 0; color: #8c8c8c;">
          暂无匹配的应用模块
        </div>
      </div>
    </Card>

    <!-- 导入应用弹窗 -->
    <Modal
      :open="showImportModal"
      title="导入应用"
      @ok="submitImport"
      @cancel="showImportModal = false"
      :destroyOnClose="true"
      width="720px"
    >
      <Form :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
        <Form.Item label="应用名称" required>
          <Input v-model:value="importFormData.name" placeholder="请输入应用名称" />
        </Form.Item>
        <Form.Item label="应用图标">
          <Select v-model:value="importFormData.icon" :options="iconOptions" />
        </Form.Item>
        <Form.Item label="应用描述">
          <Input.TextArea v-model:value="importFormData.description" placeholder="请输入应用描述" :rows="2" />
        </Form.Item>

        <!-- 导入方式：文件导入 / 手动编辑 -->
        <Form.Item label="配置内容">
          <Tabs v-model:activeKey="importTab" size="small">
            <Tabs.TabPane key="file" tab="文件导入">
              <Upload
                :beforeUpload="handleFileUpload"
                :showUploadList="false"
                accept=".json,.yaml,.yml,.txt"
              >
                <Button><UploadOutlined /> 选择文件</Button>
              </Upload>
              <div style="font-size: 12px; color: #8c8c8c; margin-top: 8px;">支持 .json / .yaml / .yml / .txt 格式文件</div>
            </Tabs.TabPane>
            <Tabs.TabPane key="manual" tab="手动编辑">
              <Input.TextArea
                v-model:value="codeContent"
                placeholder="请输入 JSON/YAML 配置内容"
                :rows="8"
                style="font-family: monospace; font-size: 13px;"
              />
            </Tabs.TabPane>
          </Tabs>
        </Form.Item>

        <!-- 代码预览框（文件导入后内容展示） -->
        <Form.Item v-if="importTab === 'file' && codeContent" label="文件内容预览">
          <Input.TextArea
            :value="codeContent"
            readonly
            :rows="6"
            style="font-family: monospace; font-size: 13px; background: #f5f5f5;"
          />
        </Form.Item>
      </Form>
    </Modal>
  </div>
</template>
