/// <reference types="vite/client" />
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module '@jetlinks-web/components' {
  import type { Plugin } from 'vue'
  const components: Plugin
  export default components
  export const AIcon: any
  export const JProTable: any
  export const JPermissionButton: any
  export const JAdvancedSearch: any
  export const JEllipsis: any
  export const JBadgeStatus: any
  export const JEmpty: any
  export const FullPage: any
  export const PageContainer: any
}

declare module '@jetlinks-web/hooks' {
  export const usePermission: any
}

declare module '@jetlinks-web/core' {
  export const request: any
}

declare module '@jetlinks-web/utils' {
  export const onlyMessage: any
}
