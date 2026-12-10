import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/** 侧栏面板列表里的图标，规格与其他面板一致。 */
export function MultiSessionGlyph({ size = 16 }) {
    return (_jsxs("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinejoin: "round", "aria-hidden": "true", children: [_jsx("rect", { x: "2.2", y: "2.2", width: "5", height: "5", rx: "1.2" }), _jsx("rect", { x: "8.8", y: "2.2", width: "5", height: "5", rx: "1.2" }), _jsx("rect", { x: "2.2", y: "8.8", width: "5", height: "5", rx: "1.2" }), _jsx("rect", { x: "8.8", y: "8.8", width: "5", height: "5", rx: "1.2" })] }));
}
/** 旧版外壳的一级入口按钮；新版外壳直接用 `sidebar.panellist` 行。 */
export function MultiSessionNav({ wide, primaryPage, pageId, open }) {
    const selected = primaryPage === pageId;
    return (_jsxs("button", { type: "button", "data-ms-sidebar-entry": true, "aria-current": selected ? 'page' : undefined, "aria-label": "\u591A\u7A97\u53E3\u63A7\u5236\u53F0", title: "\u591A\u7A97\u53E3\u63A7\u5236\u53F0", onClick: open, style: {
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
}
//# sourceMappingURL=MultiSessionNav.js.map