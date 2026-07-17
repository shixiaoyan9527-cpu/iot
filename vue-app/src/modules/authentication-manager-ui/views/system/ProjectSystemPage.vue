<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '@/stores/app'
import {
  UserOutlined, LockOutlined, SafetyCertificateOutlined,
  LayoutOutlined, SnippetsOutlined, TeamOutlined, RightOutlined,
} from '@ant-design/icons-vue'
import { Menu, MenuItem } from 'ant-design-vue'
import { PROJECT_SYSTEM_SIDEBAR } from '@/constants/sidebar'
import UserTab from '@/modules/authentication-manager-ui/views/system/UserTab.vue'
import OrgTab from '@/modules/authentication-manager-ui/views/system/OrgTab.vue'
import RoleTab from '@/modules/authentication-manager-ui/views/system/RoleTab.vue'

// 图标映射
const ICON_MAP: Record<string, any> = {
  Users: UserOutlined, Team: TeamOutlined, Lock: LockOutlined,
  Shield: SafetyCertificateOutlined, Layout: LayoutOutlined,
  ScrollText: SnippetsOutlined,
}

const store = useAppStore()
const activeKey = ref('users')
const rolePermissionActive = ref(false)
</script>

<template>
  <div style="height: 100%; display: flex; overflow: hidden;">
    <!-- 项目级系统管理侧边栏 -->
    <div style="width: 200px; background: #fff; border-right: 1px solid #f0f0f0; flex-shrink: 0; display: flex; flex-direction: column;">
      <Menu :selectedKeys="[activeKey]" mode="inline" :style="{ borderRight: 0 }" @click="({ key }) => activeKey = String(key)">
        <MenuItem v-for="item in PROJECT_SYSTEM_SIDEBAR" :key="item.key">
          <template #icon><component :is="ICON_MAP[item.icon]" /></template>
          <span>{{ item.label }}</span>
        </MenuItem>
      </Menu>
    </div>
    <!-- 内容区域 -->
    <div style="flex: 1; background: #f0f2f5; overflow-y: auto;">
      <!-- 用户管理 -->
      <div v-if="activeKey === 'users'" style="padding: 16px 24px 24px;">
        <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
          <span>项目系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">用户管理</span>
        </div>
        <UserTab />
      </div>

      <!-- 组织管理 -->
      <div v-if="activeKey === 'org'" style="padding: 16px 24px 24px; height: calc(100vh - 112px);">
        <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
          <span>项目系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">组织管理</span>
        </div>
        <OrgTab style="height: calc(100% - 40px);" />
      </div>

      <!-- 角色管理 -->
      <div v-if="activeKey === 'roles'" style="padding: 16px 24px 24px; height: calc(100vh - 112px);">
        <div v-if="!rolePermissionActive" style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 20px;">
          <span>项目系统管理</span><RightOutlined style="font-size: 12px;" /><span style="color: #262626;">角色管理</span>
        </div>
        <RoleTab style="height: calc(100% - 40px);" @permission-active="(v: boolean) => rolePermissionActive = v" />
      </div>

      <!-- 占位：菜单管理、权限管理、日志管理 -->
      <div v-else style="padding: 32px; text-align: center; color: #8c8c8c; font-size: 16px;">
        {{ PROJECT_SYSTEM_SIDEBAR.find(s => s.key === activeKey)?.label }} 功能开发中
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(.ant-menu-inline) { border-right: 0; }
</style>
