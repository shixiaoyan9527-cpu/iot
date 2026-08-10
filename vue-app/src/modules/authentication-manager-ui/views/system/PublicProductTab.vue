<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { Button, Input, Table, Space, Tag, Select, Card, Modal, Form, Row, Col, message } from 'ant-design-vue'
import { SearchOutlined, ReloadOutlined, EyeOutlined, DeleteOutlined, ExportOutlined, ImportOutlined, CloudUploadOutlined, CloudDownloadOutlined, AppstoreOutlined, PlusOutlined } from '@ant-design/icons-vue'
import type { PublicProduct } from '@/types'

const store = useAppStore()

// ==================== 搜索 ====================
const searchField = ref('name')
const searchMode = ref<'include' | 'exclude'>('include')
const searchKeyword = ref('')
const searchFields = [
  { label: '产品名称', value: 'name' },
  { label: '厂商', value: 'manufacturer' },
  { label: '产品型号', value: 'model' },
  { label: '产品Key', value: 'productKey' },
]

const filteredProducts = computed(() => {
  if (!searchKeyword.value.trim()) return store.publicProducts
  return store.publicProducts.filter(p => {
    const fieldVal = String((p as any)[searchField.value] ?? '')
    const kw = searchKeyword.value.toLowerCase()
    if (searchMode.value === 'include') return fieldVal.toLowerCase().includes(kw)
    return !fieldVal.toLowerCase().includes(kw)
  })
})

function resetSearch() {
  searchKeyword.value = ''
  searchField.value = 'name'
  searchMode.value = 'include'
}

// ==================== 批量选择 ====================
const selectedRowKeys = ref<string[]>([])

const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: (string | number)[]) => {
    selectedRowKeys.value = keys as string[]
  },
}))

/** 批量删除 */
function handleBatchDelete() {
  if (selectedRowKeys.value.length === 0) {
    message.warning('请先选择要删除的产品')
    return
  }
  Modal.confirm({
    title: '确认删除',
    content: `确认删除选中的 ${selectedRowKeys.value.length} 个公共产品？`,
    okText: '确认',
    cancelText: '取消',
    onOk: () => {
      store.batchDeletePublicProducts(selectedRowKeys.value)
      selectedRowKeys.value = []
      message.success('批量删除成功')
    },
  })
}

// ==================== 详情跳转 ====================
function openDetail(record: PublicProduct) {
  store.enterPublicProduct(record)
}

// ==================== 删除 ====================
function handleDelete(record: PublicProduct) {
  store.deletePublicProduct(record.id)
  // 从选中列表中移除
  selectedRowKeys.value = selectedRowKeys.value.filter(k => k !== record.id)
}

// ==================== 新增弹窗 ====================
const showModal = ref(false)
const saving = ref(false)
const formRef = ref()
const formData = ref({
  name: '',
  manufacturer: '',
  model: '',
})

function openAdd() {
  formData.value = { name: '', manufacturer: '', model: '' }
  showModal.value = true
}

function submitAdd() {
  formRef.value?.validate().then(() => {
    saving.value = true
    store.addPublicProduct({
      name: formData.value.name,
      manufacturer: formData.value.manufacturer,
      model: formData.value.model,
    })
    message.success('新增公共产品成功')
    showModal.value = false
    saving.value = false
  }).catch(() => {
    saving.value = false
  })
}

// ==================== 表格列 ====================
const columns = [
  { title: '产品名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '厂商', dataIndex: 'manufacturer', key: 'manufacturer', width: 140 },
  { title: '产品型号', dataIndex: 'model', key: 'model', width: 160 },
  { title: '产品Key', dataIndex: 'productKey', key: 'productKey', width: 200 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' as const },
]
</script>

<template>
  <div>
    <!-- ========== 搜索栏 ========== -->
    <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none;">
      <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
        <Space wrap :size="12">
          <Select v-model:value="searchField" style="width: 120px;" :options="searchFields" />
          <Select v-model:value="searchMode" style="width: 110px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
          <Input v-model:value="searchKeyword" placeholder="请输入关键字" style="width: 220px;" allowClear
            @pressEnter="() => {}" />
          <Button type="primary"><SearchOutlined /> 搜索</Button>
          <Button @click="resetSearch"><ReloadOutlined /> 重置</Button>
        </Space>
        <Space :size="8">
          <Button type="primary" @click="openAdd"><PlusOutlined /> 新增</Button>
          <!-- 以下5个按钮仅占位显示，暂无实际功能 -->
          <Button><ExportOutlined /> 导出</Button>
          <Button><ImportOutlined /> 导入</Button>
          <Button><CloudUploadOutlined /> 发布到GIT仓库</Button>
          <Button><CloudDownloadOutlined /> 从GIT仓库导入</Button>
          <Button @click="handleBatchDelete"><AppstoreOutlined /> 批量操作</Button>
        </Space>
      </Space>
    </Card>

    <!-- ========== 表格 ========== -->
    <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
      <Table :columns="columns" :data-source="filteredProducts" row-key="id"
        :row-selection="rowSelection"
        :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total: number, range: [number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }"
        :scroll="{ x: 1000 }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a style="color: #1677ff; font-weight: 500; cursor: pointer;" @click="openDetail(record as PublicProduct)">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'productKey'">
            <Tag color="blue" style="font-size: 12px; border-radius: 4px;">{{ record.productKey }}</Tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space :size="16">
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '详情' }" @click="openDetail(record as PublicProduct)">
                <template #icon><EyeOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" danger style="padding:0"
                :tooltip="{ title: '删除' }"
                :popConfirm="{ title: '确认删除该公共产品？', onConfirm: () => handleDelete(record as PublicProduct) }">
                <template #icon><DeleteOutlined /></template>
              </j-permission-button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- ========== 新增公共产品弹窗 ========== -->
    <Modal v-model:open="showModal" title="新增公共产品" :width="520"
      @ok="submitAdd" @cancel="showModal = false"
      :maskClosable="false" :confirmLoading="saving" okText="确认" cancelText="取消" destroyOnClose>
      <Form ref="formRef" :model="formData" layout="vertical">
        <Row :gutter="24">
          <Col :span="24">
            <Form.Item name="name" label="产品名称" :rules="[{ required: true, message: '请输入产品名称' }]">
              <Input v-model:value="formData.name" placeholder="请输入产品名称" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="24">
            <Form.Item name="manufacturer" label="厂商" :rules="[{ required: true, message: '请输入厂商' }]">
              <Input v-model:value="formData.manufacturer" placeholder="请输入厂商" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="24">
            <Form.Item name="model" label="产品型号" :rules="[{ required: true, message: '请输入产品型号' }]">
              <Input v-model:value="formData.model" placeholder="请输入产品型号" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
:deep(.ant-table-thead > tr > th) { background: #fafafa; }
</style>
