<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppStore } from '@/stores/app'
import { Button, Input, Table, Space, Tag, Modal, Select, Form, Badge, message, Card, Row, Col } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from '@ant-design/icons-vue'
import type { SystemUser } from '@/types'

const store = useAppStore()

// ==================== 搜索 ====================
const searchField = ref('name')
const searchMode = ref<'include' | 'exclude'>('include')
const searchKeyword = ref('')
const searchFields = [
  { label: '姓名', value: 'name' },
  { label: '用户名', value: 'username' },
  { label: '手机号', value: 'telephone' },
  { label: '邮箱', value: 'email' },
]

const filteredUsers = computed(() => {
  if (!searchKeyword.value.trim()) return store.systemUsers
  return store.systemUsers.filter(u => {
    const fieldVal = String((u as any)[searchField.value] ?? '')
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

// ==================== 弹窗 ====================
const showModal = ref(false)
const editingUser = ref<SystemUser | null>(null)
const modalType = ref<'add' | 'edit'>('add')
const formRef = ref()
const saving = ref(false)

const formData = ref({
  name: '', username: '', password: '', confirmPassword: '',
  telephone: '', email: '', type: 'user',
  roleIdList: [] as string[], orgIdList: [] as string[],
})

// 重置密码
const resetPwdModal = ref(false)
const resetPwdData = ref({ newPassword: '', confirmPassword: '' })
const resetPwdTarget = ref<SystemUser | null>(null)

const dialogTitle = computed(() => modalType.value === 'add' ? '新增用户' : '编辑用户')

function openAddUser() {
  modalType.value = 'add'
  editingUser.value = null
  formData.value = { name: '', username: '', password: '', confirmPassword: '', telephone: '', email: '', type: 'user', roleIdList: [], orgIdList: [] }
  showModal.value = true
}

function openEditUser(user: SystemUser) {
  modalType.value = 'edit'
  editingUser.value = user
  formData.value = {
    name: user.name, username: user.username, password: '', confirmPassword: '',
    telephone: user.telephone, email: user.email, type: user.typeId || 'user',
    roleIdList: user.roleList?.map(r => r.id) || [],
    orgIdList: user.orgList?.map(o => o.id) || [],
  }
  showModal.value = true
}

function openResetPwd(user: SystemUser) {
  resetPwdTarget.value = user
  resetPwdData.value = { newPassword: '', confirmPassword: '' }
  resetPwdModal.value = true
}

function confirmResetPwd() {
  if (!resetPwdData.value.newPassword) return message.warning('请输入新密码')
  if (resetPwdData.value.newPassword !== resetPwdData.value.confirmPassword) return message.error('两次输入密码不一致')
  message.success('密码重置成功')
  resetPwdModal.value = false
}

function submitUser() {
  formRef.value?.validate().then(() => {
    if (!formData.value.name.trim() || !formData.value.username.trim()) return message.warning('请填写必填项')
    if (modalType.value === 'add' && !formData.value.password) return message.warning('请输入密码')
    if (formData.value.password && formData.value.password !== formData.value.confirmPassword) return message.error('两次输入密码不一致')

    saving.value = true
    const data: any = {
      name: formData.value.name, username: formData.value.username,
      telephone: formData.value.telephone, email: formData.value.email,
      type: formData.value.type, typeId: formData.value.type, status: 1 as const,
      roleList: formData.value.roleIdList.map(id => {
        const r = store.roles.find(r => r.id === id)
        return { id, name: r?.name || '' }
      }),
      orgList: formData.value.orgIdList.map(id => {
        const d = store.departments.find(d => d.id === id)
        return { id, name: d?.name || '' }
      }),
    }
    if (editingUser.value) {
      store.editSystemUser(editingUser.value.id, data)
    } else {
      store.addSystemUser(data)
    }
    message.success(modalType.value === 'add' ? '新增用户成功' : '编辑成功')
    showModal.value = false
    saving.value = false
  }).catch(() => { saving.value = false })
}

function handleToggleStatus(user: SystemUser) {
  store.toggleUserStatus(user.id)
  message.success(user.status === 1 ? '已禁用' : '已启用')
}

function handleDeleteUser(user: SystemUser) {
  if (user.status === 1) return message.warning('请先禁用该用户')
  store.deleteSystemUser(user.id)
  message.success('删除成功')
}

// ==================== 表格列 ====================
const columns = [
  { title: '用户名', dataIndex: 'username', key: 'username', width: 130 },
  { title: '姓名', dataIndex: 'name', key: 'name', width: 100 },
  { title: '角色', key: 'roleList', width: 180 },
  { title: '手机号', dataIndex: 'telephone', key: 'telephone', width: 140 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 200, ellipsis: true },
  { title: '状态', key: 'status', width: 90 },
  { title: '操作', key: 'action', width: 160 },
]
</script>

<template>
  <div>
    <!-- ========== Search Bar — JetLinks 对齐 ========== -->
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
        <Button type="primary" @click="openAddUser"><PlusOutlined /> 新增</Button>
      </Space>
    </Card>

    <!-- ========== Table ========== -->
    <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
      <Table :columns="columns" :data-source="filteredUsers" row-key="id"
        :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total: number, range: [number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'username'">
            <Tag color="blue" style="font-size: 12px; border-radius: 4px;">{{ record.username }}</Tag>
          </template>
          <template v-else-if="column.key === 'name'">
            <span style="color: #262626; font-weight: 500;">{{ record.name }}</span>
          </template>
          <template v-else-if="column.key === 'roleList'">
            <span v-if="record.roleList?.length" style="color: #595959;">
              {{ record.roleList.map((r: any) => r.name).join(', ') }}
            </span>
            <span v-else style="color: #bfbfbf;">--</span>
          </template>
          <template v-else-if="column.key === 'status'">
            <Badge :status="record.status === 1 ? 'success' : 'error'"
              :text="record.status === 1 ? '启用' : '禁用'" />
          </template>
          <template v-else-if="column.key === 'action'">
            <Space :size="16">
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '编辑' }" @click="openEditUser(record)">
                <template #icon><EditOutlined /></template>
              </j-permission-button>
              <j-permission-button type="link" style="padding:0" :tooltip="{ title: '重置密码' }" @click="openResetPwd(record)">
                <template #icon><ReloadOutlined /></template>
              </j-permission-button>
              <j-permission-button v-if="record.status !== 1" type="link" danger style="padding:0"
                :tooltip="{ title: '删除' }"
                :popConfirm="{ title: '确认删除该用户？', onConfirm: () => handleDeleteUser(record) }">
                <template #icon><DeleteOutlined /></template>
              </j-permission-button>
              <j-permission-button v-else type="link" disabled style="padding:0;color:#d9d9d9;cursor:not-allowed"
                :tooltip="{ title: '需先禁用' }">
                <template #icon><DeleteOutlined /></template>
              </j-permission-button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- ========== 新增/编辑用户弹窗（对齐 JetLinks EditUserDialog 标准） ========== -->
    <Modal v-model:open="showModal" :title="dialogTitle" :width="675" @ok="submitUser" @cancel="showModal = false"
      :maskClosable="false" :confirmLoading="saving" okText="确认" cancelText="取消" destroyOnClose>
      <Form ref="formRef" :model="formData" layout="vertical">
        <!-- 基本信息分区 -->
        <div class="form-section-name">基本信息</div>
        <Row :gutter="24">
          <Col :span="24">
            <Form.Item name="name" label="姓名" :rules="[{ required: true, message: '请输入姓名' }, { max: 64, message: '最多64个字符' }]">
              <Input v-model:value="formData.name" placeholder="请输入姓名" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="telephone" label="手机号" :rules="[{ pattern: /^1[3456789]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }]">
              <Input v-model:value="formData.telephone" placeholder="请输入手机号" :maxlength="64" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="email" label="邮箱" :rules="[{ pattern: /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/, message: '请输入正确的邮箱', trigger: 'blur' }]">
              <Input v-model:value="formData.email" placeholder="请输入邮箱" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="roleIdList" label="角色">
              <Select v-model:value="formData.roleIdList" mode="multiple" placeholder="请选择角色"
                :options="store.roles.map(r => ({ value: r.id, label: r.name }))" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="orgIdList" label="组织">
              <Select v-model:value="formData.orgIdList" mode="multiple" placeholder="请选择组织"
                :options="store.departments.map(d => ({ value: d.id, label: d.name }))" />
            </Form.Item>
          </Col>
        </Row>

        <!-- 登录设置分区 -->
        <div class="form-section-name">登录设置</div>
        <Row :gutter="24">
          <Col :span="24">
            <Form.Item name="username" label="用户名" :rules="[{ required: true, message: '请输入用户名' }, { max: 64, message: '最多64个字符' }]">
              <Input v-model:value="formData.username" placeholder="请输入用户名" :disabled="modalType === 'edit'" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row v-if="modalType === 'add'" :gutter="24">
          <Col :span="24">
            <Form.Item name="password" label="密码" :rules="[{ required: true, message: '' }, { min: 8, message: '密码至少8位' }]">
              <Input.Password v-model:value="formData.password" placeholder="请输入密码（至少8位）" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row v-if="modalType === 'add'" :gutter="24">
          <Col :span="24">
            <Form.Item name="confirmPassword" label="确认密码" :rules="[{ required: true, message: '' }]">
              <Input.Password v-model:value="formData.confirmPassword" placeholder="请再次输入密码" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>

    <!-- ========== 重置密码弹窗（对齐 JetLinks 标准） ========== -->
    <Modal v-model:open="resetPwdModal" :title="`重置密码 - ${resetPwdTarget?.name}`" :width="675"
      @ok="confirmResetPwd" @cancel="resetPwdModal = false" :maskClosable="false" okText="确认" cancelText="取消">
      <Form layout="vertical">
        <Row :gutter="24">
          <Col :span="24">
            <Form.Item label="新密码" :rules="[{ required: true, message: '' }]">
              <Input.Password v-model:value="resetPwdData.newPassword" placeholder="请输入新密码（至少8位）" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="24">
            <Form.Item label="确认密码" :rules="[{ required: true, message: '' }]">
              <Input.Password v-model:value="resetPwdData.confirmPassword" placeholder="请再次输入新密码" :maxlength="64" />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.form-section-name {
  margin-bottom: 10px;
  font-size: 16px;
}
.form-section-name::before {
  width: 2px;
  background-color: #b8b8b8;
  display: inline-block;
  height: 13px;
  margin-right: 3px;
  content: '';
}
:deep(.ant-table-thead > tr > th) { background: #fafafa; }
</style>
