<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import {
  ApiOutlined, GlobalOutlined, UserOutlined,
  SearchOutlined, PlusOutlined, EditOutlined,
  DeleteOutlined, RightOutlined, SafetyCertificateOutlined, ClockCircleOutlined,
  DatabaseOutlined, SettingOutlined, LockOutlined, LayoutOutlined,
  HddOutlined, MessageOutlined, SnippetsOutlined,
  UsergroupAddOutlined, DownOutlined, CheckOutlined,
  FileTextOutlined, LogoutOutlined, TeamOutlined, ExclamationCircleOutlined,
  ReloadOutlined, AppstoreOutlined,
} from '@ant-design/icons-vue'
import { Button, Input, Table, Space, Typography, Row, Col, Card, Tag, Layout, Menu, MenuItem, Avatar, Badge, Modal, Select, Switch } from 'ant-design-vue'
import AuthEditModal from './components/AuthEditModal.vue'
import { SYSTEM_SIDEBAR } from '@/constants/sidebar'
import { useClickOutside } from '@/hooks/useClickOutside'
import UserTab from './system/UserTab.vue'
import OrgTab from './system/OrgTab.vue'
import RoleTab from './system/RoleTab.vue'
import PublicProductTab from './system/PublicProductTab.vue'
import PublicProductDetail from './system/PublicProductDetail.vue'
import type { Tenant, TenantProject } from '@/types'

// 图标映射：sidebar 中字符串 icon → 实际组件
const ICON_MAP: Record<string, any> = {
  Settings: SettingOutlined, Users: UsergroupAddOutlined, Lock: LockOutlined,
  Shield: SafetyCertificateOutlined, Layout: LayoutOutlined,
  ScrollText: SnippetsOutlined, Team: TeamOutlined,
  Appstore: AppstoreOutlined,
}

const router = useRouter()
const store = useAppStore()
const activeKey = ref('auth-mgmt')
const rolePermissionActive = ref(false)

// ==================== Auth management ====================
// 搜索：使用 pro-search columns 配置驱动（搜索字段 + 匹配方式 + 关键字）
const authSearchField = ref('projectName')
const authSearchMode = ref<'include' | 'exclude'>('include')
const authSearchKeyword = ref('')

const authSearchFields = [
  { label: '项目名称', value: 'projectName' },
  { label: '项目 Key', value: 'projectKey' },
  { label: '服务器 ID', value: 'serverId' },
]
const showAuthModal = ref(false)
const editingAuthId = ref<string | null>(null)
const editForm = ref({ projectName:'', projectKey:'', deployType:'local' as 'local'|'cloud', serverId:'', deviceLimit:'', smsTotal:'', authDate:'', endDate:'', licenseKey:'' })

// 页面级过滤逻辑（保留现有业务逻辑，将来可迁移至后端查询）
const filteredAuth = computed(() => {
  if (!authSearchKeyword.value.trim()) return store.authProjects
  return store.authProjects.filter(p => {
    const fieldVal = String((p as any)[authSearchField.value] ?? '')
    if (authSearchMode.value === 'include') {
      return fieldVal.includes(authSearchKeyword.value)
    } else {
      return !fieldVal.includes(authSearchKeyword.value)
    }
  })
})
const totalServers = computed(() => new Set(store.authProjects.map(p => p.serverId)).size)
function isExpiringSoon(d:string) { const e = new Date(d); const diff = e.getTime() - Date.now(); return diff > 0 && diff < 30*24*3600*1000 }
function isExpired(d:string) { return new Date(d).getTime() < Date.now() }
const expiringCount = computed(() => store.authProjects.filter(p => isExpiringSoon(p.endDate)).length)
const totalSmsUsed = computed(() => store.authProjects.reduce((s, p) => s + (p.smsUsed ?? 0), 0))
const totalSmsTotal = computed(() => store.authProjects.reduce((s, p) => s + (p.smsTotal ?? 0), 0))
const authCloudCount = computed(() => store.authProjects.filter(p => p.deployType === 'cloud').length)
const authLocalCount = computed(() => store.authProjects.filter(p => p.deployType === 'local').length)

