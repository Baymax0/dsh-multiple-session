import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
// The published primitives package is a shell-internal bundle whose styling and
// third-party imports only exist inside the Harness frontend; tests stub the one
// component the pane renders so jsdom can mount the real pane code.
vi.mock('@deepseek-ai/dsh-client-ui-primitives', () => ({
  MarkdownText: ({ text }: { text: string }) => React.createElement('span', null, text),
}))
import { MultiSessionNav } from '../src/client/MultiSessionNav.tsx'
import { MultiSessionPage } from '../src/client/MultiSessionPage.tsx'
import { createMultiSessionNavigation } from '../src/client/navigation.ts'
import { setPanes } from '../src/client/pane-store.ts'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

class TestResizeObserver {
  readonly observe = vi.fn()
  readonly unobserve = vi.fn()
  readonly disconnect = vi.fn()
}

globalThis.ResizeObserver = TestResizeObserver as never

const emptySessions = {
  ids: [],
  byId: {},
  current: undefined,
  phase: 'ready',
  subagentsByParent: {},
  jobsBySession: {},
  currentAddress: undefined,
}

describe('shell adapters', () => {
  let root: Root | undefined
  let container: HTMLDivElement | undefined

  afterEach(() => {
    if (root !== undefined) act(() => { root?.unmount() })
    container?.remove()
    root = undefined
    container = undefined
  })

  it('keeps the legacy primary-page selection contract', () => {
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => {
      root?.render(<MultiSessionNav
        wide
        primaryPage="multiple-session"
        pageId="multiple-session"
        open={vi.fn()}
      />)
    })
    expect(container.querySelector('[aria-current="page"]')).not.toBeNull()
  })

  it('tracks open state for shells without a layout panel API', () => {
    const navigation = createMultiSessionNavigation()
    expect(navigation.isOpen()).toBe(false)
    navigation.open()
    expect(navigation.isOpen()).toBe(true)
    navigation.close()
    expect(navigation.isOpen()).toBe(false)
  })

  it('shows the Chinese empty-state instruction', () => {
    setPanes([])
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => {
      root?.render(<MultiSessionPage
        useSessions={select => select(emptySessions as never)}
        getSession={() => undefined}
        getChat={() => undefined}
        getSessionStatus={() => undefined}
        getModelDirectory={() => undefined}
        listCommands={async () => []}
        listPermissionOptions={async () => []}
        openInMain={() => {}}
      />)
    })
    expect(container.textContent).toContain('将左侧边栏中的对话拖到这里，即可开始多窗口视图。')
  })

  it('renders the add button without a page title', () => {
    setPanes([])
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => {
      root?.render(<MultiSessionPage
        useSessions={select => select(emptySessions as never)}
        getSession={() => undefined}
        getChat={() => undefined}
        getSessionStatus={() => undefined}
        getModelDirectory={() => undefined}
        listCommands={async () => []}
        listPermissionOptions={async () => []}
        openInMain={() => {}}
      />)
    })
    expect(container.querySelector('[data-ms-add-pane]')).not.toBeNull()
    expect(container.textContent).not.toContain('多窗口控制台')
  })
})
