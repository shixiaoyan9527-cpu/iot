<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import {
  ApiOutlined, BellOutlined, GlobalOutlined, UserOutlined,
  SearchOutlined, ReloadOutlined, PlusOutlined, EditOutlined,
  DeleteOutlined, RightOutlined, SafetyCertificateOutlined, ClockCircleOutlined,
  DatabaseOutlined, SettingOutlined, LockOutlined, LayoutOutlined,
  HddOutlined, MessageOutlined, SnippetsOutlined, FileImageOutlined,
  UsergroupAddOutlined, DownOutlined, QrcodeOutlined, CheckOutlined,
  FileTextOutlined, LogoutOutlined,
} from '@ant-design/icons-vue'
import { Button, Input, Table, Space, Typography, Row, Col, Card, Tag, Layout, Menu, MenuItem, Avatar, Badge } from 'ant-design-vue'
import AuthEditModal from './components/AuthEditModal.vue'
import { SYSTEM_SIDEBAR } from '@/constants/sidebar'
import { useClickOutside } from '@/hooks/useClickOutside'

// 图标映射：sidebar 中字符串 icon → 实际组件
const ICON_MAP: Record<string, any> = {
  Settings: SettingOutlined, Users: UsergroupAddOutlined, Lock: LockOutlined,
  Shield: SafetyCertificateOutlined, Layout: LayoutOutlined, HardDrive: HddOutlined,
  MessageSquare: MessageOutlined, ScrollText: SnippetsOutlined, Image: FileImageOutlined,
}

const router = useRouter()
const store = useAppStore()
const activeKey = ref('auth-mgmt')

// Auth management
const authSearchName = ref('')
const authSearchKey = ref('')
const showAuthModal = ref(false)
const editingAuthId = ref<string | null>(null)
const editForm = ref({ projectName:'', projectKey:'', deployType:'local' as 'local'|'cloud', serverId:'', deviceLimit:'', authDate:'', endDate:'', licenseKey:'' })

const filteredAuth = computed(() =>
  store.authProjects.filter(p =>
    (!authSearchName.value || p.projectName.includes(authSearchName.value)) &&
    (!authSearchKey.value || p.projectKey.includes(authSearchKey.value))
  )
)
const totalServers = computed(() => new Set(store.authProjects.map(p => p.serverId)).size)
function isExpiringSoon(d:string) { const e = new Date(d); const diff = e.getTime() - Date.now(); return diff > 0 && diff < 30*24*3600*1000 }
function isExpired(d:string) { return new Date(d).getTime() < Date.now() }
const expiringCount = computed(() => store.authProjects.filter(p => isExpiringSoon(p.endDate)).length)

function handleAdd() { editingAuthId.value = null; editForm.value = { projectName:'',projectKey:'',deployType:'local',serverId:'',deviceLimit:'',authDate:'',endDate:'',licenseKey:'' }; showAuthModal.value = true }
function handleEdit(p:any) { editingAuthId.value = p.id; editForm.value = { projectName:p.projectName,projectKey:p.projectKey,deployType:p.deployType,serverId:p.serverId,deviceLimit:String(p.deviceLimit),authDate:p.authDate,endDate:p.endDate,licenseKey:p.licenseKey }; showAuthModal.value = true }
function submitAuth(d:any) { if(editingAuthId.value) store.editAuthProject(editingAuthId.value,d); else store.addAuthProject(d); showAuthModal.value = false }

const authCols = [
  { title:'项目名称',dataIndex:'projectName',key:'projectName' },
  { title:'项目 Key',dataIndex:'projectKey',key:'projectKey',width:160 },
  { title:'服务器 ID',dataIndex:'serverId',key:'serverId' },
  { title:'部署方式',dataIndex:'deployType',key:'deployType',width:100 },
  { title:'授权数量',key:'devices',width:120 },
  { title:'授权日期',dataIndex:'authDate',key:'authDate' },
  { title:'到期时间',dataIndex:'endDate',key:'endDate' },
  { title:'操作',key:'action',width:100 },
]

const Sider = Layout.Sider; const Content = Layout.Content; const Header = Layout.Header

// 语言 + 下拉面板（与 ProjectShell / ProjectsPage 一致）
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

// ---------- 统一的下拉样式 ----------
const dropdownPanel = 'position: absolute; top: 100%; margin-top: 4px; right: 0; background: #fff; border-radius: 8px; box-shadow: 0 6px 16px rgba(0,0,0,.12); padding: 4px 0; z-index: 1050;'
const dropdownItem = 'padding: 8px 16px; cursor: pointer; font-size: 14px; display: flex; align-items: center; white-space: nowrap;'
</script>

