<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { Tabs, Table, Button, Tag, Space, Typography, Input, Modal, Row, Col, Card, Tooltip, Select, Radio, Form, Badge } from 'ant-design-vue'
import { PlusOutlined, DeleteOutlined, EditOutlined, CopyOutlined, CheckOutlined, ReloadOutlined, SafetyCertificateOutlined, SettingOutlined, KeyOutlined, DatabaseOutlined, RightOutlined, ExclamationCircleOutlined, SearchOutlined } from '@ant-design/icons-vue'
import AuthEditModal from './components/AuthEditModal.vue'

const router = useRouter()
const store = useAppStore()
const project = computed(() => store.currentProject!)

function goBack() { router.push('/projects') }

const activeKey = ref('overview')
const editName = ref(false); const editDesc = ref(false)
const editNameVal = ref(project.value?.name || ''); const editDescVal = ref(project.value?.description || '')
const copied = ref(false)
function copyKey() { navigator.clipboard.writeText(project.value?.key || ''); copied.value = true; setTimeout(() => copied.value = false, 2000) }

// 编辑弹窗取消时恢复原值
function openEditName() { editNameVal.value = project.value?.name || ''; editName.value = true }
function openEditDesc() { editDescVal.value = project.value?.description || ''; editDesc.value = true }
function cancelEditName() { editNameVal.value = project.value?.name || ''; editName.value = false }
function cancelEditDesc() { editDescVal.value = project.value?.description || ''; editDesc.value = false }

const showAuthModal = ref(false)
const editingAuthId = ref<string | null>(null)
const editForm = ref({ projectName: '', projectKey: '', deployType: 'local' as 'local' | 'cloud', serverId: '', deviceLimit: '', smsTotal: '', authDate: '', endDate: '', licenseKey: '' })

function submitAuth(data: typeof editForm.value) {
  if (editingAuthId.value) store.editAuthProject(editingAuthId.value, data)
  else store.addAuthProject(data)
  showAuthModal.value = false
}

// 移交项目
const showTransferModal = ref(false)
const transferUserId = ref('')
function doTransfer() { showTransferModal.value = false; transferUserId.value = '' }

// 移除项目确认
const showRemoveProjectModal = ref(false)
function doRemoveProject() {
  store.removeProject(project.value!.id)
  showRemoveProjectModal.value = false
  router.push('/projects')
}

// 删除成员确认
const showRemoveMemberModal = ref(false)
const removeMemberTarget = ref<any>(null)
function confirmRemoveMember(m: any) { removeMemberTarget.value = m; showRemoveMemberModal.value = true }
function doRemoveMember() {
  if (removeMemberTarget.value) store.removeMember(removeMemberTarget.value.id)
  showRemoveMemberModal.value = false
  removeMemberTarget.value = null
}

// 更新授权
const showUpdateAuthModal = ref(false)
const updateAuthCode = ref('')
function doUpdateAuth() { showUpdateAuthModal.value = false; updateAuthCode.value = '' }

// 项目成员列表（复用 store 中的响应式数据，跨页共享）
const members = computed(() => store.members)

const memberColumns = [
  { title: '昵称', dataIndex: 'nickname', key: 'nickname' },
  { title: '账号', dataIndex: 'account', key: 'account' },
  { title: '邮箱', dataIndex: 'email', key: 'email' },
  { title: '手机号', dataIndex: 'phone', key: 'phone' },
  { title: '角色', dataIndex: 'roleName', key: 'roleName', width: 120 },
  { title: '关联设备数', dataIndex: 'deviceCount', key: 'deviceCount' },
  { title: '最后访问时间', dataIndex: 'lastAccess', key: 'lastAccess' },
  { title: '操作', key: 'action' },
]

function onMemberDetail(m: any, tab?: string) {
  store.currentMember = m
  store.navigate('member-detail')
  router.push({ path: '/member-detail', query: tab ? { tab } : {} })
}

// ============ 编辑成员弹窗 ============

const showEditMemberModal = ref(false)
const editMemberFormRef = ref()
const editMemberData = ref({
  id: '', nickname: '', account: '', email: '', phone: '', roleId: '', roleName: '',
})

function openEditMember(m: any) {
  if (!m.editable) return
  editMemberData.value = {
    id: m.id, nickname: m.nickname, account: m.account,
    email: m.email, phone: m.phone,
    roleId: m.roleId || '', roleName: m.roleName || '',
  }
  showEditMemberModal.value = true
}

