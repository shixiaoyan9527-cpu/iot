<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Card, Tag, Button, Popconfirm } from 'ant-design-vue'
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons-vue'
import type { AppModule } from '@/types'

const router = useRouter()

const props = defineProps<{
  app: AppModule
}>()

const emit = defineEmits<{
  add: [id: string]
  remove: [id: string]
}>()

// hover 状态控制
const isHovered = ref(false)
</script>

<template>
  <Card
    size="small"
    hoverable
    :body-style="{ padding: '0', position: 'relative' }"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <!-- 卡片右上角状态标签 -->
    <Tag
      :color="app.status === 'enabled' ? 'green' : 'default'"
      style="position: absolute; top: 8px; right: 8px; font-size: 12px; z-index: 1;"
    >
      {{ app.status === 'enabled' ? '已启用' : '未添加' }}
    </Tag>

    <!-- 中间图片区域 -->
    <div :style="{
      width: '100%', height: 120, borderRadius: 0,
      background: app.status === 'enabled' ? '#e6f4ff' : '#f5f5f5',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 48, overflow: 'hidden',
    }">
      {{ app.icon }}
    </div>

    <!-- 底部应用名称 -->
    <div style="padding: 12px 16px; text-align: center; font-weight: 600; font-size: 14px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
      {{ app.name }}
    </div>

    <!-- 子菜单标签 -->
    <div v-if="app.children && app.children.length > 0" style="padding: 0 12px 10px; text-align: center;">
      <span style="font-size: 12px; color: #8c8c8c;">
        {{ app.children.map(c => c.name).join('、') }}
      </span>
    </div>

    <!-- hover 操作区：根据状态区分显示 -->
    <div
      :style="{
        position: 'absolute', top: '40px', right: '8px',
        display: 'flex', gap: '4px',
        opacity: isHovered ? 1 : 0,
        transition: 'opacity 0.2s',
        zIndex: 2,
      }"
    >
      <!-- 未添加状态：显示添加icon -->
      <template v-if="app.status === 'not-added'">
        <Button type="text" size="small" @click="emit('add', app.id)" style="color: #1677ff;">
          <PlusOutlined />
        </Button>
      </template>

      <!-- 已启用状态：显示编辑icon和移除icon -->
      <template v-else>
        <Button type="text" size="small" @click="router.push('/app-detail/' + app.id)">
          <EditOutlined />
        </Button>
        <Popconfirm
          title="确认移除该应用？移除后该应用功能将不可用。"
          @confirm="emit('remove', app.id)"
          placement="topRight"
        >
          <Button type="text" size="small" danger>
            <DeleteOutlined />
          </Button>
        </Popconfirm>
      </template>
    </div>
  </Card>
</template>