function handleAdd() { editingAuthId.value = null; editForm.value = { projectName:'',projectKey:'',deployType:'local',serverId:'',deviceLimit:'',smsTotal:'',authDate:'',endDate:'',licenseKey:'' }; showAuthModal.value = true }
function handleEdit(p:any) { editingAuthId.value = p.id; editForm.value = { projectName:p.projectName,projectKey:p.projectKey,deployType:p.deployType,serverId:p.serverId,deviceLimit:String(p.deviceLimit),smsTotal:String(p.smsTotal ?? ''),authDate:p.authDate,endDate:p.endDate,licenseKey:p.licenseKey }; showAuthModal.value = true }
function submitAuth(d:any) { if(editingAuthId.value) store.editAuthProject(editingAuthId.value,d); else store.addAuthProject(d); showAuthModal.value = false }

const authCols = [
  { title:'项目名称',dataIndex:'projectName',key:'projectName' },
  { title:'项目 Key',dataIndex:'projectKey',key:'projectKey',width:160 },
  { title:'服务器 ID',dataIndex:'serverId',key:'serverId' },
  { title:'部署方式',dataIndex:'deployType',key:'deployType',width:100 },
  { title:'授权数量',key:'devices',width:120 },
  { title:'短信资源',key:'sms',width:120 },
  { title:'授权日期',dataIndex:'authDate',key:'authDate' },
  { title:'到期时间',dataIndex:'endDate',key:'endDate' },
  { title:'操作',key:'action',width:100 },
]

// ==================== Tenant Management ====================
const tenantSearchField = ref('name')
const tenantSearchMode = ref<'include' | 'exclude'>('include')
const tenantSearchKeyword = ref('')

const tenantSearchFields = [
  { label: '租户名称', value: 'name' },
  { label: '租户ID', value: 'id' },
  { label: '联系人', value: 'contactPerson' },
  { label: '联系电话', value: 'contactPhone' },
  { label: '管理员', value: 'admin' },
  { label: '管理员电话', value: 'adminPhone' },
]
const showTenantModal = ref(false)
const editingTenantId = ref<string | null>(null)
const showProjectModal = ref(false)
const currentTenantProjects = ref<TenantProject[]>([])
const currentTenantName = ref('')
const showDeleteModal = ref(false)
const deletingTenant = ref<Tenant | null>(null)

// 可选管理员列表
const adminOptions = ['张伟', '李明', '王芳', '赵强', '陈丽', '刘洋', '孙磊', '周杰']

const tenantForm = ref({
  name: '', contactPerson: '', contactPhone: '', admin: '', adminPhone: '',
  status: 'enabled' as 'enabled' | 'disabled',
  userCount: 0, maxProjects: 5, deviceCount: 0, onlineDeviceCount: 0,
  diskUsed: 0, diskTotal: 100,
  projectCount: 0, authorizedProjectCount: 0, projects: [] as TenantProject[],
})

const tenantStats = computed(() => {
  const totalTenants = store.tenants.length
  const totalUsers = store.tenants.reduce((s, t) => s + t.userCount, 0)
  const totalProjects = store.tenants.reduce((s, t) => s + t.projectCount, 0)
  const totalAuthorized = store.tenants.reduce((s, t) => s + t.authorizedProjectCount, 0)
  const totalDiskUsed = store.tenants.reduce((s, t) => s + (t.diskUsed ?? 0), 0)
  const totalDiskTotal = store.tenants.reduce((s, t) => s + (t.diskTotal ?? 0), 0)
  return { totalTenants, totalUsers, totalProjects, totalAuthorized, totalDiskUsed, totalDiskTotal }
})

const totalDevices = computed(() => store.tenants.reduce((s, t) => s + (t.deviceCount ?? 0), 0))
const totalOnline = computed(() => store.tenants.reduce((s, t) => s + (t.onlineDeviceCount ?? 0), 0))

