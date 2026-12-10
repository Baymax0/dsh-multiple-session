/** 没有任何 layout API 的极老外壳上使用的开关状态。 */
export interface MultiSessionNavigation {
  readonly open: () => void
  readonly close: () => void
  readonly isOpen: () => boolean
}

/** 创建一个插件生命周期内的导航控制器。 */
export function createMultiSessionNavigation(): MultiSessionNavigation {
  let open = false
  return {
    open: () => { open = true },
    close: () => { open = false },
    isOpen: () => open,
  }
}
