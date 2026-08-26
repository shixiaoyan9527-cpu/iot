import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Project, Device, Member, AuthProject, DeployType, Tenant, Role, SystemUser, Department, RoleGroup, Product, Firmware, Position, AssetBinding, DeviceGroup, GroupDeviceBinding, AppModule, PublicProduct } from '@/types'
import { INITIAL_PROJECTS, MOCK_AUTH_PROJECTS, MOCK_DEVICES, MOCK_MEMBERS, MOCK_TENANTS, MOCK_ROLES, MOCK_SYSTEM_USERS, MOCK_DEPARTMENTS, MOCK_PRODUCTS, MOCK_FIRMWARES, MOCK_POSITIONS, MOCK_ORG_ASSETS, MOCK_DEVICE_GROUPS, MOCK_GROUP_DEVICE_BINDINGS, MOCK_APP_MODULES, MOCK_PUBLIC_PRODUCTS } from '@/data/projects'
import { genKey, generateLicenseKey } from '@/utils'

export const useAppStore = defineStore('app', () => {
  // 当前登录用户（用于权限判断）
  const currentUser = ref<SystemUser | null>(null)
  // 超级管理员判断
  const isSuperAdmin = computed(() =>
    currentUser.value?.type === 'admin' ||
    currentUser.value?.roleList?.some(r => r.name === '超级管理员')
  )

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

  // 角色管理
  const roles = ref<Role[]>([...MOCK_ROLES])

  // 获取应用到项目的角色（用于邀请成员权限下拉）
  const projectRoles = computed(() => roles.value.filter(r => r.applyToProject))

  // 系统用户管理
  const systemUsers = ref<SystemUser[]>([...MOCK_SYSTEM_USERS])
  // 用户类型选项
  const userTypeOptions = ref([
    { label: '超级管理员', value: 'admin' },
    { label: '普通用户', value: 'user' },
  ])

  function addSystemUser(data: Partial<SystemUser>) {
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    systemUsers.value.push({
      id: String(Date.now()),
      name: data.name || '',
      username: data.username || '',
      type: data.type || 'user',
      typeId: data.typeId || 'user',
      status: data.status ?? 1,
      telephone: data.telephone || '',
      email: data.email || '',
      roleList: data.roleList || [],
      orgList: data.orgList || [],
      createTime: now,
    })
  }

  function editSystemUser(id: string, data: Partial<SystemUser>) {
    const idx = systemUsers.value.findIndex(u => u.id === id)
    if (idx >= 0) {
      systemUsers.value[idx] = { ...systemUsers.value[idx], ...data }
    }
  }

  function deleteSystemUser(id: string) {
    systemUsers.value = systemUsers.value.filter(u => u.id !== id)
  }

  function toggleUserStatus(id: string) {
    const u = systemUsers.value.find(u => u.id === id)
    if (u) {
      u.status = u.status === 1 ? 0 : 1
    }
  }

  // 组织管理
  const departments = ref<Department[]>([...MOCK_DEPARTMENTS])

  function addDepartment(data: Partial<Department>) {
    departments.value.push({
      id: String(Date.now()),
      name: data.name || '',
      parentId: data.parentId || '',
      sortIndex: data.sortIndex || 1,
      level: data.level || 1,
    })
  }

  function editDepartment(id: string, data: Partial<Department>) {
    const idx = departments.value.findIndex(d => d.id === id)
    if (idx >= 0) {
      departments.value[idx] = { ...departments.value[idx], ...data }
    }
  }

  function deleteDepartment(id: string) {
    // 递归删除子部门
    const removeChildren = (parentId: string) => {
      departments.value.filter(d => d.parentId === parentId).forEach(d => {
        removeChildren(d.id)
        departments.value = departments.value.filter(x => x.id !== d.id)
      })
    }
    removeChildren(id)
    departments.value = departments.value.filter(d => d.id !== id)
  }

  // 职位管理
  const positions = ref<Position[]>([...MOCK_POSITIONS])

  function addPosition(data: Omit<Position, 'id'>) {
    positions.value.push({
      ...data,
      id: String(Date.now()),
    })
  }

  function editPosition(id: string, data: Partial<Position>) {
    const idx = positions.value.findIndex(p => p.id === id)
    if (idx >= 0) {
      positions.value[idx] = { ...positions.value[idx], ...data }
    }
  }

  function deletePosition(id: string) {
    positions.value = positions.value.filter(p => p.id !== id)
  }

  // 组织资产绑定
  const orgAssets = ref<AssetBinding[]>([...MOCK_ORG_ASSETS])

  function addAssetBinding(data: Omit<AssetBinding, 'id'>) {
    orgAssets.value.push({
      ...data,
      id: String(Date.now()),
    })
  }

  function deleteAssetBinding(id: string) {
    orgAssets.value = orgAssets.value.filter(a => a.id !== id)
  }

  // 角色分组管理
  const roleGroups = ref<RoleGroup[]>([
    { id: "global_role", name: "全部分组", children: [
      { id: "default_group", name: "默认分组" },
      { id: "rg2", name: "管理员分组" },
      { id: "rg3", name: "运维分组" },
    ]},
  ])

  function addRoleGroup(name: string) {
    const newGroup: RoleGroup = { id: String(Date.now()), name, isNew: true }
    roleGroups.value[0].children!.push(newGroup)
  }

  function saveRoleGroup(data: { id: string; name: string }) {
    const children = roleGroups.value[0].children!
    const idx = children.findIndex(g => g.id === data.id)
    if (idx >= 0) {
      children[idx] = { ...children[idx], name: data.name, isNew: false }
    }
  }

  function deleteRoleGroup(id: string) {
    roleGroups.value[0].children = roleGroups.value[0].children!.filter(g => g.id !== id)
  }

  // 产品管理
  const products = ref<Product[]>([...MOCK_PRODUCTS])

  function addProduct(data: Partial<Product>) {
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    products.value.push({
      id: String(Date.now()),
      name: data.name || '',
      description: data.description || '',
      accessType: data.accessType || 'MQTT',
      deviceType: data.deviceType || '传感器',
      status: data.status ?? 1,
      categoryName: data.categoryName || '',
      deviceCount: 0,
      createTime: now,
    })
  }

  function editProduct(id: string, data: Partial<Product>) {
    const idx = products.value.findIndex(p => p.id === id)
    if (idx >= 0) {
      products.value[idx] = { ...products.value[idx], ...data }
    }
  }

  function deleteProduct(id: string) {
    products.value = products.value.filter(p => p.id !== id)
  }

  function toggleProductStatus(id: string) {
    const p = products.value.find(p => p.id === id)
    if (p) {
      p.status = p.status === 1 ? 0 : 1
    }
  }

  // 公共产品管理
  const publicProducts = ref<PublicProduct[]>([...MOCK_PUBLIC_PRODUCTS])
  const currentPublicProduct = ref<PublicProduct | null>(null)

  function addPublicProduct(data: Partial<PublicProduct>) {
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    publicProducts.value.push({
      id: String(Date.now()),
      name: data.name || '',
      manufacturer: data.manufacturer || '',
      model: data.model || '',
      productKey: data.productKey || genKey().replace('PR_', 'PP_'),
      createTime: now,
    })
  }

  function editPublicProduct(id: string, data: Partial<PublicProduct>) {
    const idx = publicProducts.value.findIndex(p => p.id === id)
    if (idx >= 0) {
      publicProducts.value[idx] = { ...publicProducts.value[idx], ...data }
    }
  }

  function deletePublicProduct(id: string) {
    publicProducts.value = publicProducts.value.filter(p => p.id !== id)
  }

  function batchDeletePublicProducts(ids: string[]) {
    publicProducts.value = publicProducts.value.filter(p => !ids.includes(p.id))
  }

  function enterPublicProduct(p: PublicProduct) {
    currentPublicProduct.value = p
  }

  function exitPublicProduct() {
    currentPublicProduct.value = null
  }

  // 固件管理
  const firmwares = ref<Firmware[]>([...MOCK_FIRMWARES])

  function addFirmware(data: Partial<Firmware>) {
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    firmwares.value.push({
      id: String(Date.now()),
      name: data.name || '',
      version: data.version || '',
      productId: data.productId || '',
      productName: data.productName || '',
      signMethod: data.signMethod || 'MD5',
      fileSize: data.fileSize || '0 B',
      description: data.description || '',
      createTime: now,
    })
  }

  function editFirmware(id: string, data: Partial<Firmware>) {
    const idx = firmwares.value.findIndex(f => f.id === id)
    if (idx >= 0) {
      firmwares.value[idx] = { ...firmwares.value[idx], ...data }
    }
  }

  function deleteFirmware(id: string) {
    firmwares.value = firmwares.value.filter(f => f.id !== id)
  }

  // 设备分组管理
  const deviceGroups = ref<DeviceGroup[]>([...MOCK_DEVICE_GROUPS])

  function addDeviceGroup(data: Partial<DeviceGroup>) {
    const now = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
    deviceGroups.value.push({
      id: String(Date.now()),
      name: data.name || '',
      deviceCount: 0,
      description: data.description || '',
      createTime: now,
    })
  }

  function editDeviceGroup(id: string, data: Partial<DeviceGroup>) {
    const idx = deviceGroups.value.findIndex(g => g.id === id)
    if (idx >= 0) {
      deviceGroups.value[idx] = { ...deviceGroups.value[idx], ...data }
    }
  }

  function deleteDeviceGroup(id: string) {
    deviceGroups.value = deviceGroups.value.filter(g => g.id !== id)
    // 同时删除该分组下所有设备绑定关系
    groupDeviceBindings.value = groupDeviceBindings.value.filter(b => b.groupId !== id)
  }

  // 设备列表（供分组页面右侧使用）
  const devices = ref<Device[]>([...MOCK_DEVICES])

  // 分组-设备绑定关系
  const groupDeviceBindings = ref<GroupDeviceBinding[]>([...MOCK_GROUP_DEVICE_BINDINGS])

  // 将设备绑定到分组
  function bindDeviceToGroup(groupId: string, deviceId: string) {
    // 防止重复绑定
    if (groupDeviceBindings.value.some(b => b.groupId === groupId && b.deviceId === deviceId)) return
    groupDeviceBindings.value.push({
      id: String(Date.now()) + '_' + groupId + '_' + deviceId,
      groupId,
      deviceId,
    })
    // 更新分组设备数量
    const group = deviceGroups.value.find(g => g.id === groupId)
    if (group) {
      group.deviceCount = groupDeviceBindings.value.filter(b => b.groupId === groupId).length
    }
  }

  // 将设备从分组解绑（删除绑定关系）
  function unbindDeviceFromGroup(groupId: string, deviceId: string) {
    groupDeviceBindings.value = groupDeviceBindings.value.filter(b => !(b.groupId === groupId && b.deviceId === deviceId))
    // 更新分组设备数量
    const group = deviceGroups.value.find(g => g.id === groupId)
    if (group) {
      group.deviceCount = groupDeviceBindings.value.filter(b => b.groupId === groupId).length
    }
  }

  // 应用模块管理
  const appModules = ref<AppModule[]>([...MOCK_APP_MODULES])

  function addAppModule(data: Partial<AppModule>) {
    appModules.value.push({
      id: String(Date.now()),
      name: data.name || '',
      icon: data.icon || '📦',
      description: data.description || '',
      status: data.status || 'not-added',
      route: data.route || `/app-${String(Date.now())}`,
      version: data.version,
      provider: data.provider,
      children: data.children,
    })
  }

  function enableAppModule(id: string) {
    const app = appModules.value.find(a => a.id === id)
    if (app) app.status = 'enabled'
  }

  function disableAppModule(id: string) {
    const app = appModules.value.find(a => a.id === id)
    if (app) app.status = 'not-added'
  }

  function removeAppModule(id: string) {
    appModules.value = appModules.value.filter(a => a.id !== id)
  }

  function editAppModule(id: string, data: Partial<AppModule>) {
    const idx = appModules.value.findIndex(a => a.id === id)
    if (idx >= 0) {
      appModules.value[idx] = { ...appModules.value[idx], ...data }
    }
  }

  // 应用-设备绑定
  function bindDeviceToApp(appId: string, deviceId: string) {
    const app = appModules.value.find(a => a.id === appId)
    if (app) {
      if (!app.boundDevices) app.boundDevices = []
      if (!app.boundDevices.includes(deviceId)) app.boundDevices.push(deviceId)
    }
  }

  function unbindDeviceFromApp(appId: string, deviceId: string) {
    const app = appModules.value.find(a => a.id === appId)
    if (app && app.boundDevices) {
      app.boundDevices = app.boundDevices.filter(d => d !== deviceId)
    }
  }

  // 大屏伪全屏：隐藏 ProjectShell 顶部导航与侧边栏，让看板页面占满视口
  const dashboardFullscreen = ref(false)
  function toggleDashboardFullscreen() {
    dashboardFullscreen.value = !dashboardFullscreen.value
  }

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

  function login(username?: string) {
    view.value = 'projects'
    // 根据 username 匹配系统用户，用于权限判断
    if (username) {
      currentUser.value = systemUsers.value.find(u => u.username === username) || null
    }
  }
  function logout() { view.value = 'login'; currentProject.value = null; currentMember.value = null; currentUser.value = null }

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
    view, projects, currentProject, currentMember, members, authProjects, tenants, roles, projectRoles,
    systemUsers, userTypeOptions, departments, roleGroups,
    currentUser, isSuperAdmin,
    products, firmwares, positions, orgAssets, deviceGroups, devices, groupDeviceBindings,
    publicProducts, addPublicProduct, editPublicProduct, deletePublicProduct, batchDeletePublicProducts,
    currentPublicProduct, enterPublicProduct, exitPublicProduct,
    appModules, addAppModule, enableAppModule, disableAppModule, removeAppModule, editAppModule, bindDeviceToApp, unbindDeviceFromApp, dashboardFullscreen, toggleDashboardFullscreen,
    login, logout, navigate, enterProject, manageProject,
    createProject, updateProject, removeProject,
    addAuthProject, editAuthProject, deleteAuthProject,
    removeMember, updateMember,
    addTenant, editTenant, deleteTenant, toggleTenantStatus,
    addSystemUser, editSystemUser, deleteSystemUser, toggleUserStatus,
    addDepartment, editDepartment, deleteDepartment,
    addRoleGroup, saveRoleGroup, deleteRoleGroup,
    addProduct, editProduct, deleteProduct, toggleProductStatus,
    addFirmware, editFirmware, deleteFirmware,
    addDeviceGroup, editDeviceGroup, deleteDeviceGroup,
    bindDeviceToGroup, unbindDeviceFromGroup,
    addPosition, editPosition, deletePosition,
    addAssetBinding, deleteAssetBinding,
  }
})
