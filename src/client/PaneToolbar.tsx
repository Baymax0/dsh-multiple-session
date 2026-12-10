/**
 * Compact per-pane controls: permission preset, model route, and reasoning
 * effort. All three write through the same public surfaces as the main
 * conversation (session.command('/permission ...') and the shared
 * ModelDirectory), so the pane and the main view stay on one source of truth.
 */
import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type {
  ModelProviderGroup, ModelSelection,
} from '@deepseek-ai/dsh-api-remotes/client'
import type { SessionFace } from '@deepseek-ai/dsh-api-session-controller/client'
import type {
  ModelDirectory, ModelDirectoryState,
} from '@deepseek-ai/dsh-client-ui-model-selection/client'

/** One selectable permission preset from the process catalog. */
export interface PermissionOption {
  readonly value: string
  readonly name: string
}

/** Whole `permissions` projection: the durable current value only (0.2 shape). */
interface PermissionSelectionView {
  readonly currentValue: string
}

interface PaneToolbarProps {
  readonly session: SessionFace
  readonly directory: ModelDirectory | undefined
  readonly permissionOptions: readonly PermissionOption[]
}

const EMPTY_MODELS: ModelDirectoryState = {
  current: null,
  routable: null,
  groups: [],
  failures: [],
  status: 'idle',
  pending: null,
  error: null,
}

/** Bind a bare observable to React without pulling in web-react. */
function useObservable<T>(source: { getSnapshot(): T; subscribe(fn: () => void): () => void } | undefined, fallback: T): T {
  const subscribe = useMemo(
    () => (source === undefined ? () => () => {} : (fn: () => void) => source.subscribe(fn)),
    [source],
  )
  const getSnapshot = useMemo(
    () => (source === undefined ? () => fallback : () => source.getSnapshot()),
    [source, fallback],
  )
  return useSyncExternalStore(subscribe, getSnapshot, () => fallback)
}

/** Stable key for one provider/model row. */
function modelKey(providerId: string, modelId: string): string {
  return `${providerId}\u0000${modelId}`
}

function groupModels(groups: readonly ModelProviderGroup[]): ReadonlyArray<{ provider: string; modelId: string; name: string; reasoningEfforts: readonly string[]; defaultEffort: string | undefined }> {
  const rows: Array<{ provider: string; modelId: string; name: string; reasoningEfforts: readonly string[]; defaultEffort: string | undefined }> = []
  for (const group of groups) {
    const models = (group.models ?? []) as ReadonlyArray<{
      id: string
      name: string
      reasoning?: { efforts: ReadonlyArray<{ id: string }>; defaultEffort?: string }
    }>
    for (const model of models) {
      rows.push({
        provider: group.id,
        modelId: model.id,
        name: model.name,
        reasoningEfforts: model.reasoning?.efforts.map(effort => effort.id) ?? [],
        defaultEffort: model.reasoning?.defaultEffort,
      })
    }
  }
  return rows
}

/** Display label for one permission preset option. */
function permissionLabel(value: string, name: string): string {
  if (value === 'read-only') return '只读'
  if (value === 'workspace-write') return '工作区写入'
  if (value === 'danger-full-access') return '完全访问'
  return name
}

