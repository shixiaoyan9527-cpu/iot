import type { SidebarEntry, Lang } from "../types";
import {
  Home, Database, Activity, AlertTriangle, GitBranch, Radio,
  ArrowUpRight, SlidersHorizontal, Folder, Store, Bell, Download,
  Settings, Users, Lock, Shield, Layout, HardDrive, MessageSquare, ScrollText, Image,
} from "lucide-react";

export const DEVICE_SIDEBAR: SidebarEntry[] = [
  { type: "item", icon: Home, label: "首页", key: "home" },
  {
    type: "group", icon: Database, label: "设备管理", key: "device-mgmt",
    children: [
      { icon: Database, label: "设备列表", key: "devices" },
      { icon: Folder, label: "产品管理", key: "products" },
      { icon: Store, label: "设备分组", key: "groups" },
    ],
  },
  {
    type: "group", icon: Activity, label: "运维管理", key: "ops",
    children: [
      { icon: Activity, label: "运维概览", key: "ops-overview" },
      { icon: Settings, label: "远程配置", key: "remote-config" },
      { icon: Download, label: "固件升级", key: "firmware" },
    ],
  },
  {
    type: "group", icon: AlertTriangle, label: "告警中心", key: "alerts",
    children: [
      { icon: AlertTriangle, label: "告警记录", key: "alert-records" },
      { icon: Bell, label: "通知配置", key: "notify-config" },
    ],
  },
  { type: "item", icon: ArrowUpRight, label: "北向输出", key: "northbound" },
  {
    type: "group", icon: GitBranch, label: "规则引擎", key: "rules",
    children: [
      { icon: GitBranch, label: "场景联动", key: "scenes" },
      { icon: Settings, label: "数据流转", key: "data-flow" },
    ],
  },
  { type: "item", icon: Radio, label: "数据采集", key: "data" },
  { type: "item", icon: SlidersHorizontal, label: "项目设置", key: "project-mgmt" },
];

export const SYSTEM_SIDEBAR = [
  { icon: Settings, label: "基本配置", key: "basic" },
  { icon: Users, label: "用户管理", key: "users" },
  { icon: Lock, label: "角色管理", key: "roles" },
  { icon: Shield, label: "权限管理", key: "perms" },
  { icon: Layout, label: "布局管理", key: "layout" },
  { icon: HardDrive, label: "数据管理", key: "data" },
  { icon: MessageSquare, label: "消息管理", key: "message" },
  { icon: ScrollText, label: "日志管理", key: "logs" },
  { icon: Image, label: "文件管理", key: "files" },
  { icon: Shield, label: "授权管理", key: "auth-mgmt" },
];

export const LANG_LABELS: Record<Lang, string> = { zh: "中文", en: "English" };
