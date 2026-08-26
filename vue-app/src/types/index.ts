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
  type: string; product: string; productId?: string; lastOnline: string
  description?: string; createTime?: string
  accessType?: string // 接入方式
  location?: string  // 安装位置
  // ===== 设备监控遥测数据（可选，按设备类型动态展示） =====
  battery?: number            // 电池电量(%)
  temperature?: number        // 温度(℃)
  humidity?: number           // 湿度(%)
  co2?: number                // CO2 浓度(ppm)
  doorState?: 'open' | 'closed'  // 门磁开关状态
  tamper?: boolean            // 防拆触发(true=已触发)
  wifiSignal?: number         // 信号强度档位(0-4)
  signalType?: string         // 通信方式(WiFi/LoRa/Zigbee/NB-IoT/以太网)
  updateTime?: string         // 最近一次遥测上报时间(YYYY-MM-DD HH:mm:ss)
  propStatus?: string         // 业务属性状态：设备上报的业务状态(正常/超标/漏水/高温/超压/开门等)，与在线/离线/告警独立
}

// 产品实体
export interface Product {
  id: string; name: string; description: string
  accessType: string // 接入方式：MQTT、HTTP、CoAP等
  deviceType: string // 设备类型：传感器、网关、控制器等
  status: 0 | 1     // 1=启用, 0=禁用
  categoryId?: string; categoryName?: string
  deviceCount: number
  createTime: string
}

// 公共产品实体
export interface PublicProduct {
  id: string
  name: string          // 产品名称
  manufacturer: string  // 厂商
  model: string         // 产品型号
  productKey: string    // 产品Key
  createTime: string    // 创建时间
}

// 固件实体
export interface Firmware {
  id: string; name: string; version: string
  productId: string; productName: string
  signMethod: string; fileSize: string
  description: string; createTime: string
}

// 成员实体
export interface Member {
  id: string; nickname: string; account: string; email: string
  phone: string; deviceCount: number; lastAccess: string; editable: boolean
  roleId?: string    // 角色 ID
  roleName?: string  // 角色名称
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

// 角色实体
export interface Role {
  id: string; name: string; description: string
  applyToProject: boolean // 是否应用到项目（角色管理中勾选）
  groupId?: string // 角色分组 ID
}

// 系统用户实体
export interface SystemUser {
  id: string; name: string; username: string; type: string; typeId: string
  status: 0 | 1  // 1=启用, 0=禁用
  telephone: string; email: string
  roleList: { id: string; name: string }[]
  orgList: { id: string; name: string }[]
  positions?: { id: string; name: string; orgId?: string }[]
  createTime?: string
}

// 组织/部门实体
export interface Department {
  id: string; name: string; parentId: string
  sortIndex: number; level?: number
  children?: Department[]
}

// 角色分组
export interface RoleGroup {
  id: string; name: string; isNew?: boolean; edit?: boolean
  children?: RoleGroup[]
}

// 职位实体
export interface Position {
  id: string; name: string; orgId: string; orgName: string
  description: string; sortIndex: number
  status: 0 | 1  // 1=启用, 0=禁用
}

// 组织资产绑定
export interface AssetBinding {
  id: string; orgId: string
  type: 'product' | 'device'   // 绑定类型
  targetId: string; targetName: string  // 目标ID和名称
  permission: string            // 权限
  accessType?: string           // 接入方式（设备用）
  status?: 0 | 1                // 设备在线状态
}

// 设备分组实体
export interface DeviceGroup {
  id: string
  name: string           // 分组名称
  deviceCount: number    // 设备数量
  description: string    // 分组描述
  createTime: string     // 创建时间
}

// 分组-设备绑定关系
export interface GroupDeviceBinding {
  id: string             // 绑定记录ID
  groupId: string        // 分组ID
  deviceId: string       // 设备ID
}

// 应用模块子菜单项
export interface AppModuleChild {
  id: string           // 子菜单唯一标识
  name: string         // 子菜单名称
  route: string        // 子菜单路由路径
  icon?: string        // 子菜单图标（可选）
}

// 应用模块
export interface AppModule {
  id: string
  name: string           // 应用名称
  icon: string           // 应用图标（emoji）
  description: string    // 应用描述
  status: 'enabled' | 'not-added'  // 已启用 / 未添加（默认未添加）
  route: string           // 路由路径（如 '/app-data-collect'）
  version?: string       // 应用版本号
  provider?: string      // 应用提供方
  boundDevices?: string[]  // 已绑定的设备ID列表
  children?: AppModuleChild[]  // 二级菜单列表（可选）
}

// 数据权限范围枚举
export type DataScope = 'all' | 'org_and_sub' | 'org' | 'self'

// 数据权限下拉选项
export const DATA_SCOPE_OPTIONS: { value: DataScope; label: string }[] = [
  { value: 'all', label: '全部数据' },
  { value: 'org_and_sub', label: '所在组织及下级组织' },
  { value: 'org', label: '所在组织' },
  { value: 'self', label: '自己创建的' },
]
