import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * Mini chat pane: a lightweight, live conversation renderer for one session.
 *
 * Uses the public `SessionFace` observable plus the runtime-internal `open()`
 * bridge to load the history window and receive live session events. This is
 * the documented v1 internal-API bridge; see FUTURE_UPSTREAM.md for the
 * upstream-public API proposal.
 *
 * The pane ships its own compact slash menu, permission/model/thinking
 * toolbar, and a bottom-anchored composer so it stays usable at pane scale.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { MarkdownText } from '@deepseek-ai/dsh-client-ui-primitives';
import { getComposerHeight, MAX_COMPOSER_HEIGHT, MIN_COMPOSER_HEIGHT, setComposerHeight, subscribePanes, } from "./pane-store.js";
import { useMarkdownLabels } from "./language.js";
/**
 * Stable empty Chat snapshot.
 *
 * `useSyncExternalStore` compares snapshots by identity, so a source must never
 * hand back a freshly built object for an unmaterialized target — that spins
 * the render loop. The shell's own Chat consumer falls back to a frozen
 * constant for exactly this reason.
 */
export const EMPTY_CHAT_SNAPSHOT = {
    legacy: { nodes: [], partial: null },
};
const EMPTY_STATUS = new Map();
/** Bind a bare observable to React without pulling in the shell's store package. */
function useObservable(source, fallback) {
    const subscribe = useMemo(() => (source === undefined ? () => () => { } : (listener) => source.subscribe(listener)), [source]);
    const getSnapshot = useMemo(() => (source === undefined ? () => fallback : () => source.getSnapshot()), [source, fallback]);
    return useSyncExternalStore(subscribe, getSnapshot, () => fallback);
}
const COMPOSER_MAX_ROWS = 6;
const COMPOSER_LINE_HEIGHT = 18;
const IMAGE_MEDIA_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGES_PER_MESSAGE = 4;
let attachmentSeq = 0;
function imageMediaType(value) {
    if (IMAGE_MEDIA_TYPES.includes(value)) {
        return value;
    }
    throw new Error(`unsupported image media type: ${value || '(empty)'}`);
}
function bytesToBase64(data) {
    let binary = '';
    const chunk = 0x8000;
    for (let offset = 0; offset < data.length; offset += chunk) {
        binary += String.fromCharCode(...data.subarray(offset, offset + chunk));
    }
    return btoa(binary);
}
const PANE_CSS = `
[data-ms-chat] pre {
  margin: 4px 0;
  padding: 8px;
  border: 1px solid var(--dsw-alias-border-l2, #d0d7de);
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2, #f6f8fa);
  overflow: auto;
  font-size: 12px;
}
[data-ms-chat] code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
}
[data-ms-chat] p { margin: 4px 0; }
[data-ms-chat] p:first-child { margin-top: 0; }
[data-ms-chat] p:last-child { margin-bottom: 0; }
`;
function textBlocksText(content) {
    return content.map(block => block.type === 'text' && block.text !== undefined ? block.text : '').join('');
}
/** First non-empty line of a collapsed tool/call/result/command row. */
function firstLine(text, max) {
    const line = text.split('\n').find(candidate => candidate.trim() !== '') ?? '';
    return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}
