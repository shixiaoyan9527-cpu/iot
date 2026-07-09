<script setup lang="ts">
import { Button, Result } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const props = defineProps<{ label: string }>()
const router = useRouter()
</script>

<template>
  <div style="display: flex; align-items: center; justify-content: center; min-height: 400px;">
    <Result status="info" :title="label" sub-title="功能开发中，敬请期待">
      <template #extra>
        <Button @click="router.push('/devices')">返回设备列表</Button>
      </template>
    </Result>
  </div>
</template>