function submitEditMember() {
  editMemberFormRef.value?.validate().then(() => {
    if (!editMemberData.value.nickname.trim()) return message.warning('昵称不能为空')
    // 更新角色名称
    const selectedRole = store.projectRoles.find(r => r.id === editMemberData.value.roleId)
    store.updateMember(editMemberData.value.id, {
      nickname: editMemberData.value.nickname,
      account: editMemberData.value.account,
      email: editMemberData.value.email,
      phone: editMemberData.value.phone,
      roleId: editMemberData.value.roleId,
      roleName: selectedRole?.name ?? '',
    })
    showEditMemberModal.value = false
    message.success('编辑成功')
  }).catch(() => {})
}

import { message } from 'ant-design-vue'

// ============ 关联设备弹窗 ============

const showDeviceModal = ref(false)
const deviceModalMember = ref<any>(null)
const deviceModalSearch = ref('')

// 成员关联的设备列表（使用 store.devices 作为数据源）
const memberDeviceList = computed(() => {
  if (!deviceModalMember.value) return []
  // Mock：根据成员的 deviceCount 取对应数量的设备
  // 实际项目中应通过成员-设备绑定关系查询
  const count = deviceModalMember.value.deviceCount || 0
  return store.devices.slice(0, Math.min(count, store.devices.length))
})

// 搜索过滤后的设备
const filteredMemberDevices = computed(() => {
  let list = memberDeviceList.value
  if (deviceModalSearch.value.trim()) {
    const kw = deviceModalSearch.value.toLowerCase()
    list = list.filter(d =>
      d.name.toLowerCase().includes(kw) || d.product.toLowerCase().includes(kw)
    )
  }
  return list
})

function openDeviceModal(m: any) {
  deviceModalMember.value = m
  deviceModalSearch.value = ''
  showDeviceModal.value = true
}

// 设备状态样式
function statusText(s: string) {
  return s === 'online' ? '在线' : s === 'alert' ? '告警' : '离线'
}

const deviceModalColumns = [
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 180 },
  { title: '所属产品', dataIndex: 'product', key: 'product', width: 160 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '状态', key: 'status', width: 90 },
  { title: '最后上线', dataIndex: 'lastOnline', key: 'lastOnline', width: 170 },
]

// 邀请成员
const showInviteModal = ref(false)
const inviteMethod = ref<'email' | 'phone' | 'username'>('email')
const inviteKeyword = ref('')
const inviteResult = ref<{ nickname: string; account: string; phone: string; email: string } | null>(null)
const inviteRole = ref('')

const inviteMethodOptions = [
  { label: '邮箱', value: 'email' },
  { label: '手机号', value: 'phone' },
  { label: '用户名', value: 'username' },
]

// Mock 用户数据，用于查找匹配
const mockUsers = [
  { nickname: '张工', account: 'zhang.gong', phone: '138****1234', email: 'zhang.gong@iotplatform.com' },
  { nickname: '李明', account: 'li.ming', phone: '139****5678', email: 'li.ming@iotplatform.com' },
  { nickname: '王工程师', account: 'wang.engineer', phone: '137****9012', email: 'wang.eng@iotplatform.com' },
  { nickname: '陈运维', account: 'chen.ops', phone: '135****3456', email: 'chen.ops@iotplatform.com' },
  { nickname: '赵经理', account: 'zhao.manager', phone: '136****7890', email: 'zhao.mgr@iotplatform.com' },
  { nickname: '孙磊', account: 'sun.lei', phone: '159****1234', email: 'sun.lei@iotplatform.com' },
  { nickname: '周杰', account: 'zhou.jie', phone: '177****5678', email: 'zhou.jie@iotplatform.com' },
]

function searchUser() {
  if (!inviteKeyword.value.trim()) return
  const kw = inviteKeyword.value.trim()
  let found: typeof mockUsers[0] | undefined
  if (inviteMethod.value === 'email') {
    found = mockUsers.find(u => u.email.includes(kw))
  } else if (inviteMethod.value === 'phone') {
    found = mockUsers.find(u => u.phone.includes(kw))
  } else {
    found = mockUsers.find(u => u.account.includes(kw))
  }
  inviteResult.value = found ?? null
}

function resetInvite() {
  inviteMethod.value = 'email'
  inviteKeyword.value = ''
  inviteResult.value = null
  inviteRole.value = ''
}

