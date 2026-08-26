import type { Project, Device, Member, AuthProject, Tenant, Role, SystemUser, Department, RoleGroup, Product, Firmware, Position, AssetBinding, DeviceGroup, GroupDeviceBinding, AppModule, PublicProduct } from '@/types'

export const INITIAL_PROJECTS: Project[] = [
  { id: "1", name: "别墅智控", description: "别墅全屋智能设备监控与自动化控制系统", key: "PR_tCQmULaA3Z", deviceCount: 36, memberCount: 2, onlineCount: 34, createdAt: "2024-03-15 09:30:00", updatedAt: "2025-06-20 14:22:00", owned: true },
  { id: "2", name: "F31智能管理", description: "F31型工业设备远程监控与数据采集平台", key: "PR_XReLo5xjpE", deviceCount: 455, memberCount: 13, onlineCount: 421, createdAt: "2024-05-08 11:00:00", updatedAt: "2025-06-18 09:10:00", owned: true },
  { id: "3", name: "星纵C09智能管理", description: "C09系列设备集中管理与运维监控平台", key: "PR_oySHqYrHUE", deviceCount: 389, memberCount: 5, onlineCount: 362, createdAt: "2024-07-22 08:45:00", updatedAt: "2025-06-22 16:55:00", owned: true },
  { id: "4", name: "分体空调控制器测试", description: "分体式空调控制器测试与验证环境", key: "PR_RLPIqYCZca", deviceCount: 0, memberCount: 3, onlineCount: 0, createdAt: "2025-01-10 14:00:00", updatedAt: "2025-06-15 10:30:00", owned: false },
  { id: "5", name: "福海粮油", description: "粮油仓储温湿度监控及库存管理系统", key: "PR_MEoVGRqRE4", deviceCount: 17, memberCount: 4, onlineCount: 15, createdAt: "2025-02-20 09:00:00", updatedAt: "2025-06-21 11:45:00", owned: false },
]

export const MOCK_DEVICES: Device[] = [
  { id: "d1", name: "温度传感器-01", status: "online", type: "传感器", product: "TMP-3000", lastOnline: "2025-06-22 16:30:00", location: "A栋3层机房", battery: 85, temperature: 26.3, humidity: 48, wifiSignal: 4, signalType: "WiFi", updateTime: "2025-06-22 16:30:00", propStatus: "正常" },
  { id: "d2", name: "振动检测仪-03", status: "online", type: "检测仪", product: "VIB-200X", lastOnline: "2025-06-22 16:28:00", location: "B栋1层生产线", battery: 72, temperature: 31.5, wifiSignal: 3, signalType: "Zigbee", updateTime: "2025-06-22 16:28:00", propStatus: "正常" },
  { id: "d3", name: "压力表-07", status: "offline", type: "传感器", product: "PRS-100", lastOnline: "2025-06-21 08:14:00", location: "C栋2层管道间", battery: 15, temperature: 28.0, wifiSignal: 0, signalType: "NB-IoT", updateTime: "2025-06-21 08:14:00" },
  { id: "d4", name: "电能表-12", status: "alert", type: "计量仪", product: "ELM-500", lastOnline: "2025-06-22 15:00:00", location: "配电室A", temperature: 42.1, wifiSignal: 4, signalType: "以太网", updateTime: "2025-06-22 15:00:00", propStatus: "超标" },
  { id: "d5", name: "流量计-02", status: "online", type: "传感器", product: "FLW-80A", lastOnline: "2025-06-22 16:31:00", location: "供水站1号", battery: 91, temperature: 25.8, humidity: 62, wifiSignal: 3, signalType: "LoRa", updateTime: "2025-06-22 16:31:00", propStatus: "正常" },
  { id: "d6", name: "CO2检测仪-05", status: "online", type: "检测仪", product: "CO2-X1", lastOnline: "2025-06-22 16:25:00", location: "D栋地下车库", co2: 680, temperature: 24.6, humidity: 55, wifiSignal: 4, signalType: "WiFi", updateTime: "2025-06-22 16:25:00", propStatus: "正常" },
  { id: "d7", name: "烟雾报警器-11", status: "offline", type: "报警器", product: "SMK-V2", lastOnline: "2025-06-20 22:10:00", location: "E栋走廊", battery: 8, wifiSignal: 0, signalType: "Zigbee", updateTime: "2025-06-20 22:10:00" },
  { id: "d8", name: "门禁控制器-04", status: "online", type: "控制器", product: "ACC-100", lastOnline: "2025-06-22 16:29:00", location: "主入口大门", doorState: "closed", tamper: false, battery: 88, wifiSignal: 4, signalType: "WiFi", updateTime: "2025-06-22 16:29:00", propStatus: "关门" },
  { id: "d9", name: "摄像头-09", status: "online", type: "视频", product: "CAM-4K", lastOnline: "2025-06-22 16:32:00", location: "园区东门", temperature: 38.2, wifiSignal: 4, signalType: "以太网", updateTime: "2025-06-22 16:32:00", propStatus: "正常" },
  { id: "d10", name: "水位传感器-06", status: "alert", type: "传感器", product: "WLV-50", lastOnline: "2025-06-22 14:55:00", location: "蓄水池B区", battery: 23, temperature: 22.4, humidity: 95, wifiSignal: 2, signalType: "NB-IoT", updateTime: "2025-06-22 14:55:00", propStatus: "漏水" },
  { id: "d11", name: "湿度计-08", status: "online", type: "传感器", product: "HUM-30", lastOnline: "2025-06-22 16:27:00", location: "A栋3层仓库", battery: 78, temperature: 23.9, humidity: 51, wifiSignal: 3, signalType: "Zigbee", updateTime: "2025-06-22 16:27:00", propStatus: "正常" },
  { id: "d12", name: "智能网关-01", status: "online", type: "网关", product: "GW-Pro", lastOnline: "2025-06-22 16:33:00", location: "中控室", temperature: 35.6, wifiSignal: 4, signalType: "以太网", updateTime: "2025-06-22 16:33:00", propStatus: "正常" },
]

