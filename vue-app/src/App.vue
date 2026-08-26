<script setup lang="ts">
import { computed, ref } from 'vue'
import { RobotOutlined, CloseOutlined, SendOutlined } from '@ant-design/icons-vue'
import { Button, Input, ConfigProvider } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

// 全局中文 locale：让 ant-design-vue 组件（分页 page/goto、表格空态、日期等）显示中文
dayjs.locale('zh-cn')

const chatOpen = ref(false)
const draftMessage = ref('')
const messages = ref([
  { role: 'assistant', text: '您好，我是 AI 智能体助手，可以协助您查询项目、设备、成员和授权信息。' },
  { role: 'assistant', text: '您可以直接描述要处理的问题。' },
])

const canSend = computed(() => draftMessage.value.trim().length > 0)

function toggleChat() {
  chatOpen.value = !chatOpen.value
}

function sendMessage() {
  const text = draftMessage.value.trim()
  if (!text) return
  messages.value.push({ role: 'user', text })
  messages.value.push({ role: 'assistant', text: '已收到您的问题，当前为演示窗口，后续可接入智能体服务处理。' })
  draftMessage.value = ''
}
</script>

<template>
  <ConfigProvider :locale="zhCN">
  <router-view />

  <div class="ai-agent-widget">
    <transition name="agent-panel">
      <section v-if="chatOpen" class="ai-agent-panel" aria-label="AI 智能体聊天窗口">
        <header class="ai-agent-header">
          <div class="ai-agent-title">
            <span class="ai-agent-avatar"><RobotOutlined /></span>
            <div>
              <div class="ai-agent-name">AI 智能体</div>
              <div class="ai-agent-status">在线协助</div>
            </div>
          </div>
          <Button type="text" shape="circle" class="ai-agent-close" @click="chatOpen = false">
            <template #icon><CloseOutlined /></template>
          </Button>
        </header>

        <main class="ai-agent-body">
          <div v-for="(message, index) in messages" :key="index" :class="['ai-agent-message', message.role]">
            {{ message.text }}
          </div>
        </main>

        <footer class="ai-agent-footer">
          <Input
            v-model:value="draftMessage"
            placeholder="输入问题，按 Enter 发送"
            class="ai-agent-input"
            @keyup.enter="sendMessage"
          />
          <Button type="primary" shape="circle" :disabled="!canSend" @click="sendMessage">
            <template #icon><SendOutlined /></template>
          </Button>
        </footer>
      </section>
    </transition>

    <button class="ai-agent-trigger" type="button" aria-label="打开 AI 智能体聊天窗口" @click="toggleChat">
      <RobotOutlined />
    </button>
  </div>
  </ConfigProvider>
</template>

<style scoped>
.ai-agent-widget {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 14px;
  font-family: Inter, PingFang SC, Microsoft YaHei, sans-serif;
}
.ai-agent-trigger {
  width: 52px;
  height: 52px;
  border: 0;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, #1677ff 0%, #0f5fd7 100%);
  box-shadow: 0 10px 24px rgba(22, 119, 255, .28);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  transition: transform .18s ease, box-shadow .18s ease;
}
.ai-agent-trigger:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 30px rgba(22, 119, 255, .36);
}
.ai-agent-panel {
  width: 360px;
  height: 460px;
  background: #fff;
  border: 1px solid #e6f0ff;
  border-radius: 10px;
  box-shadow: 0 18px 48px rgba(16, 36, 72, .18);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.ai-agent-header {
  height: 64px;
  padding: 0 14px 0 16px;
  background: linear-gradient(135deg, #f7fbff 0%, #eef6ff 100%);
  border-bottom: 1px solid #e6f0ff;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ai-agent-title {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ai-agent-avatar {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: #1677ff;
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
}
.ai-agent-name {
  color: #262626;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}
.ai-agent-status {
  color: #52c41a;
  font-size: 12px;
  line-height: 18px;
}
.ai-agent-close {
  color: #8c8c8c;
}
.ai-agent-body {
  flex: 1;
  padding: 16px;
  background: #fafcff;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ai-agent-message {
  max-width: 86%;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.55;
  word-break: break-word;
}
.ai-agent-message.assistant {
  align-self: flex-start;
  color: #262626;
  background: #fff;
  border: 1px solid #edf2f7;
}
.ai-agent-message.user {
  align-self: flex-end;
  color: #fff;
  background: #1677ff;
}
.ai-agent-footer {
  padding: 12px;
  border-top: 1px solid #edf2f7;
  background: #fff;
  display: flex;
  gap: 10px;
  align-items: center;
}
.ai-agent-input {
  flex: 1;
}
.agent-panel-enter-active,
.agent-panel-leave-active {
  transition: opacity .18s ease, transform .18s ease;
}
.agent-panel-enter-from,
.agent-panel-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(.98);
}
@media (max-width: 520px) {
  .ai-agent-widget {
    right: 16px;
    bottom: 16px;
  }
  .ai-agent-panel {
    width: calc(100vw - 32px);
    height: 430px;
  }
}
</style>