function handleInvite() {
  if (!inviteResult.value || !inviteRole.value) return
  // 找到选中的角色名称
  const selectedRole = store.projectRoles.find(r => r.id === inviteRole.value)
  // 将查找到的用户添加到成员列表
  const u = inviteResult.value
  const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
  store.members.push({
    id: String(Date.now()),
    nickname: u.nickname,
    account: u.account,
    email: u.email,
    phone: u.phone,
    deviceCount: 0,
    lastAccess: now,
    editable: true,
    roleId: inviteRole.value,
    roleName: selectedRole?.name ?? '',
  })
  // 更新项目成员数
  if (store.currentProject) {
    store.updateProject({ memberCount: store.currentProject.memberCount + 1 })
  }
  showInviteModal.value = false
  resetInvite()
}
</script>

<template>
  <div style="padding: 16px 24px 24px;">
    <!-- 顶部模块（白色背景，独立于内容卡片） -->
    <div style="background: #fff; margin: -16px -24px 16px; padding: 16px 24px 24px; border-bottom: 1px solid #f0f0f0;">
    <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 16px;">
      <span>物联网</span><RightOutlined style="font-size: 12px;" />
      <span>项目设置</span>
    </div>
    <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 16px;">
      <Button @click="goBack">返回</Button>
      <Typography.Title :level="3" style="margin: 0;">{{ project?.name }}</Typography.Title>
      <Tag>{{ project?.key }}</Tag>
    </div>
    <Typography.Text type="secondary">
      设备数量：<span style="color: #1677ff; font-weight: 500;">{{ project?.deviceCount }}</span>
      &nbsp;|&nbsp; 成员数量：<span style="color: #1677ff; font-weight: 500;">{{ project?.memberCount }}</span>
    </Typography.Text>

    <Tabs v-model:activeKey="activeKey" style="margin-top: 12px; margin-bottom: -24px;">
      <Tabs.TabPane key="overview" tab="项目概览" />
      <Tabs.TabPane key="members" tab="项目成员" />
      <Tabs.TabPane key="auth" tab="授权" />
    </Tabs>
    </div>

    <!-- 项目概览 -->
    <Card v-if="activeKey === 'overview'" :body-style="{ padding: '24px' }">
      <Space direction="vertical" :size="0" style="max-width: 600px;">
        <div style="display: flex; padding: 12px 0; border-bottom: 1px solid #f5f5f5; align-items: center; gap: 16px;">
          <span style="width: 88px; text-align: right; font-weight: 600;">项目名称</span>
          <Space><span>{{ project?.name }}</span><a @click="openEditName"><EditOutlined /></a></Space>
        </div>
        <div style="display: flex; padding: 12px 0; border-bottom: 1px solid #f5f5f5; align-items: center; gap: 16px;">
          <span style="width: 88px; text-align: right; font-weight: 600;">项目 Key</span>
          <Space>
            <Tag style="font-family: monospace;">{{ project?.key }}</Tag>
            <a @click="copyKey"><component :is="copied ? CheckOutlined : CopyOutlined" /></a>
            <span v-if="copied" style="color: #52c41a; font-size: 12px;">已复制</span>
          </Space>
        </div>
        <div style="display: flex; padding: 12px 0; border-bottom: 1px solid #f5f5f5; align-items: flex-start; gap: 16px;">
          <span style="width: 88px; text-align: right; font-weight: 600; padding-top: 4px;">项目描述</span>
          <Space><span>{{ project?.description || '暂无描述' }}</span><a @click="openEditDesc"><EditOutlined /></a></Space>
        </div>
        <div style="display: flex; padding: 12px 0; border-bottom: 1px solid #f5f5f5; align-items: center; gap: 16px;">
          <span style="width: 88px; text-align: right; font-weight: 600;">创建时间</span><span>{{ project?.createdAt }}</span>
        </div>
        <div style="display: flex; padding: 12px 0; align-items: center; gap: 16px;">
          <span style="width: 88px; text-align: right; font-weight: 600;">修改时间</span><span>{{ project?.updatedAt }}</span>
        </div>
      </Space>
      <div style="margin-top: 24px; padding-top: 24px; border-top: 1px solid #f5f5f5;">
        <Space>
          <Button danger @click="showRemoveProjectModal = true">移除项目</Button>
          <Typography.Text type="secondary">移除后将无法访问该项目，此操作不可恢复</Typography.Text>
        </Space>
      </div>

      <!-- 编辑名称弹窗 -->
      <Modal v-model:open="editName" title="编辑项目名称" @ok="store.updateProject({ name: editNameVal }); editName = false" @cancel="cancelEditName">
        <Input v-model:value="editNameVal" size="large" />
      </Modal>
      <!-- 编辑描述弹窗 -->
      <Modal v-model:open="editDesc" title="编辑项目描述" @ok="store.updateProject({ description: editDescVal }); editDesc = false" @cancel="cancelEditDesc">
        <Input.TextArea v-model:value="editDescVal" :rows="4" />
      </Modal>

      <!-- 移除项目二次确认 -->
      <Modal v-model:open="showRemoveProjectModal" title="" :footer="null" :width="420">
        <div style="text-align: center; padding: 12px 0;">
          <ExclamationCircleOutlined style="font-size: 48px; color: #ff4d4f;" />
          <div style="margin-top: 16px; font-size: 16px; margin-bottom: 8px;">
            确定要移除项目 <b>{{ project?.name }}</b> 吗？
          </div>
          <Typography.Text type="secondary">此操作不可撤销，移除后将无法访问该项目。</Typography.Text>
          <div style="margin-top: 24px; display: flex; gap: 12px; justify-content: center;">
            <Button @click="showRemoveProjectModal = false">取消</Button>
            <Button type="primary" danger @click="doRemoveProject">确认移除</Button>
          </div>
        </div>
      </Modal>
    </Card>

    <!-- 项目成员 -->
    <Card v-if="activeKey === 'members'" :body-style="{ padding: 0 }">
      <div style="padding: 12px 24px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f0f0f0;">
        <Typography.Text type="secondary">共 {{ members.length }} 名成员</Typography.Text>
        <Space>
          <Button @click="showTransferModal = true">移交项目</Button>
          <Button type="primary" @click="resetInvite(); showInviteModal = true"><PlusOutlined /> 邀请成员</Button>
        </Space>
      </div>
      <Table :columns="memberColumns" :data-source="members" row-key="id" size="middle">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'deviceCount'">
            <a style="color: #1677ff; font-weight: 500; cursor: pointer;" @click="openDeviceModal(record)">{{ record.deviceCount }}</a>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space :size="16">
              <Tooltip :title="record.editable ? '编辑' : '暂无权限'">
                <a :style="{ color: record.editable ? '#1677ff' : '#d9d9d9', cursor: record.editable ? 'pointer' : 'not-allowed' }"
                   class="act-icon"
                   @click="openEditMember(record)"><EditOutlined /></a>
              </Tooltip>
              <Tooltip title="移除成员">
                <a style="color: #bfbfbf;" class="act-icon-del" @click="confirmRemoveMember(record)"><DeleteOutlined /></a>
              </Tooltip>
            </Space>
          </template>
        </template>
      </Table>

      <!-- 移交项目弹窗 -->
      <Modal v-model:open="showTransferModal" title="移交项目" :width="480" @ok="doTransfer" @cancel="showTransferModal = false" okText="确定" cancelText="取消">
        <div style="background: #e6f4ff; border: 1px solid #91caff; border-radius: 6px; padding: 10px 16px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
          <ExclamationCircleOutlined style="color: #1677ff;" />
          <Typography.Text style="color: #1677ff;">提示：转交后，您将成为管理员。</Typography.Text>
        </div>
        <div>
          <Typography.Text style="display: block; margin-bottom: 6px;">被移交用户</Typography.Text>
          <Select v-model:value="transferUserId" placeholder="请选择成员" style="width: 100%;" size="large"
            :options="members.map(m => ({ value: m.id, label: `${m.nickname} (${m.account})` }))" />
        </div>
      </Modal>

      <!-- 删除成员确认 -->
      <Modal v-model:open="showRemoveMemberModal" title="移除成员" :width="400" @ok="doRemoveMember" @cancel="showRemoveMemberModal = false" okText="确认移除" cancelText="取消">
        <p>确定要移除成员 <b>{{ removeMemberTarget?.nickname }}</b> 吗？</p>
      </Modal>
    </Card>

    <!-- 授权（项目管理页） -->
    <Card v-if="activeKey === 'auth'" :body-style="{ padding: '24px' }">
      <Row :gutter="[16, 16]" style="margin-bottom: 24px;">
        <Col :span="12" v-for="card in [
          { icon: DatabaseOutlined, label: '设备数量', value: `${project?.deviceCount} 台`, color: '#1677ff', bg: '#e6f4ff' },
          { icon: SettingOutlined, label: '有效期', value: '2026-12-31', color: '#52c41a', bg: '#f6ffed' },
          { icon: KeyOutlined, label: '项目 Key', value: project?.key || '', color: '#fa8c16', bg: '#fff7e6' },
          { icon: SafetyCertificateOutlined, label: '服务器 ID', value: 'SRV-CN-BJ-001', color: '#722ed1', bg: '#f9f0ff' },
        ]" :key="card.label">
          <Card :body-style="{ padding: '20px' }" size="small">
            <Space :size="12" style="margin-bottom: 12px;">
              <div :style="{ width: 36, height: 36, borderRadius: 8, background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }">
                <component :is="card.icon" :style="{ color: card.color }" />
              </div>
              <Typography.Text type="secondary" style="font-size: 13px;">{{ card.label }}</Typography.Text>
            </Space>
            <div style="font-size: 16px; font-weight: 600; font-family: monospace;">{{ card.value }}</div>
          </Card>
        </Col>
      </Row>
      <Button type="primary" @click="showUpdateAuthModal = true"><SafetyCertificateOutlined /> 更新授权</Button>

      <!-- 更新授权弹窗 -->
      <Modal v-model:open="showUpdateAuthModal" title="更新授权" :width="500" @ok="doUpdateAuth" @cancel="showUpdateAuthModal = false" okText="确认更新" cancelText="取消">
        <div>
          <Typography.Text style="display: block; margin-bottom: 6px;">授权码</Typography.Text>
          <Input.TextArea v-model:value="updateAuthCode" :rows="5" placeholder="请输入授权码" style="font-family: monospace;" />
        </div>
      </Modal>
    </Card>

    <AuthEditModal v-model:open="showAuthModal" :form="editForm" :editing-id="editingAuthId" @submit="submitAuth" />

    <!-- 邀请成员弹窗 -->
    <Modal v-model:open="showInviteModal" title="邀请成员" :width="520" wrapClassName="invite-member-modal" @ok="handleInvite" @cancel="resetInvite(); showInviteModal = false" okText="保存" cancelText="取消" :okButtonProps="{ disabled: !inviteResult || !inviteRole }">
      <Space direction="vertical" :size="16" style="width: 100%;">
        <!-- 第一行：单选框选择查找方式 -->
        <div>
          <Typography.Text class="invite-form-label">查找方式</Typography.Text>
          <Radio.Group v-model:value="inviteMethod" size="large" @change="inviteResult = null; inviteKeyword = ''">
            <Radio v-for="m in inviteMethodOptions" :key="m.value" :value="m.value">{{ m.label }}</Radio>
          </Radio.Group>
        </div>
        <!-- 第二行：输入框 + 查找按钮 -->
        <div style="display: flex; gap: 12px;">
          <Input v-model:value="inviteKeyword" size="large" :placeholder="inviteMethod === 'email' ? '请输入邮箱' : inviteMethod === 'phone' ? '请输入手机号' : '请输入用户名'" style="flex: 1;" @pressEnter="searchUser" />
          <Button type="primary" size="large" @click="searchUser">查找</Button>
        </div>
        <!-- 第三行：用户信息展示 -->
        <div v-if="inviteResult" style="background: #fafafa; border: 1px solid #f0f0f0; border-radius: 8px; padding: 16px;">
          <Typography.Text type="secondary" style="font-size: 13px; display: block; margin-bottom: 8px;">用户信息</Typography.Text>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div>
              <Typography.Text type="secondary" style="font-size: 12px;">昵称</Typography.Text>
              <div style="font-size: 15px; font-weight: 500; color: #262626;">{{ inviteResult.nickname }}</div>
            </div>
            <div>
              <Typography.Text type="secondary" style="font-size: 12px;">用户名</Typography.Text>
              <div style="font-size: 15px; font-weight: 500; color: #262626;">{{ inviteResult.account }}</div>
            </div>
            <div>
              <Typography.Text type="secondary" style="font-size: 12px;">手机号</Typography.Text>
              <div style="font-size: 15px; font-weight: 500; color: #262626;">{{ inviteResult.phone }}</div>
            </div>
            <div>
              <Typography.Text type="secondary" style="font-size: 12px;">邮箱</Typography.Text>
              <div style="font-size: 15px; font-weight: 500; color: #262626;">{{ inviteResult.email }}</div>
            </div>
          </div>
        </div>
        <div v-else-if="inviteKeyword && !inviteResult" style="padding: 12px; color: #8c8c8c; text-align: center; background: #fafafa; border-radius: 8px;">
          未找到匹配用户，请检查输入
        </div>
        <!-- 第四行：成员权限 -->
        <div>
          <Typography.Text class="invite-form-label">成员权限 <span style="color:#ff4d4f;">*</span></Typography.Text>
          <Select
            v-model:value="inviteRole"
            size="large"
            style="width: 100%;"
            placeholder="请选择成员权限"
            :options="store.projectRoles.map(r => ({ value: r.id, label: r.name }))"
          />
        </div>
      </Space>
    </Modal>

    <!-- 编辑成员弹窗 -->
    <Modal v-model:open="showEditMemberModal" title="编辑成员" :width="520"
      @ok="submitEditMember" @cancel="showEditMemberModal = false" okText="保存" cancelText="取消" destroyOnClose>
      <Form ref="editMemberFormRef" :model="editMemberData" layout="vertical" style="margin-top: 12px;">
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="nickname" label="昵称" :rules="[{ required: true, message: '请输入昵称' }]">
              <Input v-model:value="editMemberData.nickname" placeholder="请输入昵称" :maxlength="32" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="account" label="账号">
              <Input v-model:value="editMemberData.account" placeholder="请输入账号" :maxlength="32" disabled />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="24">
          <Col :span="12">
            <Form.Item name="email" label="邮箱"
              :rules="[{ pattern: /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/, message: '请输入正确的邮箱格式', trigger: 'blur' }]">
              <Input v-model:value="editMemberData.email" placeholder="请输入邮箱" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item name="phone" label="手机号"
              :rules="[{ pattern: /^1[3456789]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }]">
              <Input v-model:value="editMemberData.phone" placeholder="请输入手机号" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="roleId" label="成员权限">
          <Select v-model:value="editMemberData.roleId" style="width: 100%;"
            placeholder="请选择成员权限"
            :options="store.projectRoles.map(r => ({ value: r.id, label: r.name }))" />
        </Form.Item>
      </Form>
    </Modal>

    <!-- 关联设备弹窗 -->
    <Modal v-model:open="showDeviceModal" :title="`关联设备 - ${deviceModalMember?.nickname || ''}`" :width="800"
      @cancel="showDeviceModal = false" :footer="null" destroyOnClose>
      <div style="margin-bottom: 12px;">
        <Input v-model:value="deviceModalSearch" placeholder="搜索设备名称或产品名称" allowClear>
          <template #suffix><SearchOutlined style="color: #bfbfbf;" /></template>
        </Input>
      </div>
      <Table
        :columns="deviceModalColumns"
        :data-source="filteredMemberDevices" row-key="id" size="middle"
        :pagination="{ pageSize: 10, size: 'small', showTotal: (total: number) => '共 ' + total + ' 台设备' }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a style="color: #1677ff; font-weight: 500;">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'status'">
            <Badge :status="record.status === 'online' ? 'success' : record.status === 'alert' ? 'warning' : 'error'"
              :text="statusText(record.status)" />
          </template>
        </template>
      </Table>
    </Modal>
  </div>
</template>

<style scoped>
:deep(.ant-table-thead > tr > th),
:deep(.ant-table-tbody > tr > td) {
  padding: 8px 24px !important;
}
.act-icon:hover { color: #4096ff !important; }
.act-icon-del:hover { color: #ff4d4f !important; }

/* 邀请成员弹窗字体 */
:global(.invite-member-modal),
:global(.invite-member-modal .ant-modal),
:global(.invite-member-modal .ant-modal-title),
:global(.invite-member-modal .ant-modal-content),
:global(.invite-member-modal .ant-modal-body),
:global(.invite-member-modal .ant-modal-footer),
:global(.invite-member-modal .ant-typography),
:global(.invite-member-modal .ant-input),
:global(.invite-member-modal .ant-radio-button-wrapper),
:global(.invite-member-modal .ant-btn) {
  font-family: Inter, PingFang SC, Microsoft YaHei, sans-serif;
}
.invite-form-label {
  display: block;
  margin-bottom: 6px;
  color: #262626;
  font-family: Inter, PingFang SC, Microsoft YaHei, sans-serif;
  font-size: 15px;
  font-weight: 400;
}
</style>
