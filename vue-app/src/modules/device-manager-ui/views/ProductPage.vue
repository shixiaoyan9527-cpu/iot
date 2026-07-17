<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { Button, Input, Table, Space, Tag, Modal, Form, Select, Row, Col, Card, message } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, StopOutlined, CopyOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined, DownloadOutlined, AppstoreOutlined, UnorderedListOutlined, UploadOutlined } from '@ant-design/icons-vue'
import type { Product } from '@/types'

const store = useAppStore()

// 视图模式
const viewMode = ref<'table' | 'card'>('table')

// 搜索
const searchField = ref('name')
const searchMode = ref<'include' | 'exclude'>('include')
const searchKeyword = ref('')
const searchFields = [
  { label: '产品名称', value: 'name' },
  { label: '产品ID', value: 'id' },
  { label: '设备类型', value: 'deviceType' },
  { label: '接入方式', value: 'accessType' },
]

const filteredProducts = computed(() => {
  if (!searchKeyword.value.trim()) return store.products
  return store.products.filter(p => {
    const fieldVal = String((p as any)[searchField.value] ?? '').toLowerCase()
    if (searchMode.value === 'include') return fieldVal.includes(searchKeyword.value.toLowerCase())
    return !fieldVal.includes(searchKeyword.value.toLowerCase())
  })
})

// 弹窗
const showModal = ref(false)
const editMode = ref<'add' | 'edit'>('add')
const currentProduct = ref<Product | null>(null)
const formRef = ref()
const formData = ref({
  name: '', id: '', description: '', accessType: 'MQTT', deviceType: '传感器', categoryName: '',
})

const accessTypeOptions = ['MQTT', 'HTTP', 'CoAP', 'Modbus', 'LwM2M', 'TCP']
const deviceTypeOptions = ['传感器', '检测仪', '计量仪', '网关', '控制器', '视频', '报警器']

function openAdd() {
  editMode.value = 'add'
  currentProduct.value = null
  formData.value = { name: '', id: '', description: '', accessType: 'MQTT', deviceType: '传感器', categoryName: '' }
  showModal.value = true
}

function openEdit(p: Product) {
  editMode.value = 'edit'
  currentProduct.value = p
  formData.value = {
    name: p.name, id: p.id, description: p.description,
    accessType: p.accessType, deviceType: p.deviceType, categoryName: p.categoryName || '',
  }
  showModal.value = true
}

function submitProduct() {
  formRef.value?.validate().then(() => {
    if (!formData.value.name.trim()) return message.warning('请输入产品名称')
    if (editMode.value === 'add') {
      store.addProduct(formData.value)
    } else if (currentProduct.value) {
      store.editProduct(currentProduct.value.id, formData.value)
    }
    showModal.value = false
    message.success(editMode.value === 'add' ? '新增成功' : '编辑成功')
  }).catch(() => {})
}

function handleDelete(p: Product) {
  store.deleteProduct(p.id)
  message.success('删除成功')
}

function handleToggleStatus(p: Product) {
  store.toggleProductStatus(p.id)
  message.success(p.status === 1 ? '已禁用' : '已启用')
}