// 分组-设备绑定关系（设备归属分组的映射）
export const MOCK_GROUP_DEVICE_BINDINGS: GroupDeviceBinding[] = [
  { id: "gdb1", groupId: "grp1", deviceId: "d1" },   // 温度传感器组 → 温度传感器-01
  { id: "gdb2", groupId: "grp1", deviceId: "d3" },   // 温度传感器组 → 压力表-07
  { id: "gdb3", groupId: "grp1", deviceId: "d5" },   // 温度传感器组 → 流量计-02
  { id: "gdb4", groupId: "grp2", deviceId: "d2" },   // 振动检测组 → 振动检测仪-03
  { id: "gdb5", groupId: "grp2", deviceId: "d6" },   // 振动检测组 → CO2检测仪-05
  { id: "gdb6", groupId: "grp3", deviceId: "d4" },   // 电能计量组 → 电能表-12
  { id: "gdb7", groupId: "grp4", deviceId: "d12" },  // 网关设备组 → 智能网关-01
  { id: "gdb8", groupId: "grp5", deviceId: "d9" },   // 安防监控组 → 摄像头-09
  { id: "gdb9", groupId: "grp5", deviceId: "d7" },   // 安防监控组 → 烟雾报警器-11
  { id: "gdb10", groupId: "grp6", deviceId: "d10" }, // 压力监测组 → 水位传感器-06
  { id: "gdb11", groupId: "grp1", deviceId: "d11" }, // 温度传感器组 → 湿度计-08
]

export const MOCK_MEMBERS: Member[] = [
  { id: "m1", nickname: "张工", account: "zhang.gong", email: "zhang.gong@iotplatform.com", phone: "138****1234", deviceCount: 45, lastAccess: "2025-06-22 16:10:00", editable: true },
  { id: "m2", nickname: "李明", account: "li.ming", email: "li.ming@iotplatform.com", phone: "139****5678", deviceCount: 32, lastAccess: "2025-06-22 15:30:00", editable: true },
  { id: "m3", nickname: "王工程师", account: "wang.engineer", email: "wang.eng@iotplatform.com", phone: "137****9012", deviceCount: 28, lastAccess: "2025-06-21 09:00:00", editable: true },
  { id: "m4", nickname: "陈运维", account: "chen.ops", email: "chen.ops@iotplatform.com", phone: "135****3456", deviceCount: 15, lastAccess: "2025-06-20 14:45:00", editable: false },
  { id: "m5", nickname: "赵经理", account: "zhao.manager", email: "zhao.mgr@iotplatform.com", phone: "136****7890", deviceCount: 8, lastAccess: "2025-06-18 11:20:00", editable: false },
]