/** 外壳注入到用户消息里的运行时提示（耗时、时区），面板里不显示。 */
const RUNTIME_NOTICE = /^\s*(Time sampled while preparing|Browser time zone for this request|Elapsed since the preceding)/i;
function stripRuntimeNotices(text) {
    if (!RUNTIME_NOTICE.test(text))
        return text;
    return text
        .split('\n')
        .filter(line => !RUNTIME_NOTICE.test(line))
        .join('\n')
        .trimEnd();
}
function visibleNodes(nodes) {
    return nodes.filter(node => node.kind === 'user'
        || node.kind === 'assistant'
        || node.kind === 'steering'
        || node.kind === 'context'
        || node.kind === 'tool-result'
        || node.kind === 'command'
        || node.kind === 'turn-error'
        || node.kind === 'turn-max-tokens');
}
/** In-progress or final assistant blocks, rendered with the Harness markdown pipeline. */
function AssistantBlocksView({ blocks, streaming = false, labels }) {
    return (_jsx(_Fragment, { children: blocks.map((block, index) => {
            const key = `${block.kind}-${index}`;
            switch (block.kind) {
                case 'text':
                    return _jsx(MarkdownText, { text: block.text, streaming: streaming, labels: labels }, key);
                case 'reasoning':
                case 'tool-call':
                    // 按默认会话的样子显示：推理过程与工具调用不展开，只留最终文字
                    return null;
                case 'image':
                    return _jsx("div", { style: { fontSize: 12, color: 'var(--dsw-alias-label-primary-dimmed, #656d76)' }, children: "\uD83D\uDDBC Image attachment" }, key);
                default:
                    return null;
            }
        }) }));
}
/** 工具名到中文动作的映射，括号里给人看的。 */
const ACTIVITY_LABELS = {
    bash: '运行命令',
    shell: '运行命令',
    run_command: '运行命令',
    read: '读取文件',
    read_file: '读取文件',
    write: '写入文件',
    write_file: '写入文件',
    edit: '修改文件',
    edit_file: '修改文件',
    multi_edit: '修改文件',
    glob: '查找文件',
    grep: '搜索代码',
    web_search: '搜索网络',
    web_fetch: '读取网页',
    todo_write: '整理任务',
    present: '整理产物',
    subagent: '派发子任务',
};
function activityLabel(name) {
    return ACTIVITY_LABELS[name] ?? name;
}
/** 当前这一步在做什么，用于「正在处理中…（ ）」里的说明。 */
function currentActivity(nodes) {
    for (let index = nodes.length - 1; index >= 0; index -= 1) {
        const node = nodes[index];
        if (node.kind === 'command')
            return `/${node.name ?? node.commandId}`;
        if (node.kind === 'tool-result')
            return node.call === undefined ? null : activityLabel(node.call.name);
        if (node.kind === 'assistant') {
            for (let blockIndex = node.blocks.length - 1; blockIndex >= 0; blockIndex -= 1) {
                const block = node.blocks[blockIndex];
                if (block.kind === 'tool-call')
                    return activityLabel(block.name);
                if (block.kind === 'text' && block.text.trim() !== '')
                    return '正在输出';
            }
        }
        if (node.kind === 'user')
            return null;
    }
    return null;
}
/**
 * Render one session's conversation with an input box and live controls.
 */
