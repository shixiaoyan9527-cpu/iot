<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { Button, Input, Typography, Space, Card, Modal, message } from 'ant-design-vue'
import { RightOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const store = useAppStore()
const member = computed(() => store.currentMember!)
const project = computed(() => store.currentProject!)

// 设置表单：进入页面时用当前成员数据初始化
const settingsForm = ref({ nickname: '', account: '', email: '', phone: '' })
function resetSettingsForm() {
  const m = store.currentMember
  settingsForm.value = {
    nickname: m?.nickname ?? '', account: m?.account ?? '',
    email: m?.email ?? '', phone: m?.phone ?? '',
  }
}
resetSettingsForm()
watch(() => store.currentMember?.id, resetSettingsForm)

// 保存设置：写回 store，跨页生效
function saveSettings() {
  if (!store.currentMember) return
  if (!settingsForm.value.nickname.trim()) {
    message.warning('昵称不能为空')
    return
  }
  store.updateMember(store.currentMember.id, { ...settingsForm.value })
  message.success('保存成功')
}

function goBack() {
  store.currentMember = null
  router.push('/project-mgmt')
}

const showRemoveMemberModal = ref(false)
function doRemoveMember() {
  if (store.currentMember) store.removeMember(store.currentMember.id)
  showRemoveMemberModal.value = false
  router.push('/project-mgmt')
}
</script>

<template>
  <div style="padding: 16px 24px 24px;">
    <!-- 顶部模块 -->
    <div style="background: #fff; margin: -16px -24px 16px; padding: 16px 24px 24px; border-bottom: 1px solid #f0f0f0;">
      <div style="display: flex; align-items: center; gap: 6px; font-size: 15px; color: #8c8c8c; margin-bottom: 16px;">
        <span>物联网</span><RightOutlined style="font-size: 12px;" />
        <a class="breadcrumb-link" @click="router.push('/projects')">我的项目</a><RightOutlined style="font-size: 12px;" />
        <a class="breadcrumb-link" @click="router.push('/project-mgmt')">{{ project?.name }}</a><RightOutlined style="font-size: 12px;" />
        <a class="breadcrumb-link" @click="goBack">项目设置</a><RightOutlined style="font-size: 12px;" />
        <span style="color: #262626;">用户详情</span>
      </div>
      <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
        <Button @click="goBack">返回</Button>
        <Typography.Title :level="3" style="margin: 0;">{{ member?.nickname }}</Typography.Title>
      </div>
      <Typography.Text type="secondary" style="display: block;">用户ID: {{ member?.id?.replace('m', 'user-') }}</Typography.Text>
    </div>

    <!-- 设置内容（直接展示，无 Tab 切换） -->
    <Card :body-style="{ padding: '24px' }" style="max-width: 480px;">
      <Space direction="vertical" :size="16" style="width: 100%;">
        <div v-for="row in [{label:'昵称',key:'nickname'},{label:'账号',key:'account'},{label:'邮箱',key:'email'},{label:'手机号',key:'phone'}]" :key="row.key" style="display: flex; align-items: center; gap: 16px;">
          <span style="width: 72px; text-align: right; font-weight: 500;">{{ row.label }}</span>
          <Input v-model:value="settingsForm[row.key as keyof typeof settingsForm]" size="large" style="flex: 1;" />
        </div>
        <div style="padding-left: 88px; display: flex; gap: 12px; align-items: center;">
          <Button type="primary" @click="saveSettings">保存</Button>
          <Button danger style="border-color: #ff4d4f; color: #ff4d4f;" @click="showRemoveMemberModal = true">移除成员</Button>
        </div>
      </Space>
    </Card>

    <!-- 移除成员确认弹窗 -->
    <Modal v-model:open="showRemoveMemberModal" title="移除成员" :width="400" @ok="doRemoveMember" @cancel="showRemoveMemberModal = false" okText="确认移除" cancelText="取消">
      <p>确定要移除成员 <b>{{ member?.nickname }}</b> 吗？</p>
    </Modal>
  </div>
</template>

<style scoped>
.breadcrumb-link { color: #8c8c8c; cursor: pointer; }
.breadcrumb-link:hover { color: #1677ff; }
</style>