export const MOCK_AUTH_PROJECTS: AuthProject[] = [
  { id: "a1", projectName: "别墅智控", projectKey: "PR_tCQmULaA3Z", serverId: "SRV-CN-BJ-001", deployType: "local", deviceUsed: 32, deviceLimit: 50, authDate: "2024-03-15", endDate: "2026-03-15", licenseKey: "LCN-BJ2024-Q2T8M-5K9XW", smsUsed: 120, smsTotal: 500 },
  { id: "a2", projectName: "F31智能管理", projectKey: "PR_XReLo5xjpE", serverId: "SRV-CN-SH-003", deployType: "cloud", deviceUsed: 421, deviceLimit: 500, authDate: "2024-05-08", endDate: "2027-05-08", licenseKey: "LCN-SH2024-R4N6P-8H3YU", smsUsed: 850, smsTotal: 2000 },
  { id: "a3", projectName: "星纵C09智能管理", projectKey: "PR_oySHqYrHUE", serverId: "SRV-CN-GZ-007", deployType: "cloud", deviceUsed: 362, deviceLimit: 400, authDate: "2024-07-22", endDate: "2027-07-22", licenseKey: "LCN-GZ2024-J7F3L-2V9AD", smsUsed: 320, smsTotal: 1000 },
  { id: "a4", projectName: "分体空调控制器测试", projectKey: "PR_RLPIqYCZca", serverId: "SRV-CN-SZ-002", deployType: "local", deviceUsed: 0, deviceLimit: 100, authDate: "2025-01-10", endDate: "2025-08-10", licenseKey: "LCN-SZ2025-W1K5E-6M4BR", smsUsed: 10, smsTotal: 200 },
  { id: "a5", projectName: "福海粮油", projectKey: "PR_MEoVGRqRE4", serverId: "SRV-CN-FJ-005", deployType: "local", deviceUsed: 15, deviceLimit: 30, authDate: "2025-02-20", endDate: "2026-02-20", licenseKey: "LCN-FJ2025-X8G2T-4Q7NC", smsUsed: 45, smsTotal: 300 },
  { id: "a6", projectName: "智慧园区监控", projectKey: "PR_KmNpQwRtY8", serverId: "SRV-CN-HZ-009", deployType: "cloud", deviceUsed: 88, deviceLimit: 120, authDate: "2025-06-01", endDate: "2026-06-01", licenseKey: "LCN-HZ2025-A3S7D-1F9JK", smsUsed: 200, smsTotal: 600 },
  { id: "a7", projectName: "新能源充电桩管理", projectKey: "PR_ZxAsQwDeVf", serverId: "SRV-CN-CD-011", deployType: "local", deviceUsed: 56, deviceLimit: 80, authDate: "2025-03-10", endDate: "2026-03-10", licenseKey: "LCN-CD2025-N9B4V-6C2WP", smsUsed: 88, smsTotal: 400 },
  { id: "a8", projectName: "冷链物流追踪", projectKey: "PR_HyJuKiLoPm", serverId: "SRV-CN-WH-004", deployType: "cloud", deviceUsed: 23, deviceLimit: 60, authDate: "2024-11-15", endDate: "2025-11-15", licenseKey: "LCN-WH2024-Z5Y8U-3H1QE", smsUsed: 35, smsTotal: 250 },
]

