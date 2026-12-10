import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Compact per-pane controls: permission preset, model route, and reasoning
 * effort. All three write through the same public surfaces as the main
 * conversation (session.command('/permission ...') and the shared
 * ModelDirectory), so the pane and the main view stay on one source of truth.
 */
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
const EMPTY_MODELS = {
    current: null,
    routable: null,
    groups: [],
    failures: [],
    status: 'idle',
    pending: null,
    error: null,
};
/** Bind a bare observable to React without pulling in web-react. */
function useObservable(source, fallback) {
    const subscribe = useMemo(() => (source === undefined ? () => () => { } : (fn) => source.subscribe(fn)), [source]);
    const getSnapshot = useMemo(() => (source === undefined ? () => fallback : () => source.getSnapshot()), [source, fallback]);
    return useSyncExternalStore(subscribe, getSnapshot, () => fallback);
}
/** Stable key for one provider/model row. */
function modelKey(providerId, modelId) {
    return `${providerId}\u0000${modelId}`;
}
function groupModels(groups) {
    const rows = [];
    for (const group of groups) {
        const models = (group.models ?? []);
        for (const model of models) {
            rows.push({
                provider: group.id,
                modelId: model.id,
                name: model.name,
                reasoningEfforts: model.reasoning?.efforts.map(effort => effort.id) ?? [],
                defaultEffort: model.reasoning?.defaultEffort,
            });
        }
    }
    return rows;
}
/** Display label for one permission preset option. */
function permissionLabel(value, name) {
    if (value === 'read-only')
        return '只读';
    if (value === 'workspace-write')
        return '工作区写入';
    if (value === 'danger-full-access')
        return '完全访问';
    return name;
}
/** Compact toolbar for the per-pane permission/model/thinking choices. */
export function PaneToolbar({ session, directory, permissionOptions }) {
    const permissionFace = session.projections.faceOf('permissions');
    const permission = useObservable(permissionFace, undefined);
    const models = useObservable(directory?.store, EMPTY_MODELS);
    const [error, setError] = useState(null);
    useEffect(() => {
        if (directory === undefined)
            return;
        let cancelled = false;
        void directory.load().catch(() => {
            if (!cancelled)
                setError('模型列表加载失败');
        });
        return () => { cancelled = true; };
    }, [directory]);
    const rows = useMemo(() => groupModels(models.groups), [models.groups]);
    const currentModel = rows.find(row => models.current !== null && row.provider === models.current.provider && row.modelId === models.current.model);
    const currentEffort = models.current?.reasoningEffort
        ?? currentModel?.defaultEffort
        ?? '';
    const selectPermission = (value) => {
        if (permission?.currentValue === value)
            return;
        if (value === 'danger-full-access' && !window.confirm('为该会话开启完全访问权限？'))
            return;
        void session.command(`/permission ${value}`).then(() => { setError(null); }, () => { setError('切换权限失败'); });
    };
    const selectModel = async (value) => {
        if (directory === undefined)
            return;
        const separator = value.indexOf('\u0000');
        if (separator === -1)
            return;
        const provider = value.slice(0, separator);
        const modelId = value.slice(separator + 1);
        const row = rows.find(candidate => candidate.provider === provider && candidate.modelId === modelId);
        if (row === undefined)
            return;
        const sameRoute = models.current?.provider === provider && models.current.model === modelId;
        const reasoningEffort = sameRoute
            ? models.current?.reasoningEffort ?? row.defaultEffort
            : row.defaultEffort;
        const selection = {
            provider,
            model: modelId,
            ...reasoningEffort === undefined ? {} : { reasoningEffort },
        };
        try {
            setError(null);
            await directory.select(selection);
        }
        catch {
            setError('切换模型失败');
        }
    };
    const selectEffort = async (value) => {
        if (directory === undefined || models.current === null)
            return;
        try {
            setError(null);
            await directory.select({ ...models.current, reasoningEffort: value });
        }
        catch {
            setError('切换思考模式失败');
        }
    };
    return (_jsxs("div", { "data-ms-controls": true, style: {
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
        }, children: [permission !== undefined && permissionOptions.length > 0 && (_jsx("label", { style: { display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, flex: '0 1 auto' }, children: _jsx("select", { "data-ms-permission": true, "aria-label": "\u6743\u9650\u9884\u8BBE", value: permission.currentValue, onChange: event => selectPermission(event.target.value), style: blueSelectStyle, children: permissionOptions
                        .filter(option => option.value !== 'custom')
                        .map(option => (_jsx("option", { value: option.value, style: optionStyle, children: permissionLabel(option.value, option.name) }, option.value))) }) })), _jsx("label", { style: { display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, flex: '0 1 auto' }, children: _jsxs("select", { "data-ms-model": true, "aria-label": "\u6A21\u578B", value: models.current === null ? '' : modelKey(models.current.provider, models.current.model), onChange: event => { void selectModel(event.target.value); }, disabled: directory === undefined || models.status === 'loading' || models.status === 'selecting', style: blueSelectStyle, children: [models.current === null && _jsx("option", { value: "", style: optionStyle, children: "\u52A0\u8F7D\u4E2D\u2026" }), models.groups.map(group => (_jsx("optgroup", { label: group.name, style: optionStyle, children: group.models.map(model => (_jsx("option", { value: modelKey(group.id, model.id), style: optionStyle, children: model.name }, modelKey(group.id, model.id)))) }, group.id)))] }) }), currentModel !== undefined && currentModel.reasoningEfforts.length > 1 && (_jsxs("label", { style: { display: 'flex', alignItems: 'center', gap: 4, minWidth: 0, flex: '0 1 auto' }, children: [_jsx("span", { style: { color: 'var(--dsw-alias-label-primary-dimmed, #656d76)', whiteSpace: 'nowrap' }, children: "\u601D\u8003" }), _jsx("select", { "data-ms-thinking": true, "aria-label": "\u601D\u8003\u6A21\u5F0F", value: currentEffort, onChange: event => { void selectEffort(event.target.value); }, disabled: directory === undefined || models.status === 'loading' || models.status === 'selecting', style: selectStyle, children: currentModel.reasoningEfforts.map(effort => _jsx("option", { value: effort, children: effort }, effort)) })] })), error !== null && (_jsx("span", { style: { color: 'var(--dsw-alias-state-error-primary, #d1242f)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }, children: error }))] }));
}
const selectStyle = {
    flex: 1,
    minWidth: 0,
    maxWidth: 132,
    padding: '1px 3px',
    fontSize: 11,
    border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
    borderRadius: 5,
    background: 'var(--dsw-alias-bg-layer-1, #fff)',
    color: 'var(--dsw-alias-label-primary, #1f2328)',
};
/** 选择框里「当前值」用蓝色，点开后的选项仍是常规文字色。 */
const blueSelectStyle = {
    ...selectStyle,
    color: 'var(--dsw-alias-state-business-primary, #4176e6)',
};
const optionStyle = {
    color: 'var(--dsw-alias-label-primary, #1f2328)',
};
//# sourceMappingURL=PaneToolbar.js.map