<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import { useAppStore } from '@/stores/app'
import { Button, Input, Table, Space, Modal, Form, Popconfirm, message, Empty, Tree, Tag } from 'ant-design-vue'
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, FormOutlined, CopyOutlined, RightOutlined } from '@ant-design/icons-vue'
import type { Role, RoleGroup } from '@/types'
import RolePermissionPage from './RolePermissionPage.vue'

const store = useAppStore()
const emit = defineEmits(['permission-active'])
// 右侧搜索
const searchKeyword = ref('')
const queryParams = ref<{ groupId?: string }>({})

// 左侧分组
const searchGroupValue = ref('')
const selectedGroupKeys = ref<string[]>(['default_group'])
const expandedGroupKeys = ref<string[]>(['global_role'])
const selectId = ref('')        // 正在编辑的分组 ID
const addName = ref('')         // 编辑/新增的分组名字
const inputRef = ref<any>()

const groupTreeData = computed(() => {
  const search = searchGroupValue.value.trim()
  if (!search) return store.roleGroups
  // 搜索过滤
  return store.roleGroups.map(g => ({
    ...g,
    children: g.children?.filter(c => c.name.includes(search)),
  })).filter(g => g.children?.length)
})

// 过滤角色列表
const filteredRoles = computed(() => {
  let list = store.roles
  const gid = queryParams.value.groupId
  if (gid) {
    list = list.filter(r => r.groupId === gid)
  }
  if (searchKeyword.value.trim()) {
    const kw = searchKeyword.value.toLowerCase()
    list = list.filter(r => r.name.includes(kw) || r.id.includes(kw) || r.description.includes(kw))
  }
  return list
})

// 弹窗
const showModal = ref(false)
const modalType = ref<'add' | 'edit'>('add')
const currentRole = ref<Role | null>(null)
const activePermissionRole = ref<Role | null>(null)
const formRef = ref()
const formData = ref({
  name: '',
  id: '',
  description: '',
})

function selectGroup(id: string | string[]) {
  if (typeof id === 'string') {
    selectedGroupKeys.value = [id]
  }
  if (id === 'global_role' || (Array.isArray(id) && id[0] === 'global_role')) {
    queryParams.value = {}
  } else {
    const gid = Array.isArray(id) ? id[0] : id
    queryParams.value = { groupId: gid }
  }
}

function addGroup() {
  expandedGroupKeys.value = ['global_role']
  addName.value = ''
  const newId = 'new_' + Date.now()
  store.roleGroups[0].children!.splice(1, 0, { id: newId, name: '', isNew: true })
  selectId.value = newId
  nextTick(() => {
    setTimeout(() => inputRef.value?.focus(), 300)
  })
}

function saveGroup(data: any) {
  if (addName.value.trim()) {
    store.saveRoleGroup({ id: data.id, name: addName.value.trim() })
    message.success('保存成功')
  } else if (data.isNew) {
    const idx = store.roleGroups[0].children!.findIndex((g: any) => g.id === data.id)
    if (idx >= 0) store.roleGroups[0].children!.splice(idx, 1)
  }
  setTimeout(() => { selectId.value = '' }, 200)
}

function editGroup(data: any) {
  selectId.value = data.id
  addName.value = data.name
  nextTick(() => inputRef.value?.focus())
}

function deleteGroup(id: string, isNew?: boolean) {
  if (isNew) {
    const idx = store.roleGroups[0].children!.findIndex((g: any) => g.id === id)
    if (idx >= 0) store.roleGroups[0].children!.splice(idx, 1)
    return
  }
  store.deleteRoleGroup(id)
  message.success('删除成功')
  if (selectedGroupKeys.value[0] === id) {
    selectedGroupKeys.value = ['default_group']
    queryParams.value = {}
  }
}

function openAddRole() {
  modalType.value = 'add'
  currentRole.value = null
  formData.value = { name: '', id: '', description: '' }
  showModal.value = true
}

function openEditRole(role: Role) {
  modalType.value = 'edit'
  currentRole.value = role
  formData.value = {
    name: role.name,
    id: role.id,
    description: role.description,
  }
  showModal.value = true
}

function submitRole() {
  formRef.value?.validate().then(() => {
    // 模拟
    message.success(modalType.value === 'add' ? '新增成功' : '编辑成功')
    showModal.value = false
  }).catch(() => {})
}

function handleDelete(role: Role) {
  // 模拟删除（实际没有删除角色的 store 方法，追加时处理）
  message.success('删除成功')
}

function getActions(role: Role) {
  return [
    {
      key: 'update',
      icon: EditOutlined,
      title: '编辑',
      onClick: () => openEditRole(role),
    },
    {
      key: 'detail',
      icon: FormOutlined,
      title: '权限分配',
      onClick: () => { activePermissionRole.value = role; emit('permission-active', true) },
    },
    {
      key: 'copy',
      icon: CopyOutlined,
      title: '复制',
      onClick: () => message.info('复制角色（功能开发中）'),
    },
    {
      key: 'delete',
      icon: DeleteOutlined,
      title: '删除',
      danger: true,
      popConfirm: {
        title: '确认删除该角色？',
        onConfirm: () => handleDelete(role),
      },
    },
  ]
}