export const MOCK_TENANTS: Tenant[] = [
  {
    id: "t1", name: "智慧城市科技", contactPerson: "张伟", contactPhone: "138****8888",
    admin: "张伟", adminPhone: "138****8888", status: "enabled", userCount: 45,
    maxProjects: 10, deviceCount: 320, onlineDeviceCount: 298,
    diskUsed: 256, diskTotal: 500,
    projectCount: 5, authorizedProjectCount: 5,
    projects: [
      { id: "p1", name: "别墅智控", deviceCount: 36, authorizedCount: 50, diskUsage: 48, endDate: "2026-03-15" },
      { id: "p2", name: "智慧园区监控", deviceCount: 88, authorizedCount: 120, diskUsage: 102, endDate: "2026-06-01" },
      { id: "p3", name: "新能源充电桩管理", deviceCount: 56, authorizedCount: 80, diskUsage: 35, endDate: "2026-03-10" },
      { id: "p4", name: "智能楼宇", deviceCount: 102, authorizedCount: 150, diskUsage: 55, endDate: "2026-09-20" },
      { id: "p5", name: "环境监测", deviceCount: 38, authorizedCount: 60, diskUsage: 16, endDate: "2026-12-31" },
    ],
    createdAt: "2024-01-15 09:30:00",
  },
  {
    id: "t2", name: "智联万物科技", contactPerson: "李明", contactPhone: "139****5678",
    admin: "李明", adminPhone: "139****5678", status: "enabled", userCount: 28,
    maxProjects: 5, deviceCount: 156, onlineDeviceCount: 142,
    diskUsed: 128, diskTotal: 300,
    projectCount: 3, authorizedProjectCount: 2,
    projects: [
      { id: "p6", name: "F31智能管理", deviceCount: 77, authorizedCount: 100, diskUsage: 82, endDate: "2027-05-08" },
      { id: "p7", name: "冷链物流追踪", deviceCount: 23, authorizedCount: 60, diskUsage: 24, endDate: "2025-11-15" },
      { id: "p8", name: "仓储监测", deviceCount: 56, authorizedCount: 80, diskUsage: 22, endDate: "2026-08-25" },
    ],
    createdAt: "2024-03-20 14:00:00",
  },
  {
    id: "t3", name: "星纵物联深圳", contactPerson: "王芳", contactPhone: "137****9012",
    admin: "王芳", adminPhone: "137****9012", status: "enabled", userCount: 62,
    maxProjects: 15, deviceCount: 580, onlineDeviceCount: 523,
    diskUsed: 512, diskTotal: 1000,
    projectCount: 8, authorizedProjectCount: 8,
    projects: [
      { id: "p9", name: "星纵C09智能管理", deviceCount: 389, authorizedCount: 400, diskUsage: 210, endDate: "2027-07-22" },
      { id: "p10", name: "分体空调控制器测试", deviceCount: 0, authorizedCount: 100, diskUsage: 2, endDate: "2025-08-10" },
      { id: "p11", name: "智慧农业", deviceCount: 45, authorizedCount: 60, diskUsage: 38, endDate: "2027-01-15" },
      { id: "p12", name: "水质监控", deviceCount: 22, authorizedCount: 30, diskUsage: 45, endDate: "2026-06-30" },
      { id: "p13", name: "智能停车场", deviceCount: 68, authorizedCount: 80, diskUsage: 52, endDate: "2026-11-20" },
      { id: "p14", name: "路灯控制", deviceCount: 34, authorizedCount: 50, diskUsage: 28, endDate: "2027-03-05" },
      { id: "p15", name: "能耗监测", deviceCount: 12, authorizedCount: 20, diskUsage: 88, endDate: "2026-04-18" },
      { id: "p16", name: "安防监控", deviceCount: 10, authorizedCount: 20, diskUsage: 49, endDate: "2027-09-10" },
    ],
    createdAt: "2024-05-10 08:00:00",
  },
  {
    id: "t4", name: "福海数据服务", contactPerson: "赵强", contactPhone: "136****7890",
    admin: "赵强", adminPhone: "136****7890", status: "disabled", userCount: 15,
    maxProjects: 5, deviceCount: 42, onlineDeviceCount: 0,
    diskUsed: 45, diskTotal: 100,
    projectCount: 2, authorizedProjectCount: 1,
    projects: [
      { id: "p17", name: "福海粮油", deviceCount: 17, authorizedCount: 30, diskUsage: 25, endDate: "2026-02-20" },
      { id: "p18", name: "物流调度", deviceCount: 25, authorizedCount: 40, diskUsage: 20, endDate: "2026-07-12" },
    ],
    createdAt: "2024-08-05 16:30:00",
  },
  {
    id: "t5", name: "天际云计算", contactPerson: "陈丽", contactPhone: "135****3456",
    admin: "陈丽", adminPhone: "135****3456", status: "enabled", userCount: 38,
    maxProjects: 8, deviceCount: 210, onlineDeviceCount: 189,
    diskUsed: 320, diskTotal: 600,
    projectCount: 4, authorizedProjectCount: 3,
    projects: [
      { id: "p19", name: "云端数据平台", deviceCount: 120, authorizedCount: 150, diskUsage: 165, endDate: "2027-06-30" },
      { id: "p20", name: "边端协同", deviceCount: 45, authorizedCount: 60, diskUsage: 72, endDate: "2026-09-15" },
      { id: "p21", name: "大数据分析", deviceCount: 30, authorizedCount: 50, diskUsage: 48, endDate: "2026-05-20" },
      { id: "p22", name: "AI推理平台", deviceCount: 15, authorizedCount: 30, diskUsage: 35, endDate: "2027-11-01" },
    ],
    createdAt: "2025-01-10 10:15:00",
  },
  {
    id: "t6", name: "万物互联创新", contactPerson: "刘洋", contactPhone: "138****2468",
    admin: "刘洋", adminPhone: "138****2468", status: "disabled", userCount: 8,
    maxProjects: 3, deviceCount: 25, onlineDeviceCount: 0,
    diskUsed: 18, diskTotal: 50,
    projectCount: 1, authorizedProjectCount: 0,
    projects: [
      { id: "p23", name: "智能家居原型", deviceCount: 25, authorizedCount: 40, diskUsage: 18, endDate: "2026-01-20" },
    ],
    createdAt: "2025-04-18 11:00:00",
  },
  {
    id: "t7", name: "瀚海物联网", contactPerson: "孙磊", contactPhone: "159****1234",
    admin: "孙磊", adminPhone: "159****1234", status: "enabled", userCount: 52,
    maxProjects: 10, deviceCount: 430, onlineDeviceCount: 405,
    diskUsed: 420, diskTotal: 800,
    projectCount: 6, authorizedProjectCount: 6,
    projects: [
      { id: "p24", name: "海上风电场监测", deviceCount: 150, authorizedCount: 200, diskUsage: 125, endDate: "2027-08-15" },
      { id: "p25", name: "港口调度", deviceCount: 88, authorizedCount: 100, diskUsage: 68, endDate: "2026-04-10" },
      { id: "p26", name: "船舶定位", deviceCount: 65, authorizedCount: 80, diskUsage: 55, endDate: "2027-02-28" },
      { id: "p27", name: "海洋环境", deviceCount: 42, authorizedCount: 60, diskUsage: 48, endDate: "2026-10-30" },
      { id: "p28", name: "渔港管理", deviceCount: 55, authorizedCount: 70, diskUsage: 62, endDate: "2027-05-15" },
      { id: "p29", name: "潮汐监测", deviceCount: 30, authorizedCount: 40, diskUsage: 62, endDate: "2026-12-20" },
    ],
    createdAt: "2024-06-22 13:45:00",
  },
  {
    id: "t8", name: "青云数据科技", contactPerson: "周杰", contactPhone: "177****5678",
    admin: "周杰", adminPhone: "177****5678", status: "enabled", userCount: 20,
    maxProjects: 5, deviceCount: 78, onlineDeviceCount: 65,
    diskUsed: 88, diskTotal: 200,
    projectCount: 2, authorizedProjectCount: 1,
    projects: [
      { id: "p30", name: "医疗冷链", deviceCount: 45, authorizedCount: 60, diskUsage: 52, endDate: "2027-04-10" },
      { id: "p31", name: "实验室监控", deviceCount: 33, authorizedCount: 50, diskUsage: 36, endDate: "2026-08-28" },
    ],
    createdAt: "2025-02-14 09:20:00",
  },
]

