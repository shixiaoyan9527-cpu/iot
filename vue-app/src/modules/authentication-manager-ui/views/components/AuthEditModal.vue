<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { Modal, Input, Button, Space, Typography, Radio, DatePicker } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'
import { SafetyCertificateOutlined, CloudOutlined, HomeOutlined } from '@ant-design/icons-vue'

import dayjs from 'dayjs'

function formatDate(v: Dayjs | string | undefined): string {
  if (!v) return ''
  if (typeof v === 'string') return v
  return v.format('YYYY-MM-DD')
}

const props = defineProps<{
  open: boolean
  editingId: string | null
  form: {
    projectName: string; projectKey: string; deployType: 'local' | 'cloud'
    serverId: string; deviceLimit: string; authDate: string; endDate: string; licenseKey: string
    smsTotal: string
  }
}>()
const emit = defineEmits<{
  'update:open': [v: boolean]
  submit: [d: typeof props.form]
}>()

const visible = ref(props.open)
const localForm = ref({ ...props.form })
const localAuthDate = ref<Dayjs | string | undefined>(props.form.authDate ? dayjs(props.form.authDate) : undefined)
const localEndDate = ref<Dayjs | string | undefined>(props.form.endDate ? dayjs(props.form.endDate) : undefined)
const isEdit = computed(() => !!props.editingId)

watch(() => props.open, v => visible.value = v)
watch(visible, v => emit('update:open', v))
watch(() => props.form, f => { localForm.value = { ...f }; localAuthDate.value = f.authDate ? dayjs(f.authDate) : undefined; localEndDate.value = f.endDate ? dayjs(f.endDate) : undefined })

function handleOk() {
  if (!localForm.value.projectName.trim() || !localForm.value.projectKey.trim() || !localForm.value.serverId.trim() || !localForm.value.deviceLimit) return
  emit('submit', {
    ...localForm.value,
    authDate: formatDate(localAuthDate.value),
    endDate: formatDate(localEndDate.value),
  })
  visible.value = false
}

function generateLic() {
  const id = localForm.value.serverId.trim()
  if (!id) return
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const seg = () => Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
  const region = (id.split("-")[2] || "XX").toUpperCase()
  const year = String(new Date().getFullYear()).slice(2)
  localForm.value.licenseKey = `LCN-${region}${year}-${seg()}-${seg()}`
}
</script>

<script lang="ts">
export default { name: 'AuthEditModal' }
</script>

<template>
  <Modal v-model:open="visible" :title="isEdit ? '编辑授权' : '新增授权'" :width="600" wrapClassName="auth-edit-modal" @ok="handleOk" okText="确认" cancelText="取消">
    <Space direction="vertical" :size="16" style="width: 100%;">
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          <Typography.Text class="auth-form-label">项目名称 <span style="color:#ff4d4f;">*</span></Typography.Text>
          <Input v-model:value="localForm.projectName" class="auth-form-control" size="large" placeholder="请输入项目名称" />
        </div>
        <div>
          <Typography.Text class="auth-form-label">项目 Key <span style="color:#ff4d4f;">*</span></Typography.Text>
          <Input v-model:value="localForm.projectKey" class="auth-form-control" size="large" placeholder="请输入项目 Key" />
        </div>
      </div>
      <div>
        <Typography.Text class="auth-form-label">部署方式</Typography.Text>
        <Radio.Group v-model:value="localForm.deployType" class="auth-form-control" button-style="solid" size="large">
          <Radio.Button value="local" @click="localForm.serverId = ''"><HomeOutlined /> 本地部署</Radio.Button>
          <Radio.Button value="cloud" @click="localForm.serverId = 'SRV-CLOUD-001'"><CloudOutlined /> 云平台</Radio.Button>
        </Radio.Group>
      </div>
      <div>
        <Typography.Text class="auth-form-label">服务器 ID <span style="color:#ff4d4f;">*</span></Typography.Text>
        <Input v-model:value="localForm.serverId" class="auth-form-control" size="large" placeholder="如 SRV-CN-BJ-001" />
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          <Typography.Text class="auth-form-label">设备授权数量 <span style="color:#ff4d4f;">*</span></Typography.Text>
          <Input v-model:value="localForm.deviceLimit" class="auth-form-control" size="large" type="number" placeholder="如 100" />
        </div>
        <div>
          <Typography.Text class="auth-form-label">短信授权数量</Typography.Text>
          <Input v-model:value="localForm.smsTotal" class="auth-form-control" size="large" type="number" placeholder="如 500" />
        </div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div>
          <Typography.Text class="auth-form-label">授权日期</Typography.Text>
          <DatePicker v-model:value="localAuthDate" class="auth-form-control" size="large" style="width: 100%;" format="YYYY/MM/DD" placeholder="年/月/日" />
        </div>
        <div>
          <Typography.Text class="auth-form-label">到期时间</Typography.Text>
          <DatePicker v-model:value="localEndDate" class="auth-form-control" size="large" style="width: 100%;" format="YYYY/MM/DD" placeholder="年/月/日" />
        </div>
      </div>
      <div>
        <Typography.Text class="auth-form-label">授权码</Typography.Text>
        <Space.Compact style="width: 100%;">
          <Input v-model:value="localForm.licenseKey" class="auth-form-control" size="large" placeholder="点击右侧按钮生成" readonly style="flex: 1;" />
          <Button class="auth-form-control" size="large" type="primary" ghost @click="generateLic"><SafetyCertificateOutlined /> {{ isEdit ? '更新授权码' : '生成授权码' }}</Button>
        </Space.Compact>
      </div>
    </Space>
  </Modal>
</template>

<style scoped>
:global(.auth-edit-modal),
:global(.auth-edit-modal .ant-modal),
:global(.auth-edit-modal .ant-modal-title),
:global(.auth-edit-modal .ant-modal-content),
:global(.auth-edit-modal .ant-modal-body),
:global(.auth-edit-modal .ant-modal-footer),
:global(.auth-edit-modal .ant-typography),
:global(.auth-edit-modal .ant-input),
:global(.auth-edit-modal .ant-picker),
:global(.auth-edit-modal .ant-picker-input > input),
:global(.auth-edit-modal .ant-radio-button-wrapper),
:global(.auth-edit-modal .ant-btn) {
  font-family: Inter, PingFang SC, Microsoft YaHei, sans-serif;
}
.auth-form-label {
  display: block;
  margin-bottom: 6px;
  color: #262626;
  font-family: Inter, PingFang SC, Microsoft YaHei, sans-serif;
  font-size: 15px;
  font-weight: 400;
}
.auth-form-control,
.auth-form-control :deep(input),
.auth-form-control :deep(.ant-picker-input > input),
.auth-form-control :deep(.ant-radio-button-wrapper),
.auth-form-control :deep(.ant-btn) {
  font-family: Inter, PingFang SC, Microsoft YaHei, sans-serif;
}
</style>
