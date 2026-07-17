<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { ApiOutlined } from '@ant-design/icons-vue'
import { Button, Input, Typography, Space, Card } from 'ant-design-vue'

const router = useRouter()
const store = useAppStore()
const username = ref('admin')
const password = ref('password')

function handleLogin() {
  store.login(username.value)
  router.push('/projects')
}
</script>

<template>
  <div style="min-height: 100vh; background: #f0f2f5; display: flex; align-items: center; justify-content: center;">
    <Card :body-style="{ padding: '40px' }" style="width: 420px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <Space align="center" :size="12">
          <div style="width: 40px; height: 40px; background: #1677ff; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
            <ApiOutlined style="font-size: 22px; color: #fff;" />
          </div>
          <span style="font-size: 22px; font-weight: 700; color: #1677ff;">星纵物联AIOT平台</span>
        </Space>
      </div>
      <Space direction="vertical" :size="20" style="width: 100%;">
        <div>
          <Typography.Text style="display: block; margin-bottom: 6px; font-size: 15px;">账号</Typography.Text>
          <Input v-model:value="username" size="large" placeholder="请输入账号" />
        </div>
        <div>
          <Typography.Text style="display: block; margin-bottom: 6px; font-size: 15px;">密码</Typography.Text>
          <Input.Password v-model:value="password" size="large" placeholder="请输入密码" @keyup.enter="handleLogin" />
        </div>
        <Button type="primary" size="large" block @click="handleLogin" style="height: 44px; font-size: 16px; margin-top: 8px;">
          登 录
        </Button>
      </Space>
    </Card>
  </div>
</template>