// 模拟角色数据
export const MOCK_ROLES: Role[] = [
  { id: "r1", name: "超级管理员", description: "拥有系统所有权限", applyToProject: true },
  { id: "r2", name: "运维工程师", description: "负责设备运维与监控", applyToProject: true },
  { id: "r3", name: "开发工程师", description: "负责设备开发与调试", applyToProject: true },
  { id: "r4", name: "普通用户", description: "仅查看设备数据", applyToProject: true },
  { id: "r5", name: "只读用户", description: "仅可查看，不可操作", applyToProject: true },
  { id: "r6", name: "审计员", description: "系统操作审计与日志审查", applyToProject: false },
  { id: "r7", name: "自定义角色A", description: "自定义权限组合", applyToProject: false },
]

// 模拟系统用户数据
export const MOCK_SYSTEM_USERS: SystemUser[] = [
  { id: "u1", name: "张管理员", username: "admin", type: "admin", typeId: "admin", status: 1, telephone: "138****8001", email: "admin@iot.com", roleList: [{ id: "r1", name: "超级管理员" }], orgList: [{ id: "d1", name: "总部" }], createTime: "2024-01-10 08:00:00" },
  { id: "u2", name: "李运维", username: "li.ops", type: "user", typeId: "user", status: 1, telephone: "139****8002", email: "li.ops@iot.com", roleList: [{ id: "r2", name: "运维工程师" }], orgList: [{ id: "d2", name: "运维部" }], createTime: "2024-03-15 09:30:00" },
  { id: "u3", name: "王开发", username: "wang.dev", type: "user", typeId: "user", status: 1, telephone: "137****8003", email: "wang.dev@iot.com", roleList: [{ id: "r3", name: "开发工程师" }], orgList: [{ id: "d3", name: "研发中心" }], createTime: "2024-05-20 10:00:00" },
  { id: "u4", name: "陈用户", username: "chen.user", type: "user", typeId: "user", status: 1, telephone: "135****8004", email: "chen.user@iot.com", roleList: [{ id: "r4", name: "普通用户" }], orgList: [{ id: "d5", name: "市场部" }], createTime: "2024-07-08 11:15:00" },
  { id: "u5", name: "赵读", username: "zhao.readonly", type: "user", typeId: "user", status: 1, telephone: "136****8005", email: "zhao.ro@iot.com", roleList: [{ id: "r5", name: "只读用户" }], orgList: [{ id: "d6", name: "财务部" }], createTime: "2024-08-12 14:20:00" },
  { id: "u6", name: "孙审计", username: "sun.audit", type: "user", typeId: "user", status: 0, telephone: "159****8006", email: "sun.audit@iot.com", roleList: [{ id: "r6", name: "审计员" }], orgList: [{ id: "d1", name: "总部" }], createTime: "2024-09-05 08:45:00" },
  { id: "u7", name: "周测试", username: "zhou.test", type: "user", typeId: "user", status: 1, telephone: "177****8007", email: "zhou.test@iot.com", roleList: [{ id: "r3", name: "开发工程师" }, { id: "r4", name: "普通用户" }], orgList: [{ id: "d3", name: "研发中心" }], createTime: "2025-01-18 13:00:00" },
  { id: "u8", name: "刘技术", username: "liu.tech", type: "user", typeId: "user", status: 0, telephone: "138****8008", email: "liu.tech@iot.com", roleList: [{ id: "r4", name: "普通用户" }], orgList: [{ id: "d4", name: "技术部" }], createTime: "2025-02-25 10:30:00" },
]

