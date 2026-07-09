import { createRouter, createWebHashHistory } from 'vue-router'
import LoginPage from '@/modules/authentication-manager-ui/views/LoginPage.vue'
import ProjectsPage from '@/modules/authentication-manager-ui/views/ProjectsPage.vue'
import SystemPage from '@/modules/authentication-manager-ui/views/SystemPage.vue'
import ProjectShell from '@/layouts/ProjectShell.vue'
import DevicesPage from '@/modules/device-manager-ui/views/DevicesPage.vue'
import DeviceDetailPage from '@/modules/device-manager-ui/views/DeviceDetailPage.vue'
import ProjectMgmtPage from '@/modules/authentication-manager-ui/views/ProjectMgmtPage.vue'
import MemberDetailPage from '@/modules/authentication-manager-ui/views/MemberDetailPage.vue'
import PersonalCenterPage from '@/modules/authentication-manager-ui/views/pages/PersonalCenterPage.vue'
import PlaceholderPage from '@/layouts/PlaceholderPage.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: LoginPage },
  { path: '/projects', name: 'projects', component: ProjectsPage },
  { path: '/system', name: 'system', component: SystemPage },
  { path: '/personal-center', name: 'personal-center', component: ProjectShell, children: [{ path: '', component: PersonalCenterPage }] },
  { path: '/devices', name: 'devices', component: ProjectShell, children: [{ path: '', component: DevicesPage }] },
  { path: '/device-detail/:id', name: 'device-detail', component: ProjectShell, children: [{ path: '', component: DeviceDetailPage }] },
  { path: '/project-mgmt', name: 'project-mgmt', component: ProjectShell, children: [{ path: '', component: ProjectMgmtPage }] },
  { path: '/member-detail', name: 'member-detail', component: ProjectShell, children: [{ path: '', component: MemberDetailPage }] },
  // 侧边栏占位页面
  { path: '/products', name: 'products', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '产品管理' } }] },
  { path: '/groups', name: 'groups', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '设备分组' } }] },
  { path: '/ops-overview', name: 'ops-overview', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '运维概览' } }] },
  { path: '/remote-config', name: 'remote-config', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '远程配置' } }] },
  { path: '/firmware', name: 'firmware', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '固件升级' } }] },
  { path: '/alert-records', name: 'alert-records', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '告警记录' } }] },
  { path: '/notify-config', name: 'notify-config', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '通知配置' } }] },
  { path: '/northbound', name: 'northbound', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '北向输出' } }] },
  { path: '/scenes', name: 'scenes', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '场景联动' } }] },
  { path: '/data-flow', name: 'data-flow', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '数据流转' } }] },
  { path: '/data', name: 'data', component: ProjectShell, children: [{ path: '', component: PlaceholderPage, props: { label: '数据采集' } }] },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
