<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAppStore } from '@/stores/app'
import {
  ApiOutlined, BellOutlined, GlobalOutlined, UserOutlined,
  MenuFoldOutlined, MenuUnfoldOutlined, FolderOutlined, HomeOutlined, DatabaseOutlined,
  InfoCircleOutlined, ArrowRightOutlined, BranchesOutlined, WifiOutlined,
  ControlOutlined, ThunderboltOutlined, CheckOutlined, DownOutlined,
  QrcodeOutlined, FileTextOutlined, LogoutOutlined, PlusOutlined,
  SafetyCertificateOutlined, AppstoreOutlined,
} from '@ant-design/icons-vue'
import { Layout, Menu, MenuItem, SubMenu, Button, Space, Avatar, Tooltip, Badge, message } from 'ant-design-vue'
import { useClickOutside } from '@/hooks/useClickOutside'
import { DEVICE_SIDEBAR } from '@/constants/sidebar'
import type { SidebarEntry } from '@/types'

const router = useRouter()
const route = useRoute()
const store = useAppStore()
const collapsed = ref(false)

// 菜单点击路由映射
const menuRouteMap: Record<string, string> = {
  home: '/dashboard',
  dashboard: '/dashboard',
  devices: '/devices',
  products: '/products',
  groups: '/groups',
  'product-categories': '/product-categories',
  'ops-dashboard': '/ops-dashboard',
  'access-gateway': '/access-gateway',
  'protocol-mgmt': '/protocol-mgmt',
  'network-components': '/network-components',
  'certificate-mgmt': '/certificate-mgmt',
  'plugin-mgmt': '/plugin-mgmt',
  'notify-config': '/notify-config',
  'notify-template': '/notify-template',
  'alert-dashboard': '/alert-dashboard',
  'alert-basic-config': '/alert-basic-config',
  'alert-config': '/alert-config',
  'alert-records': '/alert-records',
  scenes: '/scenes',
  'project-mgmt': '/project-mgmt',
}

function onMenuClick({ key }: { key: string }) {
  const path = menuRouteMap[key]
  if (path) router.push(path)
}

// 图标映射：sidebar 常量中字符串 → 实际 Ant Design 图标组件
const MENU_ICON_MAP: Record<string, any> = {
  Home: HomeOutlined,
  Database: DatabaseOutlined,
  Dashboard: ControlOutlined,
  Folder: FolderOutlined,
  Appstore: AppstoreOutlined,
  Store: AppstoreOutlined,
  Thunderbolt: ThunderboltOutlined,
  CloudServer: WifiOutlined,
  FileText: FileTextOutlined,
  Global: GlobalOutlined,
  SafetyCertificate: SafetyCertificateOutlined,
  AppstoreAdd: PlusOutlined,
  Bell: BellOutlined,
  AlertTriangle: InfoCircleOutlined,
  Setting: ControlOutlined,
  Control: ControlOutlined,
  GitBranch: BranchesOutlined,
  SlidersHorizontal: ControlOutlined,
}

// 项目级 tab 配置及路由映射
const projectTabs = [
  { label: '物联网', routes: ['/devices', '/products', '/dashboard', '/device-detail', '/groups', '/product-categories', '/ops-dashboard', '/access-gateway', '/protocol-mgmt', '/network-components', '/certificate-mgmt', '/plugin-mgmt', '/notify-config', '/notify-template', '/alert-dashboard', '/alert-basic-config', '/alert-config', '/alert-records', '/scenes'] },
  { label: '系统管理', routes: ['/project-mgmt', '/project-system', '/member-detail'] },
  { label: '人工智能', routes: [] },
]

// 根据当前路由动态判断激活的 tab
const activeTabKey = computed(() => {
  const path = route.path
  for (const tab of projectTabs) {
    if (tab.routes.some(r => path.startsWith(r))) return tab.label
  }
  return '物联网'
})

function handleTabClick(label: string) {
  if (label === '物联网') router.push('/devices')
  else if (label === '系统管理') router.push('/project-system')
  else if (label === '人工智能') message.info('人工智能功能开发中')
}

// 项目切换器
const showSwitcher = ref(false)
const switcherRef = ref<HTMLElement | null>(null)
useClickOutside(switcherRef, () => showSwitcher.value = false)
function switchProject(p: any) { store.enterProject(p); showSwitcher.value = false; router.push('/devices') }

const lang = ref<'zh'|'en'>('zh')

// 下拉面板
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

// ---------- 与项目列表页完全相同的下拉样式 ----------
const dropdownPanel = 'position: absolute; top: 100%; margin-top: 4px; right: 0; background: #fff; border-radius: 8px; box-shadow: 0 6px 16px rgba(0,0,0,.12); padding: 4px 0; z-index: 1050;'
const dropdownItem = 'padding: 8px 16px; cursor: pointer; font-size: 14px; display: flex; align-items: center; white-space: nowrap;'
</script>