// 模拟组织/部门数据
export const MOCK_DEPARTMENTS: Department[] = [
  { id: "d1", name: "总部", parentId: "", sortIndex: 1, level: 1 },
  { id: "d2", name: "运维部", parentId: "d1", sortIndex: 1, level: 2 },
  { id: "d3", name: "研发中心", parentId: "d1", sortIndex: 2, level: 2 },
  { id: "d4", name: "技术部", parentId: "d3", sortIndex: 1, level: 3 },
  { id: "d5", name: "市场部", parentId: "d1", sortIndex: 3, level: 2 },
  { id: "d6", name: "财务部", parentId: "d1", sortIndex: 4, level: 2 },
  { id: "d7", name: "产品部", parentId: "d3", sortIndex: 2, level: 3 },
  { id: "d8", name: "人力资源部", parentId: "d1", sortIndex: 5, level: 2 },
]

// 模拟设备分组数据
export const MOCK_DEVICE_GROUPS: DeviceGroup[] = [
  { id: "grp1", name: "温度传感器组", deviceCount: 45, description: "所有温度传感器设备的分组，用于集中监控环境温度", createTime: "2024-01-15 09:00:00" },
  { id: "grp2", name: "振动检测组", deviceCount: 32, description: "振动检测设备分组，用于设备健康状态监测", createTime: "2024-02-20 14:30:00" },
  { id: "grp3", name: "电能计量组", deviceCount: 28, description: "电能计量设备分组，用于能源管理与电费统计", createTime: "2024-03-10 10:00:00" },
  { id: "grp4", name: "网关设备组", deviceCount: 12, description: "边缘智能网关分组，负责协议转换与数据转发", createTime: "2024-04-05 08:00:00" },
  { id: "grp5", name: "安防监控组", deviceCount: 56, description: "摄像头与安防设备分组，用于视频监控与安全防护", createTime: "2024-05-18 16:00:00" },
  { id: "grp6", name: "压力监测组", deviceCount: 18, description: "压力传感器分组，用于管道与容器压力实时监测", createTime: "2024-06-12 11:30:00" },
]

// 模拟产品数据
export const MOCK_PRODUCTS: Product[] = [
  { id: "prod1", name: "TMP-3000 温度传感器", description: "工业级温度传感器，支持MQTT协议", accessType: "MQTT", deviceType: "传感器", status: 1, categoryName: "环境监测", deviceCount: 45, createTime: "2024-01-15 09:00:00" },
  { id: "prod2", name: "VIB-200X 振动检测仪", description: "高精度振动检测设备，支持HTTP/Modbus", accessType: "HTTP", deviceType: "检测仪", status: 1, categoryName: "振动监测", deviceCount: 32, createTime: "2024-02-20 14:30:00" },
  { id: "prod3", name: "ELM-500 电能表", description: "智能电能计量设备，CoAP协议接入", accessType: "CoAP", deviceType: "计量仪", status: 1, categoryName: "能源管理", deviceCount: 28, createTime: "2024-03-10 10:00:00" },
  { id: "prod4", name: "GW-Pro 智能网关", description: "边缘智能网关，支持多协议转换", accessType: "MQTT", deviceType: "网关", status: 1, categoryName: "网关设备", deviceCount: 12, createTime: "2024-04-05 08:00:00" },
  { id: "prod5", name: "CAM-4K 摄像头", description: "4K高清摄像设备，支持RTSP/HTTP", accessType: "HTTP", deviceType: "视频", status: 1, categoryName: "安防监控", deviceCount: 56, createTime: "2024-05-18 16:00:00" },
  { id: "prod6", name: "PRS-100 压力表", description: "高精度压力传感器，支持Modbus RTU", accessType: "Modbus", deviceType: "传感器", status: 1, categoryName: "压力监测", deviceCount: 18, createTime: "2024-06-12 11:30:00" },
  { id: "prod7", name: "SMK-V2 烟雾报警器", description: "光电式烟雾检测报警器", accessType: "MQTT", deviceType: "报警器", status: 0, categoryName: "消防设备", deviceCount: 5, createTime: "2024-07-22 09:00:00" },
  { id: "prod8", name: "ACC-100 门禁控制器", description: "多功能门禁管理系统控制器", accessType: "HTTP", deviceType: "控制器", status: 1, categoryName: "安防监控", deviceCount: 20, createTime: "2024-08-30 14:00:00" },
]

