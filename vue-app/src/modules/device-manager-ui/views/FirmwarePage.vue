<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { Button, Input, Table, Space, Tag, Modal, Form, Select, Card, message, Upload } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined, CloudUploadOutlined } from '@ant-design/icons-vue'
import type { Firmware } from '@/types'

const store = useAppStore()

const searchField = ref('name')
const searchMode = ref<'include' | 'exclude'>('include')
const searchKeyword = ref('')
const filteredFirmwares = computed(() => {
  if (!searchKeyword.value.trim()) return store.firmwares
  const kw = searchKeyword.value.toLowerCase()
  return store.firmwares.filter(f => {
    const fieldVal = String((f as any)[searchField.value] ?? '').toLowerCase()
    if (searchMode.value === 'include') return fieldVal.includes(kw)
    return !fieldVal.includes(kw)
  })
})

// 弹窗
const showModal = ref(false)
const editMode = ref<'add' | 'edit'>('add')
const currentFirmware = ref<Firmware | null>(null)
const formRef = ref()
const formData = ref({
  name: '', version: '', productId: '', productName: '', signMethod: 'MD5', fileSize: '', description: '',
})

const signMethodOptions = ['MD5', 'SHA256', 'SHA1']

function openAdd() {
  editMode.value = 'add'
  currentFirmware.value = null
  formData.value = { name: '', version: '', productId: '', productName: '', signMethod: 'MD5', fileSize: '', description: '' }
  showModal.value = true
}

function openEdit(f: Firmware) {
  editMode.value = 'edit'
  currentFirmware.value = f
  formData.value = {
    name: f.name, version: f.version, productId: f.productId,
    productName: f.productName, signMethod: f.signMethod,
    fileSize: f.fileSize, description: f.description,
  }
  showModal.value = true
}

function submitFirmware() {
  formRef.value?.validate().then(() => {
    if (!formData.value.name.trim()) return message.warning('请输入固件名称')
    if (editMode.value === 'add') {
      store.addFirmware(formData.value)
    } else if (currentFirmware.value) {
      store.editFirmware(currentFirmware.value.id, formData.value)
    }
    showModal.value = false
    message.success(editMode.value === 'add' ? '新增成功' : '编辑成功')
  }).catch(() => {})
}

function handleDelete(f: Firmware) {
  store.deleteFirmware(f.id)
  message.success('删除成功')
}

const columns = [
  { title: '固件名称', dataIndex: 'name', key: 'name', width: 200 },
  { title: '版本号', dataIndex: 'version', key: 'version', width: 100 },
  { title: '所属产品', dataIndex: 'productName', key: 'productName', width: 180 },
  { title: '签名方式', dataIndex: 'signMethod', key: 'signMethod', width: 100 },
  { title: '文件大小', dataIndex: 'fileSize', key: 'fileSize', width: 100 },
  { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' as const },
]
</script>

<template>
  <div>
    <!-- Search Bar — JetLinks 对齐 -->
    <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none;">
      <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
        <Space wrap :size="12">
          <Select v-model:value="searchField" style="width: 130px;" :options="[{ label: '固件名称', value: 'name' }, { label: '版本号', value: 'version' }, { label: '所属产品', value: 'productName' }]" />
          <Select v-model:value="searchMode" style="width: 110px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
          <Input v-model:value="searchKeyword" placeholder="请输入关键字" style="width: 200px;" allowClear />
          <Button type="primary"><SearchOutlined /> 搜索</Button>
          <Button @click="searchKeyword = ''; searchField = 'name'; searchMode = 'include'"><ReloadOutlined /> 重置</Button>
        </Space>
        <Button type="primary" @click="openAdd"><PlusOutlined /> 新增固件</Button>
      </Space>
    </Card>

    <!-- Table -->
    <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
      <Table :columns="columns" :data-source="filteredFirmwares" row-key="id"
        :scroll="{ x: 1100 }" :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total: number, range: [number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a style="color: #1677ff; font-weight: 500;">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'version'">
            <Tag color="processing">v{{ record.version }}</Tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space :size="16">
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '编辑' }" @click="openEdit(record)">
                <template #icon><EditOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" danger style="padding:0"
                :tooltip="{ title: '删除' }"
                :popConfirm="{ title: '确认删除该固件？', onConfirm: () => handleDelete(record) }">
                <template #icon><DeleteOutlined /></template>
              </j-permission-button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- 新增/编辑弹窗 -->
    <Modal v-model:open="showModal" :title="editMode === 'add' ? '新增固件' : '编辑固件'" :width="560"
      @ok="submitFirmware" @cancel="showModal = false" okText="确认" cancelText="取消" destroyOnClose>
      <Form ref="formRef" :model="formData" layout="vertical" style="margin-top: 12px;">
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="name" label="固件名称" :rules="[{ required: true, message: '请输入固件名称' }]">
              <Input v-model:value="formData.name" placeholder="请输入固件名称" :maxlength="64" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="version" label="版本号" :rules="[{ required: true, message: '请输入版本号' }]">
              <Input v-model:value="formData.version" placeholder="请输入版本号（如 1.0.0）" :maxlength="20" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="productId" label="所属产品" :rules="[{ required: true, message: '请选择产品' }]">
              <Select v-model:value="formData.productId" style="width: 100%;" placeholder="请选择产品"
                show-search option-filter-prop="label"
                :options="store.products.filter(p => p.status === 1).map(p => ({ value: p.id, label: p.name }))"
                @change="(val: any) => { const p = store.products.find(x => x.id === val as string); if (p) formData.productName = p.name }" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="signMethod" label="签名方式">
              <Select v-model:value="formData.signMethod" style="width: 100%;"
                :options="signMethodOptions.map(o => ({ value: o, label: o }))" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="file" label="固件文件">
          <Upload :before-upload="() => false" :max-count="1">
            <Button><CloudUploadOutlined /> 选择文件上传</Button>
          </Upload>
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea v-model:value="formData.description" placeholder="请输入固件描述" :rows="3" :maxlength="200" />
        </Form.Item>
      </Form>
    </Modal>
  </div>
</template>
