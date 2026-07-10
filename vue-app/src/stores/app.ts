import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Project, Device, Member, AuthProject, DeployType, Tenant } from '@/types'
import { INITIAL_PROJECTS, MOCK_AUTH_PROJECTS, MOCK_DEVICES, MOCK_MEMBERS, MOCK_TENANTS } from '@/data/projects'
import { genKey, generateLicenseKey } from '@/utils'

export const useAppStore = defineStore('app', () => {
  // 路由
  const view = ref<string>('login')
  // 项目数据
  const projects = ref<Project[]>([...INITIAL_PROJECTS])
  const currentProject = ref<Project | null>(null)
  const currentMember = ref<Member | null>(null)
  // 项目成员（响应式，供项目设置页与用户详情页共享）
  const members = ref<Member[]>([...MOCK_MEMBERS])
  // 授权管理
  const authProjects = ref<AuthProject[]>([...MOCK_AUTH_PROJECTS])

  // 租户管理
  const tenants = ref<Tenant[]>([...MOCK_TENANTS])

  function addTenant(data: Omit<Tenant, 'id' | 'createdAt'>) {
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    tenants.value.push({
      ...data,
      id: String(Date.now()),
      createdAt: now,
    })
  }

  function editTenant(id: string, data: Partial<Tenant>) {
    const idx = tenants.value.findIndex(t => t.id === id)
    if (idx >= 0) {
      tenants.value[idx] = { ...tenants.value[idx], ...data }
    }
  }

  function deleteTenant(id: string) {
    tenants.value = tenants.value.filter(t => t.id !== id)
  }

  function toggleTenantStatus(id: string) {
    const t = tenants.value.find(t => t.id === id)
    if (t) {
      t.status = t.status === 'enabled' ? 'disabled' : 'enabled'
    }
  }

  function login() { view.value = 'projects' }
  function logout() { view.value = 'login'; currentProject.value = null; currentMember.value = null }

  function navigate(v: string) { view.value = v }
  function enterProject(p: Project) { currentProject.value = p; view.value = 'devices' }
  function manageProject(p: Project) { currentProject.value = p; view.value = 'project-mgmt' }

  function createProject(name: string, description: string) {
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    const p: Project = {
      id: String(Date.now()), name, description, key: genKey(), deviceCount: 0, memberCount: 1, onlineCount: 0,
      createdAt: now, updatedAt: now, owned: true,
    }
    projects.value = [p, ...projects.value]
  }

  function updateProject(updates: Partial<Project>) {
    if (!currentProject.value) return
    const updated = { ...currentProject.value, ...updates, updatedAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-') }
    currentProject.value = updated
    projects.value = projects.value.map(p => p.id === updated.id ? updated : p)
  }

  function removeProject(id: string) {
    projects.value = projects.value.filter(p => p.id !== id)
    view.value = 'projects'
  }

  function addAuthProject(data: { projectName: string; projectKey: string; deployType: DeployType; serverId: string; deviceLimit: string; authDate: string; endDate: string; licenseKey: string; smsTotal: string }) {
    const now = new Date().toISOString().slice(0, 10)
    authProjects.value.push({
      id: String(Date.now()), projectName: data.projectName, projectKey: data.projectKey,
      deployType: data.deployType, serverId: data.serverId.trim(), deviceUsed: 0,
      deviceLimit: Number(data.deviceLimit), authDate: data.authDate || now,
      endDate: data.endDate || now,
      licenseKey: data.licenseKey || generateLicenseKey(data.serverId.trim()),
      smsUsed: 0, smsTotal: Number(data.smsTotal) || 0,
    })
  }

  function editAuthProject(id: string, data: { projectName: string; projectKey: string; deployType: DeployType; serverId: string; deviceLimit: string; authDate: string; endDate: string; licenseKey: string; smsTotal: string }) {
    const now = new Date().toISOString().slice(0, 10)
    const idx = authProjects.value.findIndex(p => p.id === id)
    if (idx >= 0) {
      authProjects.value[idx] = { ...authProjects.value[idx], ...data, deviceLimit: Number(data.deviceLimit), authDate: data.authDate || now, endDate: data.endDate || now, smsTotal: Number(data.smsTotal) || 0 }
    }
  }

  function deleteAuthProject(id: string) {
    authProjects.value = authProjects.value.filter(p => p.id !== id)
  }

  // 移除项目成员：按 id 过滤，同步维护当前项目成员数
  function removeMember(id: string) {
    if (!members.value.some(m => m.id === id)) return
    members.value = members.value.filter(m => m.id !== id)
    if (currentProject.value && currentProject.value.memberCount > 0) {
      updateProject({ memberCount: currentProject.value.memberCount - 1 })
    }
    // 若删除的是当前正在查看的成员，清空引用避免悬空
    if (currentMember.value?.id === id) currentMember.value = null
  }

  // 更新成员信息（用户详情-设置 Tab 保存）
  function updateMember(id: string, updates: Partial<Member>) {
    const idx = members.value.findIndex(m => m.id === id)
    if (idx < 0) return
    const updated = { ...members.value[idx], ...updates }
    members.value[idx] = updated
    if (currentMember.value?.id === id) currentMember.value = updated
  }

  return {
    view, projects, currentProject, currentMember, members, authProjects, tenants,
    login, logout, navigate, enterProject, manageProject,
    createProject, updateProject, removeProject,
    addAuthProject, editAuthProject, deleteAuthProject,
    removeMember, updateMember,
    addTenant, editTenant, deleteTenant, toggleTenantStatus,
  }
})
