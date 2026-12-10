/** 侧栏入口图标与旧版外壳的一级入口按钮。 */
import React from 'react'

/** 注册侧传入的导航动作。 */
export interface MultiSessionNavInjected {
  readonly pageId: string
  readonly open: () => void
}

/** 旧版外壳（`sidebar.primary.action`）传入的属性。 */
export interface MultiSessionNavProps extends MultiSessionNavInjected {
  readonly wide: boolean
  readonly primaryPage?: string
}

/** 侧栏面板列表里的图标，规格与其他面板一致。 */
export function MultiSessionGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.2" y="2.2" width="5" height="5" rx="1.2" />
      <rect x="8.8" y="2.2" width="5" height="5" rx="1.2" />
      <rect x="2.2" y="8.8" width="5" height="5" rx="1.2" />
      <rect x="8.8" y="8.8" width="5" height="5" rx="1.2" />
    </svg>
  )
}

/** 旧版外壳的一级入口按钮；新版外壳直接用 `sidebar.panellist` 行。 */
export function MultiSessionNav({ wide, primaryPage, pageId, open }: MultiSessionNavProps) {
  const selected = primaryPage === pageId
  return (
    <button
      type="button"
      data-ms-sidebar-entry
      aria-current={selected ? 'page' : undefined}
      aria-label="多窗口控制台"
      title="多窗口控制台"
      onClick={open}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        width: '100%',
        padding: '8px 12px',
        border: 0,
        background: 'transparent',
        color: 'inherit',
        cursor: 'pointer',
        fontSize: 14,
      }}
    >
      <span aria-hidden="true">▦</span>
      {wide ? <span>多窗口控制台</span> : null}
    </button>
  )
}