/** Compact toolbar for the per-pane permission/model/thinking choices. */
export function PaneToolbar({ session, directory, permissionOptions }: PaneToolbarProps) {
  const permissionFace = session.projections.faceOf('permissions') as unknown as
    { getSnapshot(): PermissionSelectionView | undefined; subscribe(listener: () => void): () => void } | undefined
  const permission = useObservable(permissionFace, undefined)
  const models = useObservable(directory?.store, EMPTY_MODELS)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (directory === undefined) return
    let cancelled = false
    void directory.load().catch(() => {
      if (!cancelled) setError('模型列表加载失败')
    })
    return () => { cancelled = true }
  }, [directory])

  const rows = useMemo(() => groupModels(models.groups), [models.groups])
  const currentModel = rows.find(
    row => models.current !== null && row.provider === models.current.provider && row.modelId === models.current.model,
  )
  const currentEffort = models.current?.reasoningEffort
    ?? currentModel?.defaultEffort
    ?? ''

  const selectPermission = (value: string): void => {
    if (permission?.currentValue === value) return
    if (value === 'danger-full-access' && !window.confirm('为该会话开启完全访问权限？')) return
    void session.command(`/permission ${value}`).then(
      () => { setError(null) },
      () => { setError('切换权限失败') },
    )
  }

  const selectModel = async (value: string): Promise<void> => {
    if (directory === undefined) return
    const separator = value.indexOf('\u0000')
    if (separator === -1) return
    const provider = value.slice(0, separator)
    const modelId = value.slice(separator + 1)
    const row = rows.find(candidate => candidate.provider === provider && candidate.modelId === modelId)
    if (row === undefined) return
    const sameRoute = models.current?.provider === provider && models.current.model === modelId
    const reasoningEffort = sameRoute
      ? models.current?.reasoningEffort ?? row.defaultEffort
      : row.defaultEffort
    const selection: ModelSelection = {
      provider,
      model: modelId,
      ...reasoningEffort === undefined ? {} : { reasoningEffort },
    }
    try {
      setError(null)
      await directory.select(selection)
    } catch {
      setError('切换模型失败')
    }
  }

  const selectEffort = async (value: string): Promise<void> => {
    if (directory === undefined || models.current === null) return
    try {
      setError(null)
      await directory.select({ ...models.current, reasoningEffort: value })
    } catch {
      setError('切换思考模式失败')
    }
  }

  return (
    <div
      data-ms-controls
      style={{
        display: 'flex',
        flexWrap: 'nowrap',
        gap: 5,
        alignItems: 'center',
        padding: 0,
        border: 0,
        background: 'transparent',
        fontSize: 11,
        flexShrink: 1,
        minWidth: 0,
        overflow: 'hidden',
      }}
    >
      {permission !== undefined && permissionOptions.length > 0 && (
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, flex: '0 1 auto' }}>
          <select
            data-ms-permission
            aria-label="权限预设"
            value={permission.currentValue}
            onChange={event => selectPermission(event.target.value)}
            style={blueSelectStyle}
          >
            {permissionOptions
              .filter(option => option.value !== 'custom')
              .map(option => (
                <option key={option.value} value={option.value} style={optionStyle}>{permissionLabel(option.value, option.name)}</option>
              ))}
          </select>
        </label>
      )}
      <label style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, flex: '0 1 auto' }}>
        <select
          data-ms-model
          aria-label="模型"
          value={models.current === null ? '' : modelKey(models.current.provider, models.current.model)}
          onChange={event => { void selectModel(event.target.value) }}
          disabled={directory === undefined || models.status === 'loading' || models.status === 'selecting'}
          style={blueSelectStyle}
        >
          {models.current === null && <option value="" style={optionStyle}>加载中…</option>}
          {models.groups.map(group => (
            <optgroup key={group.id} label={group.name} style={optionStyle}>
              {(group.models as ReadonlyArray<{ id: string; name: string }>).map(model => (
                <option key={modelKey(group.id, model.id)} value={modelKey(group.id, model.id)} style={optionStyle}>{model.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {currentModel !== undefined && currentModel.reasoningEfforts.length > 1 && (
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, flex: '0 1 auto' }}>
          <span style={{ color: 'var(--dsw-alias-label-primary-dimmed, #656d76)', whiteSpace: 'nowrap' }}>思考</span>
          <select
            data-ms-thinking
            aria-label="思考模式"
            value={currentEffort}
            onChange={event => { void selectEffort(event.target.value) }}
            disabled={directory === undefined || models.status === 'loading' || models.status === 'selecting'}
            style={selectStyle}
          >
            {currentModel.reasoningEfforts.map(effort => <option key={effort} value={effort}>{effort}</option>)}
          </select>
        </label>
      )}
      {error !== null && (
        <span style={{ color: 'var(--dsw-alias-state-error-primary, #d1242f)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }}>{error}</span>
      )}
    </div>
  )
}

const selectStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  maxWidth: 132,
  padding: '1px 3px',
  fontSize: 11,
  border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
  borderRadius: 5,
  background: 'var(--dsw-alias-bg-layer-1, #fff)',
  color: 'var(--dsw-alias-label-primary, #1f2328)',
}

/** 选择框里「当前值」用蓝色，点开后的选项仍是常规文字色。 */
const blueSelectStyle: React.CSSProperties = {
  ...selectStyle,
  color: 'var(--dsw-alias-state-business-primary, #4176e6)',
}

const optionStyle: React.CSSProperties = {
  color: 'var(--dsw-alias-label-primary, #1f2328)',
}