const filteredTenants = computed(() => {
  if (!tenantSearchKeyword.value.trim()) return store.tenants
  return store.tenants.filter(t => {
    const fieldVal = String((t as any)[tenantSearchField.value] ?? '')
    if (tenantSearchMode.value === 'include') {
      return fieldVal.includes(tenantSearchKeyword.value)
    } else {
      return !fieldVal.includes(tenantSearchKeyword.value)
    }
  })
})

function handleAddTenant() {
  editingTenantId.value = null
  tenantForm.value = {
    name: '', contactPerson: '', contactPhone: '', admin: '', adminPhone: '',
    status: 'enabled', userCount: 0, maxProjects: 5, deviceCount: 0, onlineDeviceCount: 0,
    diskUsed: 0, diskTotal: 100,
    projectCount: 0, authorizedProjectCount: 0, projects: [],
  }
  showTenantModal.value = true
}

function handleEditTenant(t: any) {
  editingTenantId.value = t.id
  tenantForm.value = {
    name: t.name, contactPerson: t.contactPerson, contactPhone: t.contactPhone,
    admin: t.admin, adminPhone: t.adminPhone ?? '', status: t.status, userCount: t.userCount,
    maxProjects: t.maxProjects ?? 5, deviceCount: t.deviceCount ?? 0, onlineDeviceCount: t.onlineDeviceCount ?? 0,
    diskUsed: t.diskUsed ?? 0, diskTotal: t.diskTotal ?? 100,
    projectCount: t.projectCount, authorizedProjectCount: t.authorizedProjectCount,
    projects: [...t.projects],
  }
  showTenantModal.value = true
}

function submitTenant() {
  if (!tenantForm.value.name.trim()) return
  if (editingTenantId.value) {
    store.editTenant(editingTenantId.value, tenantForm.value)
  } else {
    store.addTenant(tenantForm.value)
  }
  showTenantModal.value = false
}

function handleDeleteTenant(t: any) {
  deletingTenant.value = t
  showDeleteModal.value = true
}

function confirmDeleteTenant() {
  if (deletingTenant.value) {
    store.deleteTenant(deletingTenant.value.id)
    deletingTenant.value = null
  }
  showDeleteModal.value = false
}

function showProjects(t: any) {
  currentTenantProjects.value = t.projects
  currentTenantName.value = t.name
  showProjectModal.value = true
}

const tenantCols = [
  { title: '租户名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '租户ID', dataIndex: 'id', key: 'id', width: 160 },
  { title: '联系人', dataIndex: 'contactPerson', key: 'contactPerson', width: 100 },
  { title: '联系电话', dataIndex: 'contactPhone', key: 'contactPhone', width: 130 },
  { title: '管理员', dataIndex: 'admin', key: 'admin', width: 80 },
  { title: '管理员电话', dataIndex: 'adminPhone', key: 'adminPhone', width: 130 },
  { title: '项目数量', key: 'projectCount', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 170 },
  { title: '操作', key: 'action', width: 180 },
]

const Sider = Layout.Sider; const Content = Layout.Content; const Header = Layout.Header

// ==================== 语言 + 下拉面板 ====================
const lang = ref<'zh'|'en'>('zh')
const showUserMenu = ref(false)
const showLangMenu = ref(false)
const showQrMenu = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)
const langMenuRef = ref<HTMLElement | null>(null)
const qrMenuRef = ref<HTMLElement | null>(null)
useClickOutside(userMenuRef, () => showUserMenu.value = false)
useClickOutside(langMenuRef, () => showLangMenu.value = false)
useClickOutside(qrMenuRef, () => showQrMenu.value = false)
watch(showUserMenu, v => { if (v) { showLangMenu.value = false; showQrMenu.value = false } })
watch(showLangMenu, v => { if (v) { showUserMenu.value = false; showQrMenu.value = false } })
watch(showQrMenu, v => { if (v) { showUserMenu.value = false; showLangMenu.value = false } })

function doLogout() { store.logout(); router.push('/login') }

