<script setup lang="ts">
import { ref, computed } from 'vue'
import { Modal, Input, Table, Empty, Select, Button } from 'ant-design-vue'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons-vue'
import type { Key } from 'ant-design-vue/es/table/interface'

// ==================== Props 定义 ====================
const props = withDefaults(defineProps<{
  visible: boolean          // 弹窗显隐
  title?: string            // 弹窗标题
  dataSource: any[]         // 可选列表数据（未过滤）
  columns: any[]            // 表格列配置
  width?: number            // 弹窗宽度(px)
  rowKey?: string           // 行唯一标识字段
  showSearch?: boolean      // 是否显示搜索栏
  searchFields?: { label: string; value: string }[] // 搜索字段下拉选项
  searchPlaceholder?: string // 搜索关键词提示文案
  searchMode?: 'include' | 'exclude' // 搜索模式：包含/不包含
}>(), {
  title: '添加绑定',
  width: 720,
  rowKey: 'id',
  showSearch: false,
  searchFields: () => [],
  searchPlaceholder: '请输入关键字',
  searchMode: 'include',
})

// ==================== Events 定义 ====================
const emit = defineEmits<{
  (e: 'confirm', selectedIds: string[]): void
  (e: 'cancel'): void
  (e: 'search', params: { field: string; keyword: string }): void
}>()

// ==================== Slots 定义 ====================
// #bodyCell="{ column, record }" — 自定义表格单元格渲染

// ==================== 内部状态 ====================
const searchField = ref(props.searchFields.length > 0 ? props.searchFields[0].value : '')
const searchKeyword = ref('')
const searchModeVal = ref<'include' | 'exclude'>(props.searchMode)
const selectedKeys = ref<string[]>([])

// 搜索过滤后的数据（支持包含/不包含模式）
const filteredData = computed(() => {
  if (!searchKeyword.value.trim()) return props.dataSource
  const kw = searchKeyword.value.toLowerCase()
  // 按选中的搜索字段过滤；若未配置 searchFields 则全字段模糊搜索
  if (props.searchFields.length > 0 && searchField.value) {
    return props.dataSource.filter(item => {
      const fieldVal = String(item[searchField.value] ?? '').toLowerCase()
      // 状态字段特殊处理：中文关键词映射
      if (searchField.value === 'status') {
        const statusMap: Record<string, string> = { '在线': 'online', '离线': 'offline', '告警': 'alert' }
        const mapped = statusMap[kw] || kw
        const match = fieldVal.includes(mapped) || fieldVal.includes(kw)
        return searchModeVal.value === 'include' ? match : !match
      }
      const match = fieldVal.includes(kw)
      return searchModeVal.value === 'include' ? match : !match
    })
  }
  // 无 searchFields 配置时全字段模糊搜索
  return props.dataSource.filter(item => {
    const name = String(item.name ?? '').toLowerCase()
    const type = String(item.type ?? '').toLowerCase()
    const product = String(item.product ?? '').toLowerCase()
    const match = name.includes(kw) || type.includes(kw) || product.includes(kw)
    return searchModeVal.value === 'include' ? match : !match
  })
})

// 搜索提交
function handleSearch() {
  emit('search', { field: searchField.value, keyword: searchKeyword.value })
}

// 重置搜索
function resetSearch() {
  searchKeyword.value = ''
  searchField.value = props.searchFields.length > 0 ? props.searchFields[0].value : ''
  searchModeVal.value = 'include'
}

// 确认绑定
function handleConfirm() {
  if (selectedKeys.value.length === 0) {
    return // 不做任何提示，由父组件处理
  }
  emit('confirm', selectedKeys.value)
}

// 取消/关闭
function handleCancel() {
  searchKeyword.value = ''
  searchField.value = props.searchFields.length > 0 ? props.searchFields[0].value : ''
  searchModeVal.value = 'include'
  selectedKeys.value = []
  emit('cancel')
}

// 弹窗关闭时重置状态
function handleAfterClose() {
  searchKeyword.value = ''
  searchField.value = props.searchFields.length > 0 ? props.searchFields[0].value : ''
  searchModeVal.value = 'include'
  selectedKeys.value = []
}

defineExpose({
  searchField,
  searchKeyword,
  searchModeVal,
  selectedKeys,
  filteredData,
})
</script>

<template>
  <Modal
    :open="visible"
    :title="title"
    :width="width"
    @ok="handleConfirm"
    @cancel="handleCancel"
    :destroyOnClose="true"
    okText="确认"
    cancelText="取消"
    :afterClose="handleAfterClose"
  >
    <!-- 搜索栏（支持字段选择 + 包含/不包含模式） -->
    <div style="margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
      <Select
        v-if="searchFields.length > 0"
        v-model:value="searchField"
        style="width: 130px;"
        :options="searchFields"
      />
      <Select
        v-model:value="searchModeVal"
        style="width: 110px;"
        :options="[{ label: '包含', value: 'include' }, { label: '不包含', value: 'exclude' }]"
      />
      <Input
        v-model:value="searchKeyword"
        :placeholder="searchPlaceholder"
        allowClear
        style="width: 220px;"
        @pressEnter="handleSearch"
      >
        <template #suffix><SearchOutlined /></template>
      </Input>
      <Button type="primary" @click="handleSearch"><SearchOutlined /> 搜索</Button>
      <Button @click="resetSearch"><ReloadOutlined /> 重置</Button>
    </div>

    <!-- 可选表格（带 Checkbox 多选） -->
    <Table
      :columns="columns"
      :data-source="filteredData"
      :row-key="rowKey"
      :scroll="{ y: 360 }"
      :row-selection="{ selectedRowKeys: selectedKeys, onChange: (keys: Key[]) => selectedKeys = keys as string[] }"
      :pagination="{ pageSize: 10, size: 'small', showTotal: (total: number) => '共 ' + total + ' 条' }"
      size="small"
    >
      <template #bodyCell="{ column, record }">
        <slot name="bodyCell" :column="column" :record="record" />
      </template>
    </Table>

    <!-- 空状态 -->
    <Empty v-if="filteredData.length === 0" style="margin-top: 40px;" description="暂无可选择的数据" />

    <!-- 已选计数 -->
    <div v-if="selectedKeys.length > 0" style="margin-top: 12px; font-size: 13px; color: #8c8c8c;">
      已选择 {{ selectedKeys.length }} 条数据
    </div>
  </Modal>
</template>