// 表格列
const columns = [
  { title: '产品ID', dataIndex: 'id', key: 'id', width: 160 },
  { title: '产品名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '设备类型', dataIndex: 'deviceType', key: 'deviceType', width: 100 },
  { title: '接入方式', dataIndex: 'accessType', key: 'accessType', width: 100 },
  { title: '设备数量', dataIndex: 'deviceCount', key: 'deviceCount', width: 100 },
  { title: '状态', key: 'status', width: 80 },
  { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' as const },
]

const statusStyle = (status: number) => ({
  display: 'inline-flex', alignItems: 'center', gap: '6px',
  padding: '2px 10px', borderRadius: '4px',
  color: status === 1 ? '#52c41a' : '#ff4d4f',
  background: status === 1 ? '#f6ffed' : '#fff2f0',
  border: `1px solid ${status === 1 ? '#b7eb8f' : '#ffccc7'}`,
  fontSize: '13px',
})
</script>

<template>
  <div>
    <!-- Search Bar — JetLinks 对齐 -->
    <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none;">
      <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
        <Space wrap :size="12">
          <Select v-model:value="searchField" style="width: 130px;" :options="searchFields" />
          <Select v-model:value="searchMode" style="width: 110px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
          <Input v-model:value="searchKeyword" placeholder="请输入关键字" style="width: 200px;" allowClear />
          <Button type="primary"><SearchOutlined /> 搜索</Button>
          <Button @click="searchKeyword = ''; searchField = 'name'; searchMode = 'include'"><ReloadOutlined /> 重置</Button>
        </Space>
        <Space wrap :size="8">
          <Button type="primary" @click="openAdd"><PlusOutlined /> 新增产品</Button>
          <Button><UploadOutlined /> 导入</Button>
          <Button><DownloadOutlined /> 导出</Button>
        </Space>
      </Space>
    </Card>

    <!-- 内容区 -->
    <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
      <!-- 工具栏 -->
      <div style="padding: 8px 24px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; gap: 8px;">
        <span style="font-size: 13px; color: #8c8c8c;">共 {{ filteredProducts.length }} 个产品</span>
        <div style="flex: 1;" />
        <Space.Compact>
          <Button size="small" :type="viewMode === 'table' ? 'primary' : 'default'" @click="viewMode = 'table'"><UnorderedListOutlined /></Button>
          <Button size="small" :type="viewMode === 'card' ? 'primary' : 'default'" @click="viewMode = 'card'"><AppstoreOutlined /></Button>
        </Space.Compact>
      </div>

      <!-- 卡片模式 -->
      <div v-if="viewMode === 'card'" style="padding: 16px 24px;">
        <Row :gutter="[16, 16]">
          <Col v-for="p in filteredProducts" :key="p.id" :xs="24" :sm="12" :md="8" :lg="6">
            <Card size="small" hoverable :body-style="{ padding: '16px' }">
              <div style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px;">
                <div :style="{ width: 48, height: 48, borderRadius: 8, background: p.status === 1 ? '#e6f4ff' : '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }">
                  📦
                </div>
                <div style="flex: 1; min-width: 0;">
                  <div style="font-weight: 600; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ p.name }}</div>
                  <div style="font-size: 12px; color: #8c8c8c;">{{ p.id }}</div>
                </div>
              </div>
              <div style="margin-bottom: 12px;">
                <Space :size="4" wrap>
                  <Tag :color="p.status === 1 ? 'green' : 'error'">{{ p.status === 1 ? '启用' : '禁用' }}</Tag>
                  <Tag color="blue">{{ p.accessType }}</Tag>
                  <Tag>{{ p.deviceType }}</Tag>
                </Space>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 13px; color: #8c8c8c;">{{ p.deviceCount }} 台设备</span>
                <Space :size="8">
                  <j-permission-button type="link" style="padding:0" :tooltip="{ title: '编辑' }" @click="openEdit(p)">
                    <template #icon><EditOutlined /></template>
                  </j-permission-button>
                  <j-permission-button type="link" style="padding:0" :tooltip="{ title: '复制' }">
                    <template #icon><CopyOutlined /></template>
                  </j-permission-button>
                  <j-permission-button type="link" style="padding:0"
                    :tooltip="{ title: p.status === 1 ? '禁用' : '启用' }"
                    :popConfirm="{ title: `确认${p.status === 1 ? '禁用' : '启用'}该产品？`, onConfirm: () => handleToggleStatus(p) }">
                    <template #icon><StopOutlined /></template>
                  </j-permission-button>
                  <j-permission-button type="link" danger style="padding:0"
                    :tooltip="{ title: '删除' }"
                    :popConfirm="{ title: '确认删除该产品？', onConfirm: () => handleDelete(p) }">
                    <template #icon><DeleteOutlined /></template>
                  </j-permission-button>
                </Space>
              </div>
            </Card>
          </Col>
        </Row>
      </div>

      <!-- 表格模式 -->
      <Table v-else :columns="columns" :data-source="filteredProducts" row-key="id"
        :scroll="{ x: 1200 }" :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total: number, range: [number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a style="color: #1677ff; font-weight: 500;">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'accessType'">
            <Tag color="blue">{{ record.accessType }}</Tag>
          </template>
          <template v-else-if="column.key === 'deviceType'">
            <Tag>{{ record.deviceType }}</Tag>
          </template>
          <template v-else-if="column.key === 'deviceCount'">
            <a style="color: #1677ff; font-weight: 500;">{{ record.deviceCount }} 台</a>
          </template>
          <template v-else-if="column.key === 'status'">
            <span :style="statusStyle(record.status)">
              <span :style="{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: record.status === 1 ? '#52c41a' : '#ff4d4f' }"></span>
              {{ record.status === 1 ? '启用' : '禁用' }}
            </span>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space :size="8">
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '编辑' }" @click="openEdit(record)">
                <template #icon><EditOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '复制' }">
                <template #icon><CopyOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" style="padding:0"
                :tooltip="{ title: record.status === 1 ? '禁用' : '启用' }"
                :popConfirm="{ title: `确认${record.status === 1 ? '禁用' : '启用'}该产品？`, onConfirm: () => handleToggleStatus(record) }">
                <template #icon><StopOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" danger style="padding:0"
                :tooltip="{ title: '删除' }"
                :popConfirm="{ title: '确认删除该产品？', onConfirm: () => handleDelete(record) }">
                <template #icon><DeleteOutlined /></template>
              </j-permission-button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- 新增/编辑弹窗 -->
    <Modal v-model:open="showModal" :title="editMode === 'add' ? '新增产品' : '编辑产品'" :width="560"
      @ok="submitProduct" @cancel="showModal = false" okText="确认" cancelText="取消" destroyOnClose>
      <Form ref="formRef" :model="formData" layout="vertical" style="margin-top: 12px;">
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="id" label="产品ID" :rules="[{ required: true, message: '请输入产品ID' }]">
              <Input v-model:value="formData.id" placeholder="请输入产品ID" :disabled="editMode === 'edit'" :maxlength="64" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="name" label="产品名称" :rules="[{ required: true, message: '请输入产品名称' }]">
              <Input v-model:value="formData.name" placeholder="请输入产品名称" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="accessType" label="接入方式">
              <Select v-model:value="formData.accessType" style="width: 100%;"
                :options="accessTypeOptions.map(o => ({ value: o, label: o }))" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="deviceType" label="设备类型">
              <Select v-model:value="formData.deviceType" style="width: 100%;"
                :options="deviceTypeOptions.map(o => ({ value: o, label: o }))" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="description" label="描述">
          <Input.TextArea v-model:value="formData.description" placeholder="请输入产品描述" :rows="3" :maxlength="200" />
        </Form.Item>
      </Form>
    </Modal>
  </div>
</template>
