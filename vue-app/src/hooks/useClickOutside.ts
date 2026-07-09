import { onMounted, onBeforeUnmount, type Ref } from 'vue'

/**
 * 点击元素外部区域时触发回调，用于关闭下拉面板
 * @param el - 目标元素 ref 或组件实例（取其 $el）
 * @param callback - 点击外部时执行
 */
export function useClickOutside(el: Ref<HTMLElement | null>, callback: () => void) {
  function handler(e: MouseEvent) {
    if (!el.value) return
    const target = e.target as Node
    if (!el.value.contains(target)) {
      callback()
    }
  }

  onMounted(() => {
    // 延迟绑定避免打开面板的 click 事件冒泡到 document 立即触发关闭
    setTimeout(() => document.addEventListener('click', handler), 0)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('click', handler)
  })
}