<template>
  <Layout style="height: 100vh;">
    <Header style="height: 56px; background: #fff; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; padding: 0 20px; z-index: 10; box-shadow: 0 1px 2px rgba(0,0,0,.03);">
      <div style="width: 240px; display: flex; align-items: center; gap: 12px; flex-shrink: 0; border-right: 1px solid #f0f0f0; height: 100%;">
        <div style="width: 32px; height: 32px; background: #1677ff; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
          <ApiOutlined style="font-size: 18px; color: #fff;" />
        </div>
        <span style="font-size: 18px; font-weight: 700; color: #1677ff;">星纵物联AIOT平台</span>
      </div>
      <nav style="flex: 1; padding: 0 8px; display: flex; height: 100%;">
        <a v-for="item in ['物联网','系统管理','人工智能']" :key="item"
          :style="{ padding: '0 20px', height: '100%', display: 'flex', alignItems: 'center', fontSize: 15, fontWeight: 500, borderBottom: item==='系统管理' ? '2px solid #1677ff' : '2px solid transparent', color: item==='系统管理' ? '#1677ff' : '#595959', cursor: 'pointer' }"
          @click="item==='物联网' ? router.push('/projects') : null">{{ item }}</a>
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

        <!-- Auth Management -->
        <div v-if="activeKey === 'auth-mgmt'" style="padding: 16px 24px 24px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
            <span>系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">授权管理</span>
          </div>

          <!-- Stats Cards -->
          <Row :gutter="16" style="margin-bottom: 20px;">
            <Col :span="8">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#e6f4ff;display:flex;align-items:center;justify-content:center;"><DatabaseOutlined style="color:#1677ff;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">总项目数 / 服务器数</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ store.authProjects.length }} / {{ totalServers }}</div>
              </Card>
            </Col>
            <Col :span="8">
              <Card :body-style="{ padding: '20px' }" size="small">
                <Space :size="12" style="margin-bottom: 12px;">
                  <div style="width:40px;height:40px;border-radius:8px;background:#f6ffed;display:flex;align-items:center;justify-content:center;"><SafetyCertificateOutlined style="color:#52c41a;font-size:18px;" /></div>
                  <Typography.Text type="secondary" style="font-size:13px;">授权项目数</Typography.Text>
                </Space>
                <div style="font-size:18px;font-weight:600;">{{ store.authProjects.length }} 个</div>
              </Card>
            </Col>
            <Col :span="8">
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

          <!-- Search Bar -->
          <Card :body-style="{ padding: '12px 24px' }" style="border-radius: 8px 8px 0 0; border-bottom: none;">
            <Space wrap :size="12" style="width: 100%; justify-content: space-between;">
              <Space wrap :size="12">
                <Space.Compact>
                  <span style="display: flex; align-items: center; padding: 0 12px; background: #fafafa; border: 1px solid #d9d9d9; border-right: none; border-radius: 6px 0 0 6px; font-size: 14px; color: #595959;">项目名称</span>
                  <Input v-model:value="authSearchName" placeholder="请输入项目名称" style="width: 180px; border-radius: 0;" />
                </Space.Compact>
                <Space.Compact>
                  <span style="display: flex; align-items: center; padding: 0 12px; background: #fafafa; border: 1px solid #d9d9d9; border-right: none; border-radius: 6px 0 0 6px; font-size: 14px; color: #595959;">项目 Key</span>
                  <Input v-model:value="authSearchKey" placeholder="请输入项目 Key" style="width: 180px; border-radius: 0;" />
                </Space.Compact>
                <Button type="primary"><SearchOutlined /> 搜索</Button>
                <Button @click="authSearchName='';authSearchKey=''"><ReloadOutlined /> 重置</Button>
              </Space>
              <Button type="primary" @click="handleAdd"><PlusOutlined /> 新增</Button>
            </Space>
          </Card>

          <!-- Table -->
          <Card :body-style="{ padding: 0 }" style="border-radius: 0 0 8px 8px;">
            <Table :columns="authCols" :data-source="filteredAuth" row-key="id" size="middle" :pagination="{ pageSize: 10, showTotal: (total:number) => '第 1 - ' + total + ' 条 / 共 ' + total + ' 条' }">
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'devices'">
                  <span style="color:#1677ff;font-weight:500;">{{ record.deviceUsed }}</span>
                  <span style="color:#8c8c8c;"> / {{ record.deviceLimit }}</span>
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
                    <a style="color:#bfbfbf;" class="act-icon" @click="handleEdit(record)"><EditOutlined /></a>
                    <a style="color:#bfbfbf;" class="act-icon-del" @click="store.deleteAuthProject(record.id)"><DeleteOutlined /></a>
                  </Space>
                </template>
              </template>
            </Table>
          </Card>
        </div>

        <!-- Placeholder for other pages -->
        <div v-else style="padding: 32px; text-align: center; color: #8c8c8c; font-size: 16px;">
          {{ SYSTEM_SIDEBAR.find(s => s.key === activeKey)?.label }} 功能开发中
        </div>
      </Content>
    </Layout>

    <AuthEditModal v-model:open="showAuthModal" :form="editForm" :editing-id="editingAuthId" @submit="submitAuth" />
  </Layout>
</template>

<style scoped>
:deep(.ant-table-thead > tr > th),
:deep(.ant-table-tbody > tr > td) {
  padding: 8px 24px !important;
}
.act-icon:hover { color: #1677ff !important; }
.act-icon-del:hover { color: #ff4d4f !important; }
</style>