<template>
  <Layout style="height: 100vh; overflow: hidden;">
    <Layout.Header style="height: 56px; background: #fff; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; padding: 0 20px; z-index: 10; box-shadow: 0 1px 2px rgba(0,0,0,.03);">
      <div :style="{ width: collapsed ? '64px' : '240px', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0, borderRight: '1px solid #f0f0f0', height: '100%', justifyContent: collapsed ? 'center' : 'flex-start', transition: 'width 0.2s' }">
        <div style="width: 32px; height: 32px; background: #1677ff; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <ApiOutlined style="font-size: 18px; color: #fff;" />
        </div>
        <span v-if="!collapsed" style="font-size: 18px; font-weight: 700; color: #1677ff;">星纵物联AIOT平台</span>
      </div>
      <nav style="flex: 1; padding: 0 8px; display: flex; height: 100%;">
        <a v-for="tab in projectTabs" :key="tab.label"
          :style="{ padding: '0 20px', height: '100%', display: 'flex', alignItems: 'center', fontSize: 15, fontWeight: 500, borderBottom: activeTabKey===tab.label ? '2px solid #1677ff' : '2px solid transparent', color: activeTabKey===tab.label ? '#1677ff' : '#595959', cursor: 'pointer' }"
          @click="handleTabClick(tab.label)">{{ tab.label }}</a>
      </nav>
      <Space :size="24">
        <!-- 告警 -->
        <Badge :count="5" :offset="[-2, 2]"><BellOutlined style="font-size: 18px; color: #595959; cursor: pointer;" /></Badge>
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
            <div style="border-top: 1px solid #f0f0f0;" :style="dropdownItem" @click="doLogout()">退出登录</div>
          </div>
        </div>
      </Space>
    </Layout.Header>
    <Layout>
      <Layout.Sider :width="collapsed ? 64 : 240" style="background: #fff; border-right: 1px solid #f0f0f0; transition: width 0.2s; display: flex; flex-direction: column; height: calc(100vh - 56px);">
        <div style="flex: 1; overflow-y: auto; overflow-x: hidden;">
        <div ref="switcherRef" style="position: relative;">
          <div style="padding: 16px 20px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; gap: 12px; cursor: pointer;" @click="showSwitcher = !showSwitcher"
            :style="{ justifyContent: collapsed ? 'center' : 'flex-start', padding: collapsed ? '16px 0' : '16px 20px' }">
            <div style="width: 36px; height: 36px; background: #1677ff; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <FolderOutlined style="color: #fff; font-size: 16px;" />
            </div>
            <div v-if="!collapsed" style="min-width: 0; flex: 1;">
              <div style="font-size: 15px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ store.currentProject?.name }}</div>
              <div style="font-size: 11px; color: #8c8c8c; font-family: monospace; overflow: hidden; text-overflow: ellipsis;">{{ store.currentProject?.key }}</div>
            </div>
            <DownOutlined v-if="!collapsed" style="font-size: 12px; color: #8c8c8c; flex-shrink: 0;" />
          </div>
          <div v-if="showSwitcher" style="position: absolute; top: 100%; left: 0; right: 0; background: #fff; box-shadow: 0 6px 16px rgba(0,0,0,.12); z-index: 1050; border-radius: 0 0 8px 8px; max-height: 320px; overflow-y: auto;">
            <div v-for="p in store.projects" :key="p.id"
              style="padding: 10px 20px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; font-size: 14px;"
              :style="{ background: p.id === store.currentProject?.id ? '#e6f4ff' : 'transparent', color: p.id === store.currentProject?.id ? '#1677ff' : '#262626' }"
              @click="switchProject(p)">
              <div><div style="font-weight: 600;">{{ p.name }}</div><div style="font-size: 11px; color: #8c8c8c; font-family: monospace;">{{ p.key }}</div></div>
              <CheckOutlined v-if="p.id === store.currentProject?.id" style="color: #1677ff;" />
            </div>
            <div style="border-top: 1px solid #f0f0f0; padding: 10px 20px; cursor: pointer; color: #1677ff; font-size: 14px;" @click="router.push('/projects'); showSwitcher = false">所有项目</div>
          </div>
        </div>
        <Menu mode="inline" :style="{ borderRight: 0 }" :inlineCollapsed="collapsed" :defaultSelectedKeys="['dashboard']" :defaultOpenKeys="['device-mgmt']" @click="onMenuClick">
          <template v-for="entry in DEVICE_SIDEBAR" :key="entry.key">
            <MenuItem v-if="entry.type === 'item'" :key="entry.key">
              <component :is="MENU_ICON_MAP[entry.icon]" />
              <span>{{ entry.label }}</span>
            </MenuItem>
            <SubMenu v-else :key="entry.key" :title="entry.label">
              <template #icon><component :is="MENU_ICON_MAP[entry.icon]" /></template>
              <MenuItem v-for="child in entry.children" :key="child.key">
                <component :is="MENU_ICON_MAP[child.icon]" />
                <span>{{ child.label }}</span>
              </MenuItem>
            </SubMenu>
          </template>
        </Menu>
        </div>
        <div style="border-top: 1px solid #f0f0f0; padding: 12px 16px; text-align: center; flex-shrink: 0;">
          <Tooltip :title="collapsed ? '展开菜单' : '收起菜单'">
            <Button type="text" block style="color: #8c8c8c; font-size: 16px;" @click="collapsed = !collapsed">
              <component :is="collapsed ? MenuUnfoldOutlined : MenuFoldOutlined" />
              <span v-if="!collapsed" style="margin-left: 8px;">收起菜单</span>
            </Button>
          </Tooltip>
        </div>
      </Layout.Sider>
      <Layout.Content style="background: #f0f2f5; overflow-y: auto;">
        <router-view />
      </Layout.Content>
    </Layout>
  </Layout>
</template>
