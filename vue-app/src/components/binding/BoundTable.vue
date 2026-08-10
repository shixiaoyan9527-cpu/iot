<script setup lang="ts">
import { ref, computed } from 'vue'
import { Button, Table, Empty, Popconfirm, Space, Input, Select, Dropdown, Menu, MenuItem, Modal } from 'ant-design-vue'
import { DisconnectOutlined, LinkOutlined, SearchOutlined, ReloadOutlined, DownOutlined, SwapOutlined } from '@ant-design/icons-vue'
import type { Key } from 'ant-design-vue/es/table/interface'
import type { TablePaginationConfig } from 'ant-design-vue'

// ==================== Props 定义 ====================
const props = withDefaults(defineProps<{
  columns: any[]            // 表格列配置
  dataSource: any[]         // 数据源
  rowKey?: string           // 行唯一标识字段
  addBtnText?: string       // 添加绑定按钮文案
  showBatchAction?: boolean // 是否显示批量操作按钮
  batchActionText?: string  // 批量操作按钮文案
  emptyText?: string        // 空状态文案
  pagination?: false | TablePaginationConfig // 分页配置
  scroll?: object           // 表格滚动配置
  size?: 'small' | 'middle' | 'large' // 表格尺寸
  showSearch?: boolean      // 是否显示搜索栏
  searchFields?: { label: string; value: string }[] // 搜索字段选项
  searchPlaceholder?: string // 搜索关键词提示文案
  batchMoveGroups?: { id: string; name: string }[] // 批量移动可选分组列表
}>(), {
  rowKey: 'id',
  addBtnText: '添加绑定',
  showBatchAction: true,
  batchActionText: '批量操作',
  emptyText: '暂无绑定数据',
  pagination: () => ({ pageSize: 8, size: 'small', showTotal: (total: number) => `共 ${total} 条` }),
  scroll: () => ({ x: 500 }),
  size: 'small',
  showSearch: false,
  searchFields: () => [],
  searchPlaceholder: '请输入关键字',
  batchMoveGroups: () => [],
})

// ==================== Events 定义 ====================
const emit = defineEmits<{
  (e: 'add'): void
  (e: 'unbind', record: any): void
  (e: 'batchUnbind', ids: string[]): void
  (e: 'batchMove', params: { ids: string[]; targetGroupId: string }): void
  (e: 'search', params: { field: string; keyword: string }): void
}>()

// ==================== Slots 定义 ====================
// #bodyCell="{ column, record }" — 自定义表格单元格渲染
// #emptyExtra — 空状态额外内容

// ==================== 内部状态 ====================
const selectedRowKeys = ref<string[]>([])

// 搜索栏状态
const searchField = ref(props.searchFields.length > 0 ? props.searchFields[0].value : '')
const searchKeyword = ref('')

// 批量移动弹窗状态
const showMoveModal = ref(false)
const moveTargetGroupId = ref('')

// 搜索过滤后的数据
const filteredData = computed(() => {
  if (!props.showSearch || !searchKeyword.value.trim()) return props.dataSource
  const kw = searchKeyword.value.toLowerCase()
  return props.dataSource.filter(item => {
    const fieldVal = String(item[searchField.value] ?? '').toLowerCase()
    return fieldVal.includes(kw)
  })
})

// row-selection 配置
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: Key[]) => { selectedRowKeys.value = keys as string[] },
}))

// 批量操作菜单点击
function handleBatchMenuClick({ key }: { key: string }) {
  if (selectedRowKeys.value.length === 0) return
  if (key === 'unbind') {
    emit('batchUnbind', selectedRowKeys.value)
    selectedRowKeys.value = []
  } else if (key === 'move') {
    moveTargetGroupId.value = ''
    showMoveModal.value = true
  }
}

// 确认批量移动
function confirmBatchMove() {
  if (!moveTargetGroupId.value) return
  emit('batchMove', { ids: selectedRowKeys.value, targetGroupId: moveTargetGroupId.value })
  selectedRowKeys.value = []
  showMoveModal.value = false
}

// 搜索提交
function handleSearch() {
  emit('search', { field: searchField.value, keyword: searchKeyword.value })
}

// 重置搜索
function resetSearch() {
  searchKeyword.value = ''
  searchField.value = props.searchFields.length > 0 ? props.searchFields[0].value : ''
}