const columns = [
  { title: '角色标识', dataIndex: 'id', key: 'id', width: 140, ellipsis: true },
  { title: '角色名称', dataIndex: 'name', key: 'name', width: 140, ellipsis: true },
  { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
  { title: '操作', key: 'action', width: 160, fixed: 'right' as const },
]

onMounted(() => {
  selectedGroupKeys.value = ['default_group']
})
</script>

<template>
  <!-- 权限分配二级内容（保持在菜单内容区，不覆盖整个屏幕） -->
  <div v-if="activePermissionRole" style="display: flex; flex-direction: column; height: 100%; overflow-y: auto;">
    <!-- 面包屑 + 返回 -->
    <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 8px;">
      <a @click="() => { activePermissionRole = null; emit('permission-active', false) }" style="color: #8c8c8c; cursor: pointer;">角色管理</a>
      <RightOutlined style="font-size: 12px;" />
      <span style="color: #262626;">权限分配 - {{ activePermissionRole.name }}</span>
    </div>
    <div style="flex: 1; min-height: 0; background: #fff; border-radius: 2px;">
      <RolePermissionPage :role="activePermissionRole" @back="() => { activePermissionRole = null; emit('permission-active', false) }" />
    </div>
  </div>
  <!-- 角色列表页 -->
  <div v-else style="display: flex; background: #fff; height: 100%;">
    <!-- 左侧：角色分组 -->
    <div style="width: 300px; border-right: 1px solid #f0f0f0; padding: 16px; display: flex; flex-direction: column; min-height: 0;">
      <Input v-model:value="searchGroupValue" placeholder="搜索分组" allowClear
        style="margin-bottom: 12px;">
        <template #suffix><SearchOutlined /></template>
      </Input>
      <Button type="primary" block style="margin-bottom: 12px;" @click="addGroup">
        <PlusOutlined /> 新增分组
      </Button>
      <div style="flex: 1; min-height: 0; overflow-y: auto;">
        <Tree
          v-if="store.roleGroups[0]?.children?.length"
          :default-expanded-keys="['global_role']"
          :field-names="{ title: 'name', key: 'id', children: 'children' }"
          :selected-keys="selectedGroupKeys"
          v-model:expandedKeys="expandedGroupKeys"
          :tree-data="groupTreeData"
          :show-line="{ showLeafIcon: false }"
          block-node
          @select="selectGroup"
        >
          <template #title="item">
            <div v-if="selectId === item.data.id" style="display: flex; gap: 4px;">
              <Input
                ref="inputRef"
                v-model:value="addName"
                :maxlength="64"
                size="small"
                @blur="() => saveGroup(item.data)"
                @pressEnter="() => saveGroup(item.data)"
              />
            </div>
            <div v-else style="display: flex; align-items: center; justify-content: space-between; width: 100%;"
              @click="() => selectGroup(item.data.id)">
              <span v-if="!item?.children" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;">
                {{ item.name }}
              </span>
              <span v-else style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">{{ item.name }}</span>
              <Space v-if="!item?.children && item.id !== 'default_group'" :size="0" style="flex-shrink: 0; margin-left: 4px;"
                @click.stop>
                <Popconfirm title="确认删除该分组？" @confirm="deleteGroup(item.data.id, item.data.isNew)">
                  <a style="color: #bfbfbf; padding: 0 4px; font-size: 13px;">删除</a>
                </Popconfirm>
                <a style="color: #bfbfbf; padding: 0 4px; font-size: 13px;" @click.stop="editGroup(item.data)">编辑</a>
              </Space>
            </div>
          </template>
        </Tree>
        <Empty v-else style="margin-top: 80px;" description="暂无分组" />
      </div>
    </div>

    <!-- 右侧：角色列表 -->
    <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; padding: 16px;">
      <!-- 搜索 -->
      <div style="display: flex; gap: 12px; margin-bottom: 12px;">
        <Input v-model:value="searchKeyword" placeholder="搜索角色标识/名称/描述" allowClear style="flex: 1;">
          <template #suffix><SearchOutlined /></template>
        </Input>
        <Button type="primary" @click="openAddRole"><PlusOutlined /> 新增角色</Button>
      </div>

      <!-- 表格 -->
      <div style="flex: 1; min-height: 0;">
        <Table :columns="columns" :data-source="filteredRoles" row-key="id"
          :pagination="{ pageSize: 12, pageSizeOptions: ['12','24','48','96'], showTotal: (total: number, range: [number, number]) => `第 ${range[0]} - ${range[1]} 条/总共 ${total} 条` }">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'action'">
              <Space :size="16">
                <template v-for="act in getActions(record)" :key="act.key">
                  <j-permission-button type="link" style="padding:0"
                    :tooltip="{ title: act.title }"
                    :danger="act.danger || false"
                    :popConfirm="act.popConfirm"
                    @click="!act.popConfirm ? act.onClick() : undefined">
                    <template #icon><component :is="act.icon" /></template>
                  </j-permission-button>
                </template>
              </Space>
            </template>
          </template>
        </Table>
      </div>
    </div>

    <!-- 新增/编辑角色弹窗 -->
    <Modal v-model:open="showModal" :title="modalType === 'add' ? '新增角色' : '编辑角色'" :width="520"
      @ok="submitRole" @cancel="showModal = false" okText="确认" cancelText="取消" destroyOnClose>
      <Form ref="formRef" :model="formData" layout="vertical" style="margin-top: 12px;">
        <Form.Item name="id" label="角色标识" :rules="[{ required: true, message: '请输入角色标识' }, { max: 64, message: '最多64个字符' }]">
          <Input v-model:value="formData.id" placeholder="请输入角色标识（如 admin、operator）" :disabled="modalType === 'edit'" :maxlength="64" />
        </Form.Item>
        <Form.Item name="name" label="角色名称" :rules="[{ required: true, message: '请输入角色名称' }, { max: 64, message: '最多64个字符' }]">
          <Input v-model:value="formData.name" placeholder="请输入角色名称" :maxlength="64" />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea v-model:value="formData.description" placeholder="请输入角色描述" :rows="3" :maxlength="200" />
        </Form.Item>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
:deep(.ant-tree .ant-tree-node-content-wrapper) { flex: 1; min-width: 0; }
:deep(.ant-tree-treenode) { width: 100%; }
</style>
