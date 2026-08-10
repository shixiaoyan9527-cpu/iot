<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import { Input, Button, Spin, Empty, Tree } from 'ant-design-vue'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons-vue'
import type { Component } from 'vue'

// ==================== Props 定义 ====================
interface FieldNamesConfig {
  key: string
  title: string
  children?: string
}

const props = withDefaults(defineProps<{
  treeData: any[]            // Ant Design Tree 格式的树数据
  searchPlaceholder?: string // 搜索提示文案
  showAddBtn?: boolean       // 是否显示新增按钮
  addBtnText?: string        // 新增按钮文案
  width?: number             // 面板宽度(px)
  fieldNames?: FieldNamesConfig // Tree 字段映射
  showLine?: object | boolean // 是否显示连接线
  title?: string             // 面板标题
  titleIcon?: Component      // 标题图标组件
  defaultSelectedKey?: string // 默认选中节点key
  defaultExpandedKeys?: string[] // 默认展开的keys
}>(), {
  searchPlaceholder: '搜索',
  showAddBtn: true,
  addBtnText: '新增',
  width: 280,
  fieldNames: () => ({ key: 'id', title: 'name' }),
  showLine: () => ({ showLeafIcon: false }),
  title: '',
  defaultSelectedKey: '',
  defaultExpandedKeys: () => [],
})

// ==================== Events 定义 ====================
const emit = defineEmits<{
  (e: 'select', keys: string[]): void
  (e: 'add', parent?: any): void
  (e: 'edit', node: any): void
  (e: 'delete', node: any): void
  (e: 'expand', keys: string[]): void
}>()

// ==================== 内部状态 ====================
const searchValue = ref('')
const selectedKeys = ref<string[]>([])
const expandedKeys = ref<string[]>([])
const loading = ref(false)

// 提取字段名配置为常量，避免模板中访问 props 的类型问题
const keyField = computed(() => props.fieldNames.key || 'id')
const titleField = computed(() => props.fieldNames.title || 'name')

// 搜索过滤树（保留匹配节点的祖先路径）
const filteredTree = computed(() => {
  if (!searchValue.value.trim()) return props.treeData
  const kw = searchValue.value.toLowerCase()

  // 递归收集所有节点ID与名称映射
  const flatNodes = new Map<string, { id: string; name: string; parentId?: string }>()
  const collectNodes = (nodes: any[], parentId?: string) => {
    for (const n of nodes) {
      const id = n[keyField.value] as string
      const name = n[titleField.value] as string
      flatNodes.set(id, { id, name, parentId })
      if (n.children?.length) collectNodes(n.children, id)
    }
  }
  collectNodes(props.treeData)

  // 找出匹配节点 + 所有祖先节点
  const matchSet = new Set<string>()
  flatNodes.forEach((node) => {
    if (node.name.toLowerCase().includes(kw)) {
      matchSet.add(node.id)
      // 向上追溯祖先
      let current = node
      while (current.parentId && flatNodes.has(current.parentId)) {
        matchSet.add(current.parentId)
        current = flatNodes.get(current.parentId)!
      }
    }
  })

  // 递归过滤树
  const filterTree = (nodes: any[]): any[] => {
    return nodes
      .filter(n => matchSet.has(n[keyField.value] as string))
      .map(n => ({
        ...n,
        children: filterTree(n.children || []),
      }))
  }
  return filterTree(props.treeData)
})

// 选中节点
function onSelect(keys: string[]) {
  if (keys.length) selectedKeys.value = keys
  emit('select', selectedKeys.value)
}

// 展开/折叠
function onExpand(keys: string[]) {
  expandedKeys.value = keys
  emit('expand', keys)
}

// 新增按钮
function handleAdd() {
  emit('add')
}

// 初始化默认选中
onMounted(() => {
  nextTick(() => {
    // 设置默认展开
    if (props.defaultExpandedKeys.length) {
      expandedKeys.value = [...props.defaultExpandedKeys]
    } else if (props.treeData.length) {
      // 默认展开第一级
      expandedKeys.value = props.treeData.map(t => t[keyField.value] as string)
    }
    // 设置默认选中
    if (props.defaultSelectedKey) {
      selectedKeys.value = [props.defaultSelectedKey]
    } else if (props.treeData.length) {
      selectedKeys.value = [props.treeData[0][keyField.value] as string]
    }
    emit('select', selectedKeys.value)
  })
})

// 暴露给父组件的状态和方法
defineExpose({
  selectedKeys,
  expandedKeys,
  searchValue,
  filteredTree,
})
</script>

<template>
  <div
    :style="{ width: width + 'px', borderRight: '1px solid #f0f0f0', padding: '16px', display: 'flex', flexDirection: 'column', minHeight: 0 }"
  >
    <!-- 标题区域 -->
    <div
      v-if="title"
      style="font-size: 14px; font-weight: 600; margin-bottom: 12px; display: flex; align-items: center; gap: 6px;"
    >
      <component :is="titleIcon" v-if="titleIcon" style="color: #1677ff;" />
      {{ title }}
    </div>

    <!-- 搜索框 -->
    <Input
      v-model:value="searchValue"
      :placeholder="searchPlaceholder"
      allowClear
      style="margin-bottom: 12px;"
    >
      <template #suffix><SearchOutlined /></template>
    </Input>

    <!-- 新增按钮 -->
    <Button
      v-if="showAddBtn"
      type="primary"
      block
      style="margin-bottom: 8px;"
      @click="handleAdd"
    >
      <slot name="addBtnIcon">
        <PlusOutlined />
      </slot>
      {{ addBtnText }}
    </Button>

    <!-- 树区域 -->
    <div style="flex: 1; min-height: 0; overflow-y: auto;">
      <Spin :spinning="loading">
        <div v-if="filteredTree.length > 0">
          <a-tree
            :tree-data="filteredTree"
            :selected-keys="selectedKeys"
            v-model:expandedKeys="expandedKeys"
            :show-line="showLine"
            :field-names="fieldNames"
            block-node
            @select="onSelect"
            @expand="onExpand"
            style="font-size: 14px;"
          >
            <!-- 自定义节点内容：使用 title slot，通过 id 和 name 字段展示 -->
            <template #title="nodeInfo">
              <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                <!-- 显示节点名称：nodeInfo 中包含 id 和 name（由 fieldNames 映射） -->
                <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  {{ nodeInfo[titleField] || nodeInfo.name || nodeInfo.title || '' }}
                </span>
                <slot name="nodeActions" :node="nodeInfo">
                  <!-- 默认不显示操作按钮，由父组件通过slot传入 -->
                </slot>
              </div>
            </template>
          </a-tree>
        </div>
        <Empty v-else style="margin-top: 80px;" description="暂无数据" />
      </Spin>
    </div>
  </div>
</template>

<style scoped>
:deep(.ant-tree .ant-tree-node-content-wrapper) { flex: 1; min-width: 0; }
</style>
