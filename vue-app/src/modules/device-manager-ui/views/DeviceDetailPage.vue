<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Button, Result } from 'ant-design-vue'

const router = useRouter()
</script>

<template>
  <div style="display: flex; align-items: center; justify-content: center; min-height: 400px;">
    <Result status="info" title="设备详情" sub-title="功能开发中，敬请期待">
      <template #extra>
        <Button type="primary" @click="router.back()">返回上一页</Button>
      </template>
    </Result>
  </div>
</template>