// 模拟固件数据
export const MOCK_FIRMWARES: Firmware[] = [
  { id: "f1", name: "TMP-3000固件V2.1", version: "2.1.0", productId: "prod1", productName: "TMP-3000 温度传感器", signMethod: "MD5", fileSize: "2.3 MB", description: "优化温度采样频率，修复偶发断连问题", createTime: "2025-05-10 10:00:00" },
  { id: "f2", name: "VIB-200X固件V1.5", version: "1.5.0", productId: "prod2", productName: "VIB-200X 振动检测仪", signMethod: "SHA256", fileSize: "4.1 MB", description: "新增频谱分析功能", createTime: "2025-05-22 16:30:00" },
  { id: "f3", name: "GW-Pro网关固件V3.0", version: "3.0.1", productId: "prod4", productName: "GW-Pro 智能网关", signMethod: "SHA256", fileSize: "8.7 MB", description: "支持更多协议转换，性能提升30%", createTime: "2025-06-01 09:15:00" },
  { id: "f4", name: "CAM-4K固件V1.8", version: "1.8.2", productId: "prod5", productName: "CAM-4K 摄像头", signMethod: "MD5", fileSize: "5.2 MB", description: "修复RTSP推流内存泄漏", createTime: "2025-06-15 14:00:00" },
  { id: "f5", name: "ELM-500固件V2.0", version: "2.0.0", productId: "prod3", productName: "ELM-500 电能表", signMethod: "SHA256", fileSize: "3.6 MB", description: "全新计量算法，精度提升至0.1级", createTime: "2025-07-01 11:00:00" },
]

// 模拟职位数据
export const MOCK_POSITIONS: Position[] = [
  { id: "pos1", name: "部门经理", orgId: "d1", orgName: "总部", description: "负责部门日常管理与战略规划", sortIndex: 1, status: 1 },
  { id: "pos2", name: "运维总监", orgId: "d2", orgName: "运维部", description: "统筹运维资源与重大故障处理", sortIndex: 1, status: 1 },
  { id: "pos3", name: "运维工程师", orgId: "d2", orgName: "运维部", description: "负责设备日常巡检与维护", sortIndex: 2, status: 1 },
  { id: "pos4", name: "研发经理", orgId: "d3", orgName: "研发中心", description: "负责研发团队管理与项目推进", sortIndex: 1, status: 1 },
  { id: "pos5", name: "高级开发工程师", orgId: "d4", orgName: "技术部", description: "负责核心技术方案设计与攻坚", sortIndex: 1, status: 1 },
  { id: "pos6", name: "产品经理", orgId: "d7", orgName: "产品部", description: "负责产品需求分析与功能规划", sortIndex: 1, status: 1 },
  { id: "pos7", name: "市场推广专员", orgId: "d5", orgName: "市场部", description: "负责产品市场推广与品牌宣传", sortIndex: 1, status: 1 },
  { id: "pos8", name: "财务主管", orgId: "d6", orgName: "财务部", description: "负责公司财务核算与预算管理", sortIndex: 1, status: 1 },
]

// 模拟组织资产绑定数据
export const MOCK_ORG_ASSETS: AssetBinding[] = [
  { id: "ab1", orgId: "d2", type: "product", targetId: "prod1", targetName: "TMP-3000 温度传感器", permission: "read-write" },
  { id: "ab2", orgId: "d2", type: "product", targetId: "prod2", targetName: "VIB-200X 振动检测仪", permission: "read-write" },
  { id: "ab3", orgId: "d3", type: "product", targetId: "prod3", targetName: "ELM-500 电能表", permission: "read-write" },
  { id: "ab4", orgId: "d3", type: "product", targetId: "prod4", targetName: "GW-Pro 智能网关", permission: "read-write" },
  { id: "ab5", orgId: "d5", type: "product", targetId: "prod5", targetName: "CAM-4K 摄像头", permission: "read" },
  { id: "ab6", orgId: "d2", type: "device", targetId: "d1", targetName: "温度传感器-01", permission: "read-write", accessType: "MQTT", status: 1 },
  { id: "ab7", orgId: "d2", type: "device", targetId: "d2", targetName: "振动检测仪-03", permission: "read-write", accessType: "HTTP", status: 1 },
  { id: "ab8", orgId: "d3", type: "device", targetId: "d3", targetName: "压力表-07", permission: "read-write", accessType: "CoAP", status: 0 },
  { id: "ab9", orgId: "d3", type: "device", targetId: "d4", targetName: "电能表-12", permission: "read", accessType: "Modbus", status: 1 },
]

