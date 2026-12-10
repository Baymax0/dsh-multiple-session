import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
/** Sidebar action shared by the legacy primary-action and official footer slots. */
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
const subscribeClosed = () => () => { };
const getClosed = () => false;
/**
 * The official sidebar only exposes a footer action slot, so the entry is
 * rendered there and then relocated into the panel list (the same list that
 * hosts 每日汇总 / 插件), just above its「更多」launcher.
 */
function useSidebarUpperHost(enabled) {
    const marker = useRef(null);
    const [host, setHost] = useState(null);
    useLayoutEffect(() => {
        if (!enabled)
            return;
        // 从 footer 挂载点向上找包含「更多」（aria-haspopup=menu）的面板列表
        let nav = null;
        let cursor = marker.current?.parentElement ?? null;
        while (cursor !== null && cursor !== document.body) {
            const more = cursor.querySelector('nav button[aria-haspopup="menu"]');
            if (more instanceof HTMLElement && more.parentElement !== null) {
                nav = more.parentElement;
                break;
            }
            cursor = cursor.parentElement;
        }
        if (nav === null)
            return;
        const panelList = nav;
        const nextHost = document.createElement('div');
        nextHost.dataset.mcpSidebarUpper = '';
        Object.assign(nextHost.style, {
            display: 'flex',
            flex: 'none',
            width: '100%',
            minWidth: '0',
        });
        // 始终停在「更多」上方；列表重渲染后也重新贴回去
        const keepAboveMore = () => {
            const more = panelList.querySelector('button[aria-haspopup="menu"]');
            if (more === null) {
                if (nextHost.parentElement !== panelList)
                    panelList.appendChild(nextHost);
                return;
            }
            if (more.previousElementSibling !== nextHost) {
                panelList.insertBefore(nextHost, more);
            }
        };
        // 借用「更多」那行的类名，让悬停/选中态和原生面板行一致
        const copyRowClass = () => {
            const more = panelList.querySelector('button[aria-haspopup="menu"]');
            const row = nextHost.firstElementChild;
            if (more instanceof HTMLElement && row instanceof HTMLElement && row.className !== more.className) {
                row.className = more.className;
            }
        };
        keepAboveMore();
        const observer = new MutationObserver(() => {
            keepAboveMore();
            copyRowClass();
        });
        observer.observe(panelList, { childList: true });
        // 入口是 portal 进来的，行元素晚一拍才出现
        const hostObserver = new MutationObserver(copyRowClass);
        hostObserver.observe(nextHost, { childList: true, subtree: true });
        setHost(nextHost);
        return () => {
            observer.disconnect();
            hostObserver.disconnect();
            nextHost.remove();
        };
    }, [enabled]);
    return { marker, host };
}
/** 侧栏面板列表里的图标，规格与「每日汇总」一致。 */
export function MissionControlGlyph({ size = 16 }) {
    return (_jsxs("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinejoin: "round", "aria-hidden": "true", children: [_jsx("rect", { x: "2.2", y: "2.2", width: "5", height: "5", rx: "1.2" }), _jsx("rect", { x: "8.8", y: "2.2", width: "5", height: "5", rx: "1.2" }), _jsx("rect", { x: "2.2", y: "8.8", width: "5", height: "5", rx: "1.2" }), _jsx("rect", { x: "8.8", y: "8.8", width: "5", height: "5", rx: "1.2" })] }));
}
/** First-level sidebar entry that opens the Mission Control page. */
export function MissionControlNav({ wide, primaryPage, pageId, open, openState, placement = 'inline', }) {
    const overlayOpen = useSyncExternalStore(openState?.subscribe ?? subscribeClosed, openState?.getSnapshot ?? getClosed, getClosed);
    const selected = primaryPage === pageId || overlayOpen;
    const { marker, host } = useSidebarUpperHost(placement === 'sidebar-upper');
    const button = (_jsxs("button", { type: "button", "data-mcp-sidebar-entry": true, "aria-current": selected ? 'page' : undefined, "aria-label": "\u591A\u7A97\u53E3\u63A7\u5236\u53F0", title: "\u591A\u7A97\u53E3\u63A7\u5236\u53F0", onClick: open, style: {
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
        }, children: [_jsx("span", { "aria-hidden": "true", children: "\u25A6" }), wide ? _jsx("span", { children: "\u591A\u7A97\u53E3\u63A7\u5236\u53F0" }) : null] }));
    if (placement === 'inline')
        return button;
    return (_jsxs(_Fragment, { children: [_jsx("span", { ref: marker, hidden: true }), host === null ? null : createPortal(button, host)] }));
}
//# sourceMappingURL=MissionControlNav.js.map