export function MiniChatPane({ sessionId, session, chat, sessionStatus, directory, listCommands, permissionOptions, openInMain }) {
    const [draft, setDraft] = useState('');
    const [commands, setCommands] = useState([]);
    const [slashIndex, setSlashIndex] = useState(0);
    const [slashDismissed, setSlashDismissed] = useState(false);
    const inputRef = useRef(null);
    const chatRef = useRef(null);
    const composerRef = useRef(null);
    const [atBottom, setAtBottom] = useState(true);
    const atBottomRef = useRef(true);
    const composerDragRef = useRef(null);
    const [composerLive, setComposerLive] = useState(null);
    const manualComposerHeight = useSyncExternalStore(subscribePanes, () => getComposerHeight(sessionId), () => MIN_COMPOSER_HEIGHT);
    const composerHeight = composerLive ?? manualComposerHeight;
    const [attachments, setAttachments] = useState([]);
    const [attachmentError, setAttachmentError] = useState(null);
    const fileInputRef = useRef(null);
    const subscribeSession = useMemo(() => session === undefined
        ? () => () => { }
        : (listener) => session.subscribe(listener), [session]);
    /** Session lifecycle/control state: running, paging, pending local echoes. */
    const snapshot = useSyncExternalStore(subscribeSession, () => session?.getSnapshot() ?? null, () => session?.getSnapshot() ?? null);
    const subscribeChat = useMemo(() => chat === undefined
        ? () => () => { }
        : (listener) => chat.subscribe(listener), [chat]);
    /** Assembled transcript for this session: materialized nodes and streaming partial. */
    const chatSnapshot = useSyncExternalStore(subscribeChat, () => chat === undefined ? undefined : chat.getSnapshot(), () => undefined);
    /** Durable queued input: the `inbox` projection's next-turn rows. */
    const inboxSource = useMemo(() => session?.projections.faceOf('inbox'), [session]);
    const inbox = useObservable(inboxSource, undefined);
    const queue = inbox?.['next-turn'] ?? [];
    /** Local echoes still sending; the Host queue rows replace them once admitted. */
    const pending = snapshot?.pendingSubmissions ?? [];
    const pendingQueue = pending.filter(item => item.placement === 'queued');
    const status = useObservable(sessionStatus, EMPTY_STATUS).get(sessionId);
    useEffect(() => {
        let cancelled = false;
        void listCommands(sessionId).then((list) => {
            if (!cancelled)
                setCommands(list);
        });
        return () => { cancelled = true; };
    }, [listCommands, sessionId]);
    useEffect(() => {
        setSlashIndex(0);
        setSlashDismissed(false);
    }, [draft]);
    useLayoutEffect(() => {
        const input = inputRef.current;
        if (input === null)
            return;
        input.style.height = 'auto';
        const naturalHeight = Math.min(input.scrollHeight, COMPOSER_LINE_HEIGHT * COMPOSER_MAX_ROWS + 12);
        input.style.height = `${Math.max(naturalHeight, composerHeight)}px`;
    }, [composerHeight, draft]);
    const slashQuery = draft.startsWith('/') && !draft.includes(' ') ? draft.slice(1) : null;
    const slashOpen = slashQuery !== null && !slashDismissed;
    const slashCandidates = useMemo(() => {
        if (slashQuery === null)
            return [];
        const query = slashQuery.toLowerCase();
        return commands
            .filter(command => command.name.toLowerCase().includes(query))
            .slice(0, 8);
    }, [commands, slashQuery]);
    const slashPick = slashCandidates[slashIndex] ?? slashCandidates[0];
    const addFiles = (files) => {
        if (files.length === 0)
            return;
        const unsupported = files.find(file => !IMAGE_MEDIA_TYPES.includes(file.type));
        if (unsupported !== undefined) {
            setAttachmentError(`Unsupported file type: ${unsupported.type || 'unknown'}. Only PNG/JPEG/WebP/GIF images are supported.`);
            return;
        }
        if (attachments.length + files.length > MAX_IMAGES_PER_MESSAGE) {
            setAttachmentError(`Too many images. Limit is ${MAX_IMAGES_PER_MESSAGE} per message.`);
            return;
        }
        if (files.some(file => file.size > MAX_IMAGE_BYTES)) {
            setAttachmentError('有图片超过 10 MB 的单张上限。');
            return;
        }
        setAttachmentError(null);
        const next = files.map((file) => {
            attachmentSeq += 1;
            return {
                id: `pane-attachment-${attachmentSeq}`,
                file,
                previewUrl: URL.createObjectURL(file),
            };
        });
        setAttachments(prev => [...prev, ...next]);
    };
    const removeAttachment = (id) => {
        const target = attachments.find(attachment => attachment.id === id);
        if (target !== undefined)
            URL.revokeObjectURL(target.previewUrl);
        setAttachments(prev => prev.filter(attachment => attachment.id !== id));
    };
    const submit = (event) => {
        event.preventDefault();
        if (running)
            return;
        const text = draft.trim();
        if ((text === '' && attachments.length === 0) || session === undefined)
            return;
        if (text.startsWith('/')) {
            void session.command(text);
            setDraft('');
            return;
        }
        void (async () => {
            const imageParts = await Promise.all(attachments.map(async (attachment) => {
                const data = bytesToBase64(new Uint8Array(await attachment.file.arrayBuffer()));
                return {
                    type: 'image',
                    mediaType: imageMediaType(attachment.file.type),
                    data,
                    ...(attachment.file.name === '' ? {} : { name: attachment.file.name }),
                };
            }));
            const content = [
                ...imageParts,
                ...(text === '' ? [] : [{ type: 'text', text }]),
            ];
            await session.prompt(content, 'queue');
            for (const attachment of attachments)
                URL.revokeObjectURL(attachment.previewUrl);
            setAttachments([]);
            setDraft('');
        })().catch(() => {
            setAttachmentError('附件发送失败。');
        });
    };
    const onComposerKeyDown = (event) => {
        if (slashOpen && slashCandidates.length > 0) {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setSlashIndex((slashIndex + 1) % slashCandidates.length);
                return;
            }
            if (event.key === 'ArrowUp') {
                event.preventDefault();
                setSlashIndex((slashIndex - 1 + slashCandidates.length) % slashCandidates.length);
                return;
            }
            if (event.key === 'Enter' && slashPick !== undefined) {
                event.preventDefault();
                setDraft(`/${slashPick.name} `);
                inputRef.current?.focus();
                return;
            }
            if (event.key === 'Escape') {
                event.preventDefault();
                setSlashDismissed(true);
                return;
            }
        }
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
        }
    };
    const updateAtBottom = () => {
        const chat = chatRef.current;
        if (chat === null)
            return;
        const next = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 24;
        atBottomRef.current = next;
        setAtBottom(next);
    };
    const scrollToBottom = (smooth) => {
        chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    };
    useEffect(() => {
        const chat = chatRef.current;
        if (chat !== null) {
            scrollToBottom(false);
            updateAtBottom();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    useEffect(() => {
        if (atBottomRef.current)
            scrollToBottom(false);
    }, [snapshot, chatSnapshot]);
    const startComposerResize = (event) => {
        const composer = composerRef.current;
        if (composer === null)
            return;
        event.preventDefault();
        event.stopPropagation();
        const rect = composer.getBoundingClientRect();
        composerDragRef.current = { pointerId: event.pointerId, startY: event.clientY, startHeight: rect.height };
        setComposerLive(rect.height);
        event.currentTarget.setPointerCapture(event.pointerId);
    };
    const moveComposerResize = (event) => {
        const start = composerDragRef.current;
        if (start === null || start.pointerId !== event.pointerId)
            return;
        if (!event.currentTarget.hasPointerCapture(event.pointerId))
            return;
        const height = Math.min(MAX_COMPOSER_HEIGHT, Math.max(MIN_COMPOSER_HEIGHT, start.startHeight - (event.clientY - start.startY)));
        setComposerLive(height);
    };
    const finishComposerResize = (event, commit) => {
        const start = composerDragRef.current;
        if (start === null || start.pointerId !== event.pointerId)
            return;
        const height = commit ? composerLive : null;
        composerDragRef.current = null;
        setComposerLive(null);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
        if (commit && height !== null && height !== start.startHeight)
            setComposerHeight(sessionId, height);
    };
    const nodes = chatSnapshot === undefined ? [] : visibleNodes(chatSnapshot.legacy.nodes);
    const partial = chatSnapshot?.legacy.partial ?? null;
    const activity = useMemo(() => currentActivity(nodes), [nodes]);
    const running = snapshot?.running ?? false;
    // 处理等待秒数：随 running 起停，按秒刷新
    const [waitSeconds, setWaitSeconds] = useState(0);
    useEffect(() => {
        if (!running) {
            setWaitSeconds(0);
            return undefined;
        }
        const startedAt = Date.now();
        setWaitSeconds(0);
        const timer = window.setInterval(() => {
            setWaitSeconds(Math.floor((Date.now() - startedAt) / 1000));
        }, 1000);
        return () => { window.clearInterval(timer); };
    }, [running, sessionId]);
    const hasMore = snapshot?.hasMore ?? false;
    const markdownLabels = useMarkdownLabels();
    return (_jsxs("div", { "data-ms-chat": true, onDragOver: (event) => {
            if (event.dataTransfer.types.includes('Files'))
                event.preventDefault();
        }, onDrop: (event) => {
            const files = [...(event.dataTransfer?.files ?? [])];
            if (files.length > 0) {
                event.preventDefault();
                event.stopPropagation();
                addFiles(files);
            }
        }, onPasteCapture: (event) => {
            // Ctrl/Cmd+V and right-click paste both deliver clipboard files here.
            // The default is left alone so pasted text still reaches the composer.
            const files = [...(event.clipboardData?.files ?? [])];
            if (files.length > 0)
                addFiles(files);
        }, style: {
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            minHeight: 0,
            fontFamily: 'var(--dsw-font-family, system-ui, sans-serif)',
            color: 'var(--dsw-alias-label-primary, #1f2328)',
        }, children: [_jsx("style", { children: PANE_CSS }), _jsxs("div", { ref: chatRef, "data-ms-chat-scroll": true, onScroll: updateAtBottom, style: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    overflow: 'auto',
                    flex: 1,
                    minHeight: 0,
                    padding: 10,
                    marginRight: 8,
                }, children: [hasMore && (_jsx("button", { type: "button", "data-ms-load-older": true, onClick: () => { void session?.loadOlder(); }, style: {
                            alignSelf: 'center',
                            padding: '4px 10px',
                            fontSize: 12,
                            borderRadius: 6,
                            border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
                            background: 'var(--dsw-alias-bg-layer-1, #fff)',
                            color: 'var(--dsw-alias-label-primary, #1f2328)',
                            cursor: 'pointer',
                        }, children: "Load older" })), snapshot === null || chatSnapshot === undefined ? (_jsxs("div", { style: { color: 'var(--dsw-alias-label-primary-dimmed, #656d76)' }, children: ["Loading session ", sessionId, "\u2026"] })) : nodes.length === 0 && partial === null && queue.length === 0 ? (_jsx("div", { style: { color: 'var(--dsw-alias-label-primary-dimmed, #656d76)' }, children: "No messages yet." })) : (nodes.map((node) => {
                        const isUser = node.kind === 'user' || node.kind === 'steering';
                        if (node.kind === 'assistant') {
                            return (_jsx("div", { style: {
                                    alignSelf: 'stretch',
                                    padding: '2px 0',
                                    fontSize: 13,
                                    lineHeight: 1.6,
                                }, children: _jsx(AssistantBlocksView, { blocks: node.blocks, labels: markdownLabels }) }, node.seq));
                        }
                        if (node.kind === 'tool-result' || node.kind === 'command') {
                            // 中间指令、脚本输出不占位；运行状态统一由下面的「正在处理中…」表达
                            return null;
                        }
                        if (node.kind === 'turn-error' || node.kind === 'turn-max-tokens') {
                            return (_jsx("div", { style: { alignSelf: 'center', color: 'var(--dsw-alias-state-error-primary, #d1242f)', fontSize: 12 }, children: node.kind === 'turn-error' ? node.message : '输出长度达到上限，回合已停止' }, node.seq));
                        }
                        if (node.kind !== 'user' && node.kind !== 'steering' && node.kind !== 'context') {
                            return null;
                        }
                        return (_jsx("div", { style: {
                                alignSelf: isUser ? 'flex-end' : 'flex-start',
                                maxWidth: isUser ? '85%' : '96%',
                                padding: isUser ? '6px 10px' : '2px 0',
                                borderRadius: isUser ? 8 : 0,
                                background: isUser ? 'var(--dsw-alias-button-primary-dimmed, #e8f0fe)' : 'transparent',
                                border: isUser ? '1px solid var(--dsw-alias-border-l2, #d0d7de)' : 'none',
                                color: 'var(--dsw-alias-label-primary, #1f2328)',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word',
                                fontSize: 13,
                                lineHeight: 1.6,
                            }, children: _jsx(MarkdownText, { text: stripRuntimeNotices(textBlocksText(node.content)), labels: markdownLabels }) }, node.seq));
                    })), !running && partial !== null && partial.blocks.length > 0 && (_jsx("div", { style: {
                            alignSelf: 'stretch',
                            padding: '2px 0',
                            fontSize: 13,
                            lineHeight: 1.6,
                        }, children: _jsx(AssistantBlocksView, { blocks: partial.blocks, streaming: true, labels: markdownLabels }) })), (queue.length > 0 || pendingQueue.length > 0) && (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 4 }, children: [queue.map((item) => {
                                const text = firstLine(stripRuntimeNotices(textBlocksText(item.content)), 120);
                                return (_jsxs("div", { style: {
                                        alignSelf: 'flex-end',
                                        maxWidth: '85%',
                                        padding: '4px 8px',
                                        borderRadius: 8,
                                        background: 'var(--dsw-alias-bg-mask-drop, rgba(0,0,0,0.04))',
                                        border: '1px dashed var(--dsw-alias-border-l3, #d0d7de)',
                                        fontSize: 12,
                                        display: 'flex',
                                        gap: 8,
                                        alignItems: 'center',
                                    }, children: [_jsxs("span", { children: ["\u23F3 ", text] }), _jsx("button", { type: "button", "aria-label": `Remove queued message ${text}`, onClick: () => { void session?.updateQueue(item.id, { kind: 'remove' }); }, style: { border: 0, background: 'transparent', cursor: 'pointer' }, children: "\u00D7" })] }, item.id));
                            }), pendingQueue.map(item => (_jsxs("div", { style: {
                                    alignSelf: 'flex-end',
                                    maxWidth: '85%',
                                    padding: '4px 8px',
                                    borderRadius: 8,
                                    background: 'var(--dsw-alias-bg-mask-drop, rgba(0,0,0,0.04))',
                                    border: '1px dashed var(--dsw-alias-border-l3, #d0d7de)',
                                    fontSize: 12,
                                    color: 'var(--dsw-alias-label-primary-dimmed, #656d76)',
                                }, children: ["\u23F3 ", firstLine(item.text, 120)] }, item.requestId)))] })), status?.pendingInteraction !== undefined && (_jsx("button", { type: "button", "data-ms-open-main": true, onClick: openInMain, style: {
                            alignSelf: 'center',
                            padding: '6px 10px',
                            fontSize: 12,
                            borderRadius: 6,
                            border: '1px solid var(--dsw-alias-state-warn-primary, #bf8700)',
                            background: 'var(--dsw-alias-bg-layer-1, #fff)',
                            color: 'var(--dsw-alias-label-primary, #1f2328)',
                            cursor: 'pointer',
                        }, children: "Approval / plan review \u2014 open in main conversation" }))] }), _jsxs("div", { ref: composerRef, "data-ms-composer": true, style: {
                    borderTop: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
                    padding: 8,
                    minHeight: composerHeight,
                    boxSizing: 'border-box',
                    background: 'color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 93%, #000)',
                    flexShrink: 0,
                    position: 'relative',
                }, children: [running && (_jsx("div", { "data-ms-processing": true, style: {
                            position: 'absolute',
                            left: 8,
                            bottom: '100%',
                            marginBottom: 4,
                            padding: '1px 8px',
                            borderRadius: 999,
                            background: 'var(--dsw-alias-bg-layer-2, #f6f8fa)',
                            border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
                            color: 'var(--dsw-alias-label-primary-dimmed, #656d76)',
                            fontSize: 11,
                            lineHeight: '18px',
                            whiteSpace: 'nowrap',
                            pointerEvents: 'none',
                            zIndex: 2,
                        }, children: `正在处理中…${activity === null ? '' : `（${activity}）`}（${waitSeconds}秒）` })), _jsx("div", { "data-ms-composer-resize": true, "aria-label": "\u8C03\u6574\u8F93\u5165\u6846\u9AD8\u5EA6", title: "\u4E0A\u4E0B\u62D6\u52A8\u53EF\u8C03\u6574\u8F93\u5165\u6846\u9AD8\u5EA6", onPointerDown: startComposerResize, onPointerMove: moveComposerResize, onPointerUp: event => finishComposerResize(event, true), onPointerCancel: event => finishComposerResize(event, false), style: {
                            position: 'absolute',
                            top: -4,
                            left: 0,
                            right: 0,
                            height: 8,
                            cursor: 'ns-resize',
                            touchAction: 'none',
                            zIndex: 4,
                        } }), !atBottom && (_jsx("button", { type: "button", "data-ms-scroll-bottom": true, "aria-label": "\u8DF3\u5230\u6700\u65B0\u6D88\u606F", title: "\u8DF3\u5230\u6700\u65B0\u6D88\u606F", onClick: () => scrollToBottom(true), style: {
                            position: 'absolute',
                            right: 12,
                            top: -34,
                            width: 26,
                            height: 26,
                            borderRadius: '50%',
                            border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
                            background: 'var(--dsw-alias-bg-layer-1, #fff)',
                            color: 'var(--dsw-alias-label-primary, #1f2328)',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                            zIndex: 4,
                        }, children: "\u2193" })), slashOpen && slashCandidates.length > 0 && (_jsx("div", { "data-ms-slash-menu": true, role: "listbox", "aria-label": "\u659C\u6760\u547D\u4EE4", style: {
                            position: 'absolute',
                            left: 8,
                            right: 8,
                            bottom: '100%',
                            marginBottom: 4,
                            border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
                            borderRadius: 8,
                            background: 'var(--dsw-alias-bg-layer-1, #fff)',
                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                            overflow: 'hidden',
                            zIndex: 5,
                        }, children: slashCandidates.map((command, index) => (_jsxs("button", { type: "button", role: "option", "aria-selected": index === slashIndex, onMouseDown: (event) => {
                                event.preventDefault();
                                setDraft(`/${command.name} `);
                                inputRef.current?.focus();
                            }, style: {
                                display: 'flex',
                                alignItems: 'baseline',
                                gap: 8,
                                width: '100%',
                                padding: '6px 10px',
                                border: 0,
                                borderBottom: '1px solid var(--dsw-alias-border-l1, rgba(0,0,0,0.04))',
                                background: index === slashIndex ? 'var(--dsw-alias-bg-layer-2, #f6f8fa)' : 'transparent',
                                color: 'var(--dsw-alias-label-primary, #1f2328)',
                                cursor: 'pointer',
                                textAlign: 'left',
                                fontSize: 12,
                            }, children: [_jsxs("span", { style: { fontWeight: 600, flexShrink: 0 }, children: ["/", command.name] }), _jsx("span", { style: { color: 'var(--dsw-alias-label-primary-dimmed, #656d76)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, children: command.hint ?? command.description })] }, command.name))) })), attachments.length > 0 && (_jsx("div", { "data-ms-attachment-rail": true, style: {
                            display: 'flex',
                            gap: 6,
                            overflowX: 'auto',
                            marginBottom: 6,
                            paddingBottom: 2,
                        }, children: attachments.map((attachment) => (_jsxs("div", { style: { position: 'relative', flexShrink: 0 }, children: [_jsx("img", { src: attachment.previewUrl, alt: attachment.file.name, style: { width: 56, height: 56, objectFit: 'cover', borderRadius: 6, border: '1px solid var(--dsw-alias-border-l2, #d0d7de)' } }), _jsx("button", { type: "button", "aria-label": `Remove attachment ${attachment.file.name}`, onClick: () => removeAttachment(attachment.id), style: {
                                        position: 'absolute',
                                        top: -4,
                                        right: -4,
                                        width: 18,
                                        height: 18,
                                        borderRadius: '50%',
                                        border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
                                        background: 'var(--dsw-alias-bg-layer-1, #fff)',
                                        color: 'var(--dsw-alias-label-primary, #1f2328)',
                                        cursor: 'pointer',
                                        fontSize: 12,
                                        lineHeight: 1,
                                        padding: 0,
                                    }, children: "\u00D7" })] }, attachment.id))) })), attachmentError !== null && (_jsx("div", { style: { marginBottom: 6, color: 'var(--dsw-alias-state-error-primary, #d1242f)', fontSize: 11 }, children: attachmentError })), _jsxs("form", { onSubmit: submit, style: { display: 'flex', gap: 6, alignItems: 'flex-end' }, children: [_jsx("input", { ref: fileInputRef, type: "file", accept: "image/png,image/jpeg,image/webp,image/gif", multiple: true, style: { display: 'none' }, onChange: (event) => {
                                    addFiles([...(event.target.files ?? [])]);
                                    event.target.value = '';
                                } }), _jsxs("div", { style: { position: 'relative', flex: 1, minWidth: 0, display: 'flex' }, children: [_jsx("textarea", { ref: inputRef, "aria-label": `Message ${sessionId}`, value: draft, onChange: event => setDraft(event.target.value), onKeyDown: onComposerKeyDown, rows: 2, placeholder: "\u56DE\u8F66\u53D1\u9001\u6D88\u606F / shift+\u56DE\u8F66\u6362\u884C", style: {
                                            flex: 1,
                                            resize: 'none',
                                            fontSize: 13,
                                            lineHeight: `${COMPOSER_LINE_HEIGHT}px`,
                                            padding: '6px 8px 6px 42px',
                                            borderRadius: 8,
                                            border: 'none',
                                            outline: 'none',
                                            background: 'transparent',
                                            color: 'var(--dsw-alias-label-primary, #1f2328)',
                                            minWidth: 0,
                                            overflowY: 'auto',
                                        } }), _jsx("button", { type: "button", "data-ms-composer-action": true, ...(running ? { 'data-ms-cancel': true } : { 'data-ms-attach': true }), "aria-label": running ? '中止当前回合' : '上传附件', title: running ? '中止' : '上传附件', onClick: () => {
                                            if (running) {
                                                void session?.cancel();
                                                return;
                                            }
                                            fileInputRef.current?.click();
                                        }, style: {
                                            position: 'absolute',
                                            left: 5,
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            width: 26,
                                            height: 26,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: 0,
                                            /* 空闲时是圆的回形针，发送中变成方块中止键 */
                                            borderRadius: running ? 6 : 13,
                                            border: '1px solid var(--dsw-alias-border-l2, #d0d7de)',
                                            background: 'var(--dsw-alias-bg-layer-2, #f6f8fa)',
                                            color: running
                                                ? 'var(--dsw-alias-state-error-primary, #d1242f)'
                                                : 'var(--dsw-alias-label-primary, #1f2328)',
                                            cursor: 'pointer',
                                            transition: 'border-radius 120ms ease, color 120ms ease',
                                        }, children: running ? (_jsx("svg", { width: "10", height: "10", viewBox: "0 0 10 10", "aria-hidden": "true", children: _jsx("rect", { x: "1", y: "1", width: "8", height: "8", rx: "1.5", fill: "currentColor" }) })) : (_jsx("svg", { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: _jsx("path", { d: "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" }) })) })] })] })] })] }));
}
//# sourceMappingURL=MiniChatPane.js.map