// 模拟应用模块数据
export const MOCK_APP_MODULES: AppModule[] = [
  {
    id: 'app1', name: '设备监控', icon: '📺', description: '设备状态实时监控与管理', status: 'enabled', route: '/app-device-monitor', version: '1.2.0', provider: '星纵物联', boundDevices: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12'],
    children: [
      { id: 'app1-1', name: '设备概览', route: '/app-device-overview', icon: 'Dashboard' },
      { id: 'app1-2', name: '设备管理', route: '/app-device-manage', icon: 'Database' },
    ],
  },
  {
    id: 'app2', name: '客流统计', icon: '👥', description: '人员流动数据统计与分析', status: 'enabled', route: '/app-passenger-flow', version: '2.1.0', provider: '星纵物联', boundDevices: ['d2', 'd6'],
  },
  {
    id: 'app3', name: '能耗看板', icon: '⚡', description: '能源消耗数据可视化与统计', status: 'enabled', route: '/app-energy-dashboard', version: '1.5.0', provider: '星纵物联', boundDevices: ['d4', 'd10'],
    children: [
      { id: 'app3-1', name: '电能概览', route: '/app-energy-overview', icon: 'Thunderbolt' },
      { id: 'app3-2', name: '能耗统计', route: '/app-energy-stats', icon: 'BarChart' },
    ],
  },
  {
    id: 'app4', name: '告警信息', icon: '🔔', description: '实时告警监控与通知推送', status: 'enabled', route: '/app-alarm-info', version: '1.0.0', provider: '星纵物联', boundDevices: ['d7'],
  },
]

// 模拟公共产品数据
export const MOCK_PUBLIC_PRODUCTS: PublicProduct[] = [
  { id: "pp1", name: "TMP-3000 温度传感器", manufacturer: "星纵物联", model: "TMP-3000", productKey: "PP_kQ3mXLaA7Z", createTime: "2024-01-15 09:00:00" },
  { id: "pp2", name: "VIB-200X 振动检测仪", manufacturer: "星纵物联", model: "VIB-200X", productKey: "PP_mRe5oxjpE", createTime: "2024-02-20 14:30:00" },
  { id: "pp3", name: "ELM-500 电能表", manufacturer: "星纵物联", model: "ELM-500", productKey: "PP_nySHqYrHUE", createTime: "2024-03-10 10:00:00" },
  { id: "pp4", name: "GW-Pro 智能网关", manufacturer: "星纵物联", model: "GW-Pro", productKey: "PP_pRLPIqYCZc", createTime: "2024-04-05 08:00:00" },
  { id: "pp5", name: "CAM-4K 摄像头", manufacturer: "星纵物联", model: "CAM-4K", productKey: "PP_qMEoVGRqRE", createTime: "2024-05-18 16:00:00" },
  { id: "pp6", name: "SMK-V2 烟雾报警器", manufacturer: "星纵物联", model: "SMK-V2", productKey: "PP_rXReLo5xjpE", createTime: "2024-06-12 11:30:00" },
  { id: "pp7", name: "ACC-100 门禁控制器", manufacturer: "星纵物联", model: "ACC-100", productKey: "PP_sYcQmULaA3", createTime: "2024-07-22 08:45:00" },
  { id: "pp8", name: "FLW-80A 流量计", manufacturer: "星纵物联", model: "FLW-80A", productKey: "PP_tCQmULaA3Z", createTime: "2024-08-30 13:20:00" },
  { id: "pp9", name: "CO2-X1 二氧化碳检测仪", manufacturer: "星纵物联", model: "CO2-X1", productKey: "PP_uDRe5oxjpE", createTime: "2024-09-15 15:00:00" },
  { id: "pp10", name: "PRS-100 压力传感器", manufacturer: "星纵物联", model: "PRS-100", productKey: "PP_vEySHqYrHU", createTime: "2024-10-08 09:45:00" },
]