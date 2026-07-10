// 视图路由
export type View = "login" | "projects" | "devices" | "project-mgmt" | "member-detail" | "system"

// 项目实体
export interface Project {
  id: string; name: string; description: string; key: string
  deviceCount: number; memberCount: number; onlineCount: number
  createdAt: string; updatedAt: string; owned: boolean
}

// 设备实体
export interface Device {
  id: string; name: string; status: "online" | "offline" | "alert"
  type: string; product: string; lastOnline: string
}

// 成员实体
export interface Member {
  id: string; nickname: string; account: string; email: string
  phone: string; deviceCount: number; lastAccess: string; editable: boolean
}

// 部署方式
export type DeployType = "local" | "cloud"

// 授权项目
export interface AuthProject {
  id: string; projectName: string; projectKey: string; serverId: string
  deployType: DeployType; deviceUsed: number; deviceLimit: number
  authDate: string; endDate: string; licenseKey: string
  smsUsed: number; smsTotal: number
}

// 侧边栏条目
export interface SidebarItem { type: "item"; icon: string; label: string; key: string }
export interface SidebarGroup { type: "group"; icon: string; label: string; key: string; children: SidebarItem[] }
export type SidebarEntry = SidebarItem | SidebarGroup

// 语言
export type Lang = "zh" | "en"

// 租户项目（嵌套在租户下）
export interface TenantProject {
  id: string; name: string; deviceCount: number; authorizedCount: number; diskUsage: number; endDate: string
}

// 租户实体
export interface Tenant {
  id: string; name: string; contactPerson: string; contactPhone: string
  admin: string; adminPhone: string; status: 'enabled' | 'disabled'
  userCount: number; maxProjects: number;
  deviceCount: number; onlineDeviceCount: number;
  diskUsed: number; diskTotal: number;
  projectCount: number; authorizedProjectCount: number
  projects: TenantProject[]; createdAt: string
}