// 统一的下拉样式
const dropdownPanel = 'position: absolute; top: 100%; margin-top: 4px; right: 0; background: #fff; border-radius: 8px; box-shadow: 0 6px 16px rgba(0,0,0,.12); padding: 4px 0; z-index: 1050;'
const dropdownItem = 'padding: 8px 16px; cursor: pointer; font-size: 14px; display: flex; align-items: center; white-space: nowrap;'
</script>

<template>
  <Layout style="height: 100vh;">
    <!-- ======= Header ======= -->
    <Header style="height: 56px; background: #fff; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; padding: 0 20px; z-index: 10; box-shadow: 0 1px 2px rgba(0,0,0,.03);">
      <div style="width: 240px; display: flex; align-items: center; gap: 12px; flex-shrink: 0; border-right: 1px solid #f0f0f0; height: 100%;">
        <div style="width: 32px; height: 32px; background: #1677ff; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
          <ApiOutlined style="font-size: 18px; color: #fff;" />
        </div>
        <span style="font-size: 18px; font-weight: 700; color: #1677ff;">星纵物联AIOT平台</span>
      </div>
      <nav style="flex: 1; padding: 0 8px; display: flex; height: 100%;">
        <a v-for="item in ['物联网','项目应用','系统管理','人工智能']" :key="item"
          :style="{ padding: '0 20px', height: '100%', display: 'flex', alignItems: 'center', fontSize: 15, fontWeight: 500, borderBottom: item==='系统管理' ? '2px solid #1677ff' : '2px solid transparent', color: item==='系统管理' ? '#1677ff' : '#595959', cursor: 'pointer' }"
          @click="item==='物联网' ? router.push('/projects') : item==='项目应用' ? router.push('/app-config') : null">{{ item }}</a>
      </nav>
      <Space :size="24">
        <!-- 移动端 -->
        <span style="font-size: 15px; color: #595959; cursor: pointer;" @click="showQrMenu = true">移动端</span>
        <div v-if="showQrMenu" style="position: fixed; inset: 0; z-index: 1049;" @click="showQrMenu = false">
          <div :style="dropdownPanel" style="padding: 16px; text-align: center; min-width: 200px;">
            <div style="font-size: 14px; font-weight: 500; margin-bottom: 8px;">扫码下载 App</div>
            <div style="width: 120px; height: 120px; background: #f5f5f5; margin: 0 auto 12px; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #8c8c8c; font-size: 12px;">二维码占位</div>
            <div style="font-size: 14px; font-weight: 500; margin-bottom: 8px;">微信小程序</div>
            <div style="width: 120px; height: 120px; background: #f5f5f5; margin: 0 auto; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #8c8c8c; font-size: 12px;">二维码占位</div>
          </div>
        </div>

        <!-- 语言切换 -->
        <div ref="langMenuRef" style="position: relative;">
          <Space :size="4" style="cursor: pointer; font-size: 15px; color: #595959;" @click="showLangMenu = !showLangMenu">
            <GlobalOutlined /><span>{{ lang === 'zh' ? '中文' : 'English' }}</span><DownOutlined style="font-size: 10px; color: #8c8c8c;" />
          </Space>
          <div v-if="showLangMenu" :style="dropdownPanel">
            <div :style="dropdownItem" style="color: #1677ff;" @click="lang='zh'; showLangMenu = false">中文 <CheckOutlined style="margin-left: 16px;" /></div>
            <div :style="dropdownItem" @click="lang='en'; showLangMenu = false">English <CheckOutlined v-if="lang==='en'" style="margin-left: 16px; color: #1677ff;" /></div>
          </div>
        </div>

        <!-- 头像下拉菜单 -->
        <div ref="userMenuRef" style="position: relative;">
          <Space :size="6" style="cursor: pointer;" @click="showUserMenu = !showUserMenu">
            <Avatar :size="30" style="background: #1677ff;"><template #icon><UserOutlined /></template></Avatar>
            <span style="font-size: 15px; color: #595959;">游客</span><DownOutlined style="font-size: 10px; color: #8c8c8c;" />
          </Space>
          <div v-if="showUserMenu" :style="dropdownPanel" style="min-width: 180px;">
            <div style="padding: 10px 16px; border-bottom: 1px solid #f0f0f0; white-space: nowrap;">
              <div style="font-size: 14px; font-weight: 600;">游客</div>
              <div style="font-size: 12px; color: #8c8c8c;">guest@iotplatform.com</div>
            </div>
            <div :style="dropdownItem" style="color: #262626;" @click="router.push('/personal-center'); showUserMenu = false"><UserOutlined style="margin-right: 8px;" />个人中心</div>
            <div :style="dropdownItem" style="color: #262626;" @click="showUserMenu = false"><FileTextOutlined style="margin-right: 8px;" />文档中心</div>
            <div style="border-top: 1px solid #f0f0f0;" :style="dropdownItem" @click="doLogout()"><LogoutOutlined style="margin-right: 8px;" />退出登录</div>
          </div>
        </div>
      </Space>
    </Header>
    <Layout>
      <Sider width="240" style="background: #fff; border-right: 1px solid #f0f0f0;">
        <Menu :selectedKeys="[activeKey]" mode="inline" :style="{ borderRight: 0 }" @click="({ key }) => activeKey = String(key)">
          <MenuItem v-for="item in SYSTEM_SIDEBAR" :key="item.key">
            <template #icon><component :is="ICON_MAP[item.icon]" /></template>
            <span>{{ item.label }}</span>
          </MenuItem>
        </Menu>
      </Sider>
      <Content style="background: #f0f2f5; overflow-y: auto;">

        <!-- =============== Auth Management =============== -->
        <div v-if="activeKey === 'auth-mgmt'" style="padding: 16px 24px 24px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
            <span>系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">授权管理</span>
          </div>

          <!-- Stats Cards -->
          <Row :gutter="16" style="margin-bottom: 20px;">
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#e6f4ff;display:flex;align-items:center;justify-content:center;"><DatabaseOutlined style="color:#1677ff;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">总项目数 / 服务器数</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ store.authProjects.length }} / {{ totalServers }}</div>
              </Card>
            </Col>
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#f6ffed;display:flex;align-items:center;justify-content:center;"><SafetyCertificateOutlined style="color:#52c41a;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">项目授权数量</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ store.authProjects.length }}<span style="font-size:13px;color:#8c8c8c;"> / 云{{ authCloudCount }} / 本地{{ authLocalCount }}</span></div>
              </Card>
            </Col>
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#f0f5ff;display:flex;align-items:center;justify-content:center;"><MessageOutlined style="color:#2f54eb;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">短信资源</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ totalSmsUsed }} / {{ totalSmsTotal }}</div>
              </Card>
            </Col>
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div :style="{ width:'40px',height:'40px',borderRadius:'8px',background:expiringCount?'#fff2f0':'#fff7e6',display:'flex',alignItems:'center',justifyContent:'center' }">
                    <ClockCircleOutlined :style="{ color:expiringCount?'#ff4d4f':'#fa8c16',fontSize:'18px' }" />
                  </div>
                  <Typography.Text type="secondary" style="font-size:13px;">授权即将到期</Typography.Text>
                </Space>
                <div :style="{ fontSize:'18px',fontWeight:600,color:expiringCount?'#ff4d4f':'#262626' }">{{ expiringCount }} 个</div>
              </Card>
            </Col>
          </Row>

          <!-- Search Bar — JetLinks 对齐：默认 middle 尺寸、统一的搜索栏布局 -->
          <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none;">
            <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
              <Space wrap :size="12">
                <Select v-model:value="authSearchField" style="width: 140px;" :options="authSearchFields" />
                <Select v-model:value="authSearchMode" style="width: 120px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
                <Input v-model:value="authSearchKeyword" placeholder="请输入关键字" style="width: 200px;" />
                <Button type="primary"><SearchOutlined /> 搜索</Button>
                <Button @click="authSearchKeyword=''; authSearchField='projectName'; authSearchMode='include'"><ReloadOutlined /> 重置</Button>
              </Space>
              <Button type="primary" @click="handleAdd"><PlusOutlined /> 新增</Button>
            </Space>
          </Card>

          <!-- Table -->
          <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
            <Table :columns="authCols" :data-source="filteredAuth" row-key="id" :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total:number, range:[number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'devices'">
                  <span style="color:#1677ff;font-weight:500;">{{ record.deviceUsed }}</span>
                  <span style="color:#8c8c8c;"> / {{ record.deviceLimit }}</span>
                </template>
                <template v-else-if="column.key === 'sms'">
                  <span style="color:#1677ff;font-weight:500;">{{ record.smsUsed ?? 0 }}</span>
                  <span style="color:#8c8c8c;"> / {{ record.smsTotal ?? 0 }}</span>
                </template>
                <template v-else-if="column.key === 'deployType'">
                  <Tag :color="record.deployType==='cloud'?'blue':'default'">{{ record.deployType === 'cloud' ? '云平台' : '本地部署' }}</Tag>
                </template>
                <template v-else-if="column.key === 'endDate'">
                  <Tag v-if="isExpired(record.endDate)" color="error">已过期</Tag>
                  <span v-else-if="isExpiringSoon(record.endDate)" style="color: #ff4d4f; font-weight: 500;">{{ record.endDate }}</span>
                  <span v-else>{{ record.endDate }}</span>
                </template>
                <template v-else-if="column.key === 'action'">
                  <Space :size="16">
                    <j-permission-button type="link" style="padding:0" :tooltip="{ title: '编辑' }" @click="handleEdit(record)">
                      <template #icon><EditOutlined /></template>
                    </j-permission-button>
                    <j-permission-button type="link" danger style="padding:0" :tooltip="{ title: '删除' }"
                      :popConfirm="{ title: '确认删除？', onConfirm: () => store.deleteAuthProject(record.id) }">
                      <template #icon><DeleteOutlined /></template>
                    </j-permission-button>
                  </Space>
                </template>
              </template>
            </Table>
          </Card>
        </div>

        <!-- =============== Tenant Management =============== -->
        <div v-if="activeKey === 'tenant-mgmt'" style="padding: 16px 24px 24px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
            <span>系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">租户管理</span>
          </div>

          <!-- Stats Cards -->
          <Row :gutter="16" style="margin-bottom: 20px;">
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#e6f4ff;display:flex;align-items:center;justify-content:center;"><TeamOutlined style="color:#1677ff;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">租户数量 / 用户数量</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ tenantStats.totalTenants }} / {{ tenantStats.totalUsers }}</div>
              </Card>
            </Col>
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#e6f4ff;display:flex;align-items:center;justify-content:center;"><DatabaseOutlined style="color:#1677ff;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">设备总数 / 设备在线数</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ totalDevices }} / {{ totalOnline }}</div>
              </Card>
            </Col>
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#fff7e6;display:flex;align-items:center;justify-content:center;"><SafetyCertificateOutlined style="color:#fa8c16;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">项目总数 / 已授权数量</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ tenantStats.totalProjects }} / {{ tenantStats.totalAuthorized }}</div>
              </Card>
            </Col>
            <Col :span="6">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#f6ffed;display:flex;align-items:center;justify-content:center;"><HddOutlined style="color:#52c41a;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">磁盘资源（GB）</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ tenantStats.totalDiskUsed }} / {{ tenantStats.totalDiskTotal }}</div>
              </Card>
            </Col>
          </Row>

          <!-- Search Bar — JetLinks 对齐 -->
          <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none;">
            <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
              <Space wrap :size="12">
                <Select v-model:value="tenantSearchField" style="width: 140px;" :options="tenantSearchFields" />
                <Select v-model:value="tenantSearchMode" style="width: 120px;" :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]" />
                <Input v-model:value="tenantSearchKeyword" placeholder="请输入关键字" style="width: 200px;" />
                <Button type="primary"><SearchOutlined /> 搜索</Button>
                <Button @click="tenantSearchKeyword=''; tenantSearchField='name'; tenantSearchMode='include'"><ReloadOutlined /> 重置</Button>
              </Space>
              <Button type="primary" @click="handleAddTenant"><PlusOutlined /> 新增租户</Button>
            </Space>
          </Card>

          <!-- Table -->
          <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
            <Table :columns="tenantCols" :data-source="filteredTenants" row-key="id" :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total:number, range:[number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'projectCount'">
                  <a style="color:#1677ff;cursor:pointer;font-weight:500;" @click="showProjects(record)">{{ record.projectCount }} 个</a>
                </template>
                <template v-else-if="column.key === 'status'">
                  <Switch
                    :checked="record.status === 'enabled'"
                    checked-children="启用"
                    un-checked-children="禁用"
                    @change="(_checked: any) => store.toggleTenantStatus(record.id)"
                  />
                </template>
                <template v-else-if="column.key === 'action'">
                  <Space :size="12">
                    <j-permission-button type="link" style="padding:0" :tooltip="{ title: '编辑' }" @click="handleEditTenant(record)">
                      <template #icon><EditOutlined /></template>
                    </j-permission-button>
                    <j-permission-button type="link" danger style="padding:0" :tooltip="{ title: '删除' }"
                      :popConfirm="{ title: `确认删除租户「${record.name}」？`, onConfirm: () => handleDeleteTenant(record) }">
                      <template #icon><DeleteOutlined /></template>
                    </j-permission-button>
                  </Space>
                </template>
              </template>
            </Table>
          </Card>
        </div>

        <!-- 用户管理 -->
        <div v-if="activeKey === 'users'" style="padding: 16px 24px 24px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
            <span>系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">用户管理</span>
          </div>
          <UserTab />
        </div>

        <!-- 组织管理 -->
        <div v-if="activeKey === 'org'" style="padding: 16px 24px 24px; height: calc(100vh - 112px);">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
            <span>系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">组织管理</span>
          </div>
          <OrgTab style="height: calc(100% - 40px);" />
        </div>

        <!-- 角色管理 -->
        <div v-if="activeKey === 'roles'" style="padding: 16px 24px 24px; height: calc(100vh - 112px);">
          <div v-if="!rolePermissionActive" style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
            <span>系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">角色管理</span>
          </div>
          <RoleTab style="height: calc(100% - 40px);" @permission-active="(v: boolean) => rolePermissionActive = v" />
        </div>

        <!-- 公共产品 -->
        <div v-if="activeKey === 'public-products'" style="padding: 16px 24px 24px;">
          <!-- 列表页 -->
          <template v-if="!store.currentPublicProduct">
            <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
              <span>系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">公共产品</span>
            </div>
            <PublicProductTab />
          </template>
          <!-- 产品配置详情页 -->
          <template v-else>
            <PublicProductDetail />
          </template>
        </div>

        <!-- Placeholder -->
        <div v-else style="padding: 32px; text-align: center; color: #8c8c8c; font-size: 16px;">
          {{ SYSTEM_SIDEBAR.find(s => s.key === activeKey)?.label }} 功能开发中
        </div>
      </Content>
    </Layout>

    <AuthEditModal v-model:open="showAuthModal" :form="editForm" :editing-id="editingAuthId" @submit="submitAuth" />

    <!-- 新增/编辑租户弹窗 -->
    <Modal v-model:open="showTenantModal" :title="editingTenantId ? '编辑租户' : '新增租户'" :width="600"
      :maskClosable="false" @ok="submitTenant" @cancel="showTenantModal = false"
      okText="确认" cancelText="取消" destroyOnClose>
      <Space direction="vertical" :size="16" style="width: 100%;">
        <div class="form-section-name">基本信息</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <Typography.Text class="tenant-form-label">租户名称 <span style="color:#ff4d4f;">*</span></Typography.Text>
            <Input v-model:value="tenantForm.name" class="tenant-form-control" placeholder="请输入租户名称" />
          </div>
          <div>
            <Typography.Text class="tenant-form-label">联系人 <span style="color:#ff4d4f;">*</span></Typography.Text>
            <Input v-model:value="tenantForm.contactPerson" class="tenant-form-control" placeholder="请输入联系人" />
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <Typography.Text class="tenant-form-label">联系电话 <span style="color:#ff4d4f;">*</span></Typography.Text>
            <Input v-model:value="tenantForm.contactPhone" class="tenant-form-control" placeholder="请输入联系电话" />
          </div>
          <div>
            <Typography.Text class="tenant-form-label">管理员</Typography.Text>
            <Select v-model:value="tenantForm.admin" class="tenant-form-control" style="width: 100%;" placeholder="请选择管理员">
              <Select.Option v-for="a in adminOptions" :key="a" :value="a">{{ a }}</Select.Option>
            </Select>
          </div>
        </div>
        <div class="form-section-name">配置信息</div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <Typography.Text class="tenant-form-label">用户数量</Typography.Text>
            <Input v-model:value="tenantForm.userCount" class="tenant-form-control" disabled />
          </div>
          <div>
            <Typography.Text class="tenant-form-label">可创建项目数量</Typography.Text>
            <Input v-model:value="tenantForm.maxProjects" class="tenant-form-control" type="number" placeholder="5" />
          </div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <Typography.Text class="tenant-form-label">状态</Typography.Text>
            <Select v-model:value="tenantForm.status" class="tenant-form-control" style="width: 100%;">
              <Select.Option value="enabled">启用</Select.Option>
              <Select.Option value="disabled">禁用</Select.Option>
            </Select>
          </div>
          <div></div>
        </div>
      </Space>
    </Modal>

    <!-- 租户项目列表弹窗 -->
    <Modal v-model:open="showProjectModal" :title="currentTenantName + ' - 项目列表'" :width="650" :footer="null">
      <Table :columns="[
        { title: '项目名称', dataIndex: 'name', key: 'name' },
        { title: '授权数量', key: 'devices', width: 180 },
        { title: '磁盘占用（MB）', dataIndex: 'diskUsage', key: 'diskUsage', width: 150 },
        { title: '授权到期时间', key: 'endDate', width: 140 },
      ]" :data-source="currentTenantProjects" row-key="id" :pagination="false">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'devices'">
            <span style="color:#1677ff;font-weight:500;">{{ record.deviceCount }}</span>
            <span style="color:#8c8c8c;"> / {{ record.authorizedCount }}</span>
          </template>
          <template v-else-if="column.key === 'diskUsage'">
            <span style="color:#595959;">{{ record.diskUsage }} MB</span>
          </template>
          <template v-else-if="column.key === 'endDate'">
            <span v-if="record.endDate" style="color:#595959;">{{ record.endDate }}</span>
            <span v-else style="color:#bfbfbf;">-</span>
          </template>
        </template>
      </Table>
    </Modal>

    <!-- 删除租户确认弹窗 -->
    <Modal v-model:open="showDeleteModal" :width="420" @ok="confirmDeleteTenant" okText="确认删除" cancelText="取消">
      <template #title>
        <div style="display: flex; align-items: center; gap: 10px;">
          <ExclamationCircleOutlined style="color:#fa8c16;font-size:20px;" />
          <span>确认删除</span>
        </div>
      </template>
      <div style="padding: 8px 0;">
        <Typography.Text>确定要删除租户「<span style="font-weight:600;color:#262626;">{{ deletingTenant?.name }}</span>」吗？</Typography.Text>
        <div style="margin-top: 12px;padding:12px;background:#fff2f0;border-radius:6px;border:1px solid #ffccc7;">
          <Typography.Text style="color:#ff4d4f;font-size:13px;">
            <ExclamationCircleOutlined style="margin-right:6px;" />
            删除后，该租户下的所有数据将无法恢复，请谨慎操作。
          </Typography.Text>
        </div>
      </div>
    </Modal>
  </Layout>
</template>

<style scoped>
:deep(.ant-table-thead > tr > th),
:deep(.ant-table-tbody > tr > td) {
  padding: 8px 24px !important;
}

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

.tenant-form-label {
  display: block;
  margin-bottom: 6px;
  color: #262626;
  font-size: 15px;
  font-weight: 400;
}
.tenant-form-control {
  width: 100%;
}
:deep(.ant-table-thead > tr > th) { background: #fafafa; }
</style>
