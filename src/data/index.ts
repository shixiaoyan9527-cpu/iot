import type { Project, Device, Member, AuthProject } from "../types";

export const INITIAL_PROJECTS: Project[] = [
  { id: "1", name: "别墅智控", description: "别墅全屋智能设备监控与自动化控制系统", key: "PR_tCQmULaA3Z", deviceCount: 36, memberCount: 2, onlineCount: 34, createdAt: "2024-03-15 09:30:00", updatedAt: "2025-06-20 14:22:00", owned: true },
  { id: "2", name: "F31智能管理", description: "F31型工业设备远程监控与数据采集平台", key: "PR_XReLo5xjpE", deviceCount: 455, memberCount: 13, onlineCount: 421, createdAt: "2024-05-08 11:00:00", updatedAt: "2025-06-18 09:10:00", owned: true },
  { id: "3", name: "星纵C09智能管理", description: "C09系列设备集中管理与运维监控平台", key: "PR_oySHqYrHUE", deviceCount: 389, memberCount: 5, onlineCount: 362, createdAt: "2024-07-22 08:45:00", updatedAt: "2025-06-22 16:55:00", owned: true },
  { id: "4", name: "分体空调控制器测试", description: "分体式空调控制器测试与验证环境", key: "PR_RLPIqYCZca", deviceCount: 0, memberCount: 3, onlineCount: 0, createdAt: "2025-01-10 14:00:00", updatedAt: "2025-06-15 10:30:00", owned: false },
  { id: "5", name: "福海粮油", description: "粮油仓储温湿度监控及库存管理系统", key: "PR_MEoVGRqRE4", deviceCount: 17, memberCount: 4, onlineCount: 15, createdAt: "2025-02-20 09:00:00", updatedAt: "2025-06-21 11:45:00", owned: false },
];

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
];

export const MOCK_MEMBERS: Member[] = [
  { id: "m1", nickname: "张工", account: "zhang.gong", email: "zhang.gong@iotplatform.com", phone: "138****1234", deviceCount: 45, lastAccess: "2025-06-22 16:10:00", editable: true },
  { id: "m2", nickname: "李明", account: "li.ming", email: "li.ming@iotplatform.com", phone: "139****5678", deviceCount: 32, lastAccess: "2025-06-22 15:30:00", editable: true },
  { id: "m3", nickname: "王工程师", account: "wang.engineer", email: "wang.eng@iotplatform.com", phone: "137****9012", deviceCount: 28, lastAccess: "2025-06-21 09:00:00", editable: true },
  { id: "m4", nickname: "陈运维", account: "chen.ops", email: "chen.ops@iotplatform.com", phone: "135****3456", deviceCount: 15, lastAccess: "2025-06-20 14:45:00", editable: false },
  { id: "m5", nickname: "赵经理", account: "zhao.manager", email: "zhao.mgr@iotplatform.com", phone: "136****7890", deviceCount: 8, lastAccess: "2025-06-18 11:20:00", editable: false },
];

export const MOCK_AUTH_PROJECTS: AuthProject[] = [
  { id: "a1", projectName: "别墅智控", projectKey: "PR_tCQmULaA3Z", serverId: "SRV-CN-BJ-001", deployType: "local", deviceUsed: 32, deviceLimit: 50, authDate: "2024-03-15", endDate: "2026-03-15", licenseKey: "LCN-BJ2024-Q2T8M-5K9XW" },
  { id: "a2", projectName: "F31智能管理", projectKey: "PR_XReLo5xjpE", serverId: "SRV-CN-SH-003", deployType: "cloud", deviceUsed: 421, deviceLimit: 500, authDate: "2024-05-08", endDate: "2027-05-08", licenseKey: "LCN-SH2024-R4N6P-8H3YU" },
  { id: "a3", projectName: "星纵C09智能管理", projectKey: "PR_oySHqYrHUE", serverId: "SRV-CN-GZ-007", deployType: "cloud", deviceUsed: 362, deviceLimit: 400, authDate: "2024-07-22", endDate: "2027-07-22", licenseKey: "LCN-GZ2024-J7F3L-2V9AD" },
  { id: "a4", projectName: "分体空调控制器测试", projectKey: "PR_RLPIqYCZca", serverId: "SRV-CN-SZ-002", deployType: "local", deviceUsed: 0, deviceLimit: 100, authDate: "2025-01-10", endDate: "2025-08-10", licenseKey: "LCN-SZ2025-W1K5E-6M4BR" },
  { id: "a5", projectName: "福海粮油", projectKey: "PR_MEoVGRqRE4", serverId: "SRV-CN-FJ-005", deployType: "local", deviceUsed: 15, deviceLimit: 30, authDate: "2025-02-20", endDate: "2026-02-20", licenseKey: "LCN-FJ2025-X8G2T-4Q7NC" },
  { id: "a6", projectName: "智慧园区监控", projectKey: "PR_KmNpQwRtY8", serverId: "SRV-CN-HZ-009", deployType: "cloud", deviceUsed: 88, deviceLimit: 120, authDate: "2025-06-01", endDate: "2026-06-01", licenseKey: "LCN-HZ2025-A3S7D-1F9JK" },
  { id: "a7", projectName: "新能源充电桩管理", projectKey: "PR_ZxAsQwDeVf", serverId: "SRV-CN-CD-011", deployType: "local", deviceUsed: 56, deviceLimit: 80, authDate: "2025-03-10", endDate: "2026-03-10", licenseKey: "LCN-CD2025-N9B4V-6C2WP" },
  { id: "a8", projectName: "冷链物流追踪", projectKey: "PR_HyJuKiLoPm", serverId: "SRV-CN-WH-004", deployType: "cloud", deviceUsed: 23, deviceLimit: 60, authDate: "2024-11-15", endDate: "2025-11-15", licenseKey: "LCN-WH2024-Z5Y8U-3H1QE" },
];
