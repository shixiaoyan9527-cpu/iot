import { createRouter, createWebHashHistory } from 'vue-router'
import LoginPage from '@/modules/authentication-manager-ui/views/LoginPage.vue'
import ProjectsPage from '@/modules/authentication-manager-ui/views/ProjectsPage.vue'
import SystemPage from '@/modules/authentication-manager-ui/views/SystemPage.vue'
import ProjectShell from '@/layouts/ProjectShell.vue'
import DevicesPage from '@/modules/device-manager-ui/views/DevicesPage.vue'
import DeviceDetailPage from '@/modules/device-manager-ui/views/DeviceDetailPage.vue'
import ProductPage from '@/modules/device-manager-ui/views/ProductPage.vue'
import DashboardPage from '@/modules/device-manager-ui/views/DashboardPage.vue'
import ProjectMgmtPage from '@/modules/authentication-manager-ui/views/ProjectMgmtPage.vue'
import MemberDetailPage from '@/modules/authentication-manager-ui/views/MemberDetailPage.vue'
import PersonalCenterPage from '@/modules/authentication-manager-ui/views/pages/PersonalCenterPage.vue'
import ProjectSystemPage from '@/modules/authentication-manager-ui/views/system/ProjectSystemPage.vue'
import PlaceholderPage from '@/layouts/PlaceholderPage.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: LoginPage },
  { path: '/projects', name: 'projects', component: ProjectsPage },
  { path: '/system', name: 'system', component: SystemPage },
  { path: '/personal-center', name: 'personal-center', component: ProjectShell, children: [{ path: '', component: PersonalCenterPage }] },
  { path: '/devices', name: 'devices', component: ProjectShell, children: [{ path: '', component: DevicesPage }] },
  { path: '/device-detail/:id', name: 'device-detail', component: ProjectShell, children: [{ path: '', component: DeviceDetailPage }] },
  { path: '/products', name: 'products', component: ProjectShell, children: [{ path: '', component: ProductPage }] },
  { path: '/dashboard', name: 'dashboard', component: ProjectShell, children: [{ path: '', component: DashboardPage }] },
  { path: '/project-mgmt', name: 'project-mgmt', component: ProjectShell, children: [{ path: '', component: ProjectMgmtPage }] },
  { path: '/project-system', name: 'project-system', component: ProjectShell, children: [{ path: '', component: ProjectSystemPage }] },
  { path: '/member-detail', name: 'member-detail', component: ProjectShell, children: [{ path: '', component: MemberDetailPage }] },
  // 侧边栏占位页面
  { path: '/groups', name: 'groups', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '设备分组' } }] },
  { path: '/product-categories', name: 'product-categories', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '产品分类' } }] },
  { path: '/ops-dashboard', name: 'ops-dashboard', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '运维仪表盘' } }] },
  { path: '/access-gateway', name: 'access-gateway', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '设备接入网关' } }] },
  { path: '/protocol-mgmt', name: 'protocol-mgmt', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '协议管理' } }] },
  { path: '/network-components', name: 'network-components', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '网络组件' } }] },
  { path: '/certificate-mgmt', name: 'certificate-mgmt', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '证书管理' } }] },
  { path: '/plugin-mgmt', name: 'plugin-mgmt', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '插件管理' } }] },
  { path: '/notify-template', name: 'notify-template', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '通知模板' } }] },
  { path: '/alert-dashboard', name: 'alert-dashboard', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '告警仪表盘' } }] },
  { path: '/alert-basic-config', name: 'alert-basic-config', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '告警基础配置' } }] },
  { path: '/alert-config', name: 'alert-config', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '告警配置' } }] },
  { path: '/alert-records', name: 'alert-records', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '告警记录' } }] },
  { path: '/notify-config', name: 'notify-config', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '通知配置' } }] },
  { path: '/scenes', name: 'scenes', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '场景联动' } }] },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
