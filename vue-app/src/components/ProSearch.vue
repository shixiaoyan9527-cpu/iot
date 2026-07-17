<template>
  <div :class="{ 'j-advanced-search-warp': true, 'no-margin': noMargin }">
    <j-advanced-search
      :target='target'
      :type='type'
      :columns='columns'
      :style='myStyles'
      @search='searchSubmit'
      ref="searchRef"
    />
  </div>
</template>

<script setup lang='ts' name='ProSearch'>
import { PropType, computed, ref } from 'vue'

interface Emit {
  (e: 'search', data: any): void
}

const props = defineProps({
  columns: {
    type: Array as PropType<any[]>,
    default: () => [],
    required: true
  },
  type: {
    type: String,
    default: 'advanced'
  },
  target: {
    type: String,
    default: '',
    required: true
  },
  noMargin: {
    type: Boolean,
    default: false
  },
  style: {
    type: [String, Object],
    default: () => ({
      paddingTop: '18px',
      paddingBottom: '18px',
    })
  }
})

const emit = defineEmits<Emit>()

const searchRef = ref()

const myStyles = computed(() => {
  if (typeof props.style === 'object' && props.style !== null) {
    return {
      paddingTop: '18px',
      paddingBottom: '18px',
      ...(props.style as Record<string, any>)
    }
  }
  return props.style
})

/**
 * 提交搜索
 */
const searchSubmit = (data: any) => {
  emit('search', data)
}

const reset = () => {
  searchRef.value?.reset?.()
}

const setValues = (data: any) => {
  searchRef.value?.setValues?.(data)
}

defineExpose({ reset, setValues })
</script>

<style scoped>
.no-margin :deep(.JSearch-warp) {
  margin: 0;
}
</style>
