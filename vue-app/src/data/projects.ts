import type { Project, Device, Member, AuthProject, Tenant } from '@/types'

export const INITIAL_PROJECTS: Project[] = [
  { id: "1", name: "别墅智控", description: "别墅全屋智能设备监控与自动化控制系统", key: "PR_tCQmULaA3Z", deviceCount: 36, memberCount: 2, onlineCount: 34, createdAt: "2024-03-15 09:30:00", updatedAt: "2025-06-20 14:22:00", owned: true },
  { id: "2", name: "F31智能管理", description: "F31型工业设备远程监控与数据采集平台", key: "PR_XReLo5xjpE", deviceCount: 455, memberCount: 13, onlineCount: 421, createdAt: "2024-05-08 11:00:00", updatedAt: "2025-06-18 09:10:00", owned: true },
  { id: "3", name: "星纵C09智能管理", description: "C09系列设备集中管理与运维监控平台", key: "PR_oySHqYrHUE", deviceCount: 389, memberCount: 5, onlineCount: 362, createdAt: "2024-07-22 08:45:00", updatedAt: "2025-06-22 16:55:00", owned: true },
  { id: "4", name: "分体空调控制器测试", description: "分体式空调控制器测试与验证环境", key: "PR_RLPIqYCZca", deviceCount: 0, memberCount: 3, onlineCount: 0, createdAt: "2025-01-10 14:00:00", updatedAt: "2025-06-15 10:30:00", owned: false },
  { id: "5", name: "福海粮油", description: "粮油仓储温湿度监控及库存管理系统", key: "PR_MEoVGRqRE4", deviceCount: 17, memberCount: 4, onlineCount: 15, createdAt: "2025-02-20 09:00:00", updatedAt: "2025-06-21 11:45:00", owned: false },
]

export const MOCK_DEVICES: Device[] = [
  { id: "d1", name: "温度传感器-01", status: "online", type: "传感器", product: "TMP-3000", lastOnline: "2025-06-22 16:30:00" },
  { id: "d2", name: "振动检测仪-03", status: "online", type: "检测仪", product: "VIB-200X", lastOnline: "2025-06-22 16:28:00" },
  { id: "d3", name: "压力表-07", status: "offline", type: "传感器", product: "PRS-100", lastOnline: "2025-06-21 08:14:00" },
  { id: "d4", name: "电能表-12", status: "alert", type: "计量仪", product: "ELM-500", lastOnline: "2025-06-22 15:00:00" },
  { id: "d5", name: "流量计-02", status: "online", type: "传感器", product: "FLW-80A", lastOnline: "2025-06-22 16:31:00" },
  { id: "d6", name: "CO2检测仪-05", status: "online", type: "检测仪", product: "CO2-X1", lastOnline: "2025-06-22 16:25:00" },
  { id: "d7", name: "烟雾报警器-11", status: "offline", type: "报警器", product: "SMK-V2", lastOnline: "2025-06-20 22:10:00" },
  { id: "d8", name: "门禁控制器-04", status: "online", type: "控制器", product: "ACC-100", lastOnline: "2025-06-22 16:29:00" },
  { id: "d9", name: "摄像头-09", status: "online", type: "视频", product: "CAM-4K", lastOnline: "2025-06-22 16:32:00" },
  { id: "d10", name: "水位传感器-06", status: "alert", type: "传感器", product: "WLV-50", lastOnline: "2025-06-22 14:55:00" },
  { id: "d11", name: "湿度计-08", status: "online", type: "传感器", product: "HUM-30", lastOnline: "2025-06-22 16:27:00" },
  { id: "d12", name: "智能网关-01", status: "online", type: "网关", product: "GW-Pro", lastOnline: "2025-06-22 16:33:00" },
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