// 单条解绑
function handleUnbind(record: any) {
  emit('unbind', record)
}

// 添加绑定
function handleAdd() {
  emit('add')
}

defineExpose({
  selectedRowKeys,
  searchField,
  searchKeyword,
  filteredData,
})
</script>

<template>
  <div style="flex: 1; min-width: 0; display: flex; flex-direction: column;">
    <!-- 搜索栏 + 操作按钮（同行布局） -->
    <div style="margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between;">
      <!-- 左侧：搜索区域 -->
      <div v-if="showSearch" style="display: flex; align-items: center; gap: 8px;">
        <Select
          v-if="searchFields.length > 0"
          v-model:value="searchField"
          style="width: 130px;"
          :options="searchFields"
        />
        <Input
          v-model:value="searchKeyword"
          :placeholder="searchPlaceholder"
          allowClear
          style="width: 220px;"
          @pressEnter="handleSearch"
        />
        <Button type="primary" @click="handleSearch"><SearchOutlined /> 搜索</Button>
        <Button @click="resetSearch"><ReloadOutlined /> 重置</Button>
      </div>

      <!-- 右侧：操作按钮区域 -->
      <div style="display: flex; align-items: center; gap: 8px;">
        <!-- 批量操作下拉按钮 -->
        <Dropdown v-if="showBatchAction" :trigger="['click']">
          <Button :disabled="selectedRowKeys.length === 0">
            {{ batchActionText }}
            {{ selectedRowKeys.length ? `(${selectedRowKeys.length})` : '' }}
            <DownOutlined />
          </Button>
          <template #overlay>
            <a-menu @click="handleBatchMenuClick">
              <a-menu-item key="unbind"><DisconnectOutlined style="margin-right:8px;" />批量解绑</a-menu-item>
              <a-menu-item key="move"><SwapOutlined style="margin-right:8px;" />批量移动</a-menu-item>
            </a-menu>
          </template>
        </Dropdown>
        <!-- 添加绑定按钮 -->
        <Button type="primary" @click="handleAdd">
          <LinkOutlined />
          {{ addBtnText }}
        </Button>
      </div>
    </div>

    <!-- 有数据时：显示表格 -->
    <template v-if="filteredData.length > 0">
      <Table
        :columns="columns"
        :data-source="filteredData"
        :row-key="rowKey"
        :scroll="scroll"
        :row-selection="rowSelection"
        :pagination="pagination"
        :size="size"
      >
        <template #bodyCell="{ column, record }">
          <!-- 默认操作列：Popconfirm 解绑 -->
          <template v-if="column.key === 'action'">
            <Popconfirm title="确认解绑？" @confirm="handleUnbind(record)">
              <Button type="link" size="small" danger>解绑</Button>
            </Popconfirm>
          </template>
          <!-- 其他列：由父组件通过slot自定义 -->
          <slot v-else name="bodyCell" :column="column" :record="record" />
        </template>
      </Table>
    </template>

    <!-- 无数据时：空状态 -->
    <template v-else>
      <div style="text-align: center; padding: 60px 0; color: #8c8c8c;">
        <Empty :description="emptyText" :image="Empty.PRESENTED_IMAGE_SIMPLE" />
        <slot name="emptyExtra">
          <Button type="primary" style="margin-top: 16px;" @click="handleAdd">
            <LinkOutlined />
            {{ addBtnText }}
          </Button>
        </slot>
      </div>
    </template>

    <!-- 批量移动弹窗 -->
    <slot name="moveModal">
      <!-- 默认批量移动弹窗（父组件可通过 slot 自定义） -->
      <Modal v-model:open="showMoveModal" title="批量移动" :width="480"
        @ok="confirmBatchMove" @cancel="showMoveModal = false" okText="确认" cancelText="取消">
        <div style="padding: 12px 0;">
          <div style="margin-bottom: 16px;">
            已选择 <span style="font-weight: 600; color: #1677ff;">{{ selectedRowKeys.length }}</span> 台设备，请选择目标分组：
          </div>
          <Select
            v-model:value="moveTargetGroupId"
            placeholder="请选择目标分组"
            style="width: 100%;"
            :options="batchMoveGroups.map(g => ({ value: g.id, label: g.name }))"
          />
        </div>
      </Modal>
    </slot>
  </div>
</template>
