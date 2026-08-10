import type { SidebarEntry } from '@/types'

export const DEVICE_SIDEBAR: SidebarEntry[] = [
  { type: "item", icon: "Home", label: "首页", key: "home" },
  { type: "group", icon: "Database", label: "设备管理", key: "device-mgmt", children: [
    { type: "item", icon: "Dashboard", label: "仪表盘", key: "dashboard" },
    { type: "item", icon: "Folder", label: "产品", key: "products" },
    { type: "item", icon: "Database", label: "设备", key: "devices" },
    { type: "item", icon: "Appstore", label: "产品分类", key: "product-categories" },
    { type: "item", icon: "Store", label: "设备分组", key: "groups" },
  ]},
  { type: "group", icon: "Thunderbolt", label: "运维管理", key: "ops", children: [
    { type: "item", icon: "Dashboard", label: "仪表盘", key: "ops-dashboard" },
    { type: "item", icon: "CloudServer", label: "设备接入网关", key: "access-gateway" },
    { type: "item", icon: "FileText", label: "协议管理", key: "protocol-mgmt" },
    { type: "item", icon: "Global", label: "网络组件", key: "network-components" },
    { type: "item", icon: "SafetyCertificate", label: "证书管理", key: "certificate-mgmt" },
    { type: "item", icon: "AppstoreAdd", label: "插件管理", key: "plugin-mgmt" },
  ]},
  { type: "group", icon: "Bell", label: "通知管理", key: "notify", children: [
    { type: "item", icon: "Bell", label: "通知配置", key: "notify-config" },
    { type: "item", icon: "FileText", label: "通知模板", key: "notify-template" },
  ]},
  { type: "group", icon: "AlertTriangle", label: "告警中心", key: "alerts", children: [
    { type: "item", icon: "Dashboard", label: "仪表盘", key: "alert-dashboard" },
    { type: "item", icon: "Setting", label: "基础配置", key: "alert-basic-config" },
    { type: "item", icon: "Control", label: "告警配置", key: "alert-config" },
    { type: "item", icon: "AlertTriangle", label: "告警记录", key: "alert-records" },
  ]},
  { type: "group", icon: "GitBranch", label: "规则引擎", key: "rules", children: [
    { type: "item", icon: "GitBranch", label: "场景联动", key: "scenes" },
  ]},
  { type: "item", icon: "SlidersHorizontal", label: "项目设置", key: "project-mgmt" },
]

export const SYSTEM_SIDEBAR = [
  { icon: "Settings", label: "基础配置", key: "basic" },
  { icon: "Users", label: "用户管理", key: "users" },
  { icon: "Team", label: "组织管理", key: "org" },
  { icon: "Lock", label: "角色管理", key: "roles" },
  { icon: "Layout", label: "菜单管理", key: "menu-mgmt" },
  { icon: "Shield", label: "权限管理", key: "perms" },
  { icon: "ScrollText", label: "日志管理", key: "logs" },
  { icon: "Team", label: "租户管理", key: "tenant-mgmt" },
  { icon: "Shield", label: "授权管理", key: "auth-mgmt" },
  { icon: "Appstore", label: "公共产品", key: "public-products" },
]

// 项目级系统管理侧边栏（排除全局专属菜单：基础配置、租户管理、授权管理）
export const PROJECT_SYSTEM_SIDEBAR = [
  { icon: "Users", label: "用户管理", key: "users" },
  { icon: "Team", label: "组织管理", key: "org" },
  { icon: "Lock", label: "角色管理", key: "roles" },
  { icon: "Layout", label: "菜单管理", key: "menu-mgmt" },
  { icon: "Shield", label: "权限管理", key: "perms" },
  { icon: "ScrollText", label: "日志管理", key: "logs" },
]
