window.__ModuleLoader__.load({
	id: "dsh-multiple-session",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		react = __toESM(react, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		let react_dom = require("react-dom");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		// src/client/MultiSessionNav.tsx
		/** 侧栏入口图标与旧版外壳的一级入口按钮。 */
		/** 侧栏面板列表里的图标，规格与其他面板一致。 */
		function MultiSessionGlyph({ size = 16 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.4,
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "2.2",
						y: "2.2",
						width: "5",
						height: "5",
						rx: "1.2"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "8.8",
						y: "2.2",
						width: "5",
						height: "5",
						rx: "1.2"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "2.2",
						y: "8.8",
						width: "5",
						height: "5",
						rx: "1.2"
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
						x: "8.8",
						y: "8.8",
						width: "5",
						height: "5",
						rx: "1.2"
					})
				]
			});
		}
		/** 旧版外壳的一级入口按钮；新版外壳直接用 `sidebar.panellist` 行。 */
		function MultiSessionNav({ wide, primaryPage, pageId, open }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				"data-ms-sidebar-entry": true,
				"aria-current": primaryPage === pageId ? "page" : void 0,
				"aria-label": "多窗口控制台",
				title: "多窗口控制台",
				onClick: open,
				style: {
					display: "flex",
					alignItems: "center",
					gap: 8,
					width: "100%",
					padding: "8px 12px",
					border: 0,
					background: "transparent",
					color: "inherit",
					cursor: "pointer",
					fontSize: 14
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "▦"
				}), wide ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "多窗口控制台" }) : null]
			});
		}
		// src/client/drag.ts
		/** 窗口在多窗口控制台内部拖拽时使用的 MIME 标记（侧栏会话行不会带它）。 */
		const PANE_DRAG_MIME = "application/x-ms-pane";
		// src/client/pane-store.ts
		/**
		* 多窗口网格的极简模块级状态存储。
		*
		* This is intentionally framework-free: the client plugin owns the pane set
		* and the page component subscribes through `useSyncExternalStore`. Pane ids,
		* per-pane sizes, row assignments, and composer heights are persisted to
		* localStorage so a reload restores the same view. Rows are dynamic: a new
		* row is created whenever the current row would overflow the available width.
		*/
		const STORAGE_KEY = "dsh.multiple-session.v6";
		const LEGACY_KEYS = [
			"dsh.multiple-tui-simulator.v5",
			"dsh.multiple-tui-simulator.v4",
			"dsh.multiple-tui-simulator.v3",
			"dsh.multiple-tui-simulator.v2",
			"dsh.multiple-tui-simulator.v1"
		];
		const FALLBACK_PANE_SIZE = {
			width: 720,
			height: 520
		};
		const listeners = /* @__PURE__ */ new Set();
		let state = loadInitial();
		let revision = 0;
		function readRaw(key) {
			try {
				const raw = localStorage.getItem(key);
				return raw === null ? null : JSON.parse(raw);
			} catch {
				return null;
			}
		}
		function normalizeSizes(value) {
			const sizes = {};
			if (typeof value !== "object" || value === null) return sizes;
			for (const [id, entry] of Object.entries(value)) {
				if (typeof entry !== "object" || entry === null) continue;
				const candidate = entry;
				if (typeof candidate.width !== "number" || typeof candidate.height !== "number") continue;
				if (!Number.isFinite(candidate.width) || !Number.isFinite(candidate.height)) continue;
				const top = typeof candidate.top === "number" && Number.isFinite(candidate.top) ? Math.max(0, Math.round(candidate.top)) : 0;
				sizes[id] = {
					width: Math.max(360, Math.round(candidate.width)),
					height: Math.max(280, Math.round(candidate.height)),
					...top === 0 ? {} : { top }
				};
			}
			return sizes;
		}
		function normalizeRows(value) {
			const rows = {};
			if (typeof value !== "object" || value === null) return rows;
			for (const [id, row] of Object.entries(value)) if (typeof row === "number" && Number.isFinite(row) && row >= 0) rows[id] = Math.floor(row);
			return rows;
		}
		function normalizeComposerHeights(value) {
			const heights = {};
			if (typeof value !== "object" || value === null) return heights;
			for (const [id, height] of Object.entries(value)) {
				if (typeof height !== "number" || !Number.isFinite(height)) continue;
				heights[id] = Math.min(280, Math.max(48, Math.round(height)));
			}
			return heights;
		}
		function normalizePanes(value) {
			if (!Array.isArray(value)) return [];
			return value.filter((item) => typeof item === "string");
		}
		function parseState(raw) {
			if (typeof raw !== "object" || raw === null) return null;
			const record = raw;
			if (!Array.isArray(record.panes)) return null;
			return {
				panes: normalizePanes(record.panes),
				sizes: normalizeSizes(record.sizes),
				rows: normalizeRows(record.rows),
				composerHeights: normalizeComposerHeights(record.composerHeights)
			};
		}
		function loadInitial() {
			const current = parseState(readRaw(STORAGE_KEY));
			if (current !== null) return current;
			for (const key of LEGACY_KEYS) {
				const raw = readRaw(key);
				if (Array.isArray(raw)) {
					const panes = normalizePanes(raw);
					if (panes.length > 0) return {
						panes,
						sizes: {},
						rows: {},
						composerHeights: {}
					};
				}
				const parsed = parseState(raw);
				if (parsed !== null && parsed.panes.length > 0) return {
					panes: parsed.panes,
					sizes: {},
					rows: {},
					composerHeights: {}
				};
			}
			return {
				panes: [],
				sizes: {},
				rows: {},
				composerHeights: {}
			};
		}
		function persist() {
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
			} catch {}
		}
		function emit() {
			for (const listener of [...listeners]) listener();
		}
		/** Read the current pane session id list (stable reference until mutation). */
		function getPanes() {
			return state.panes;
		}
		/** Monotonic mutation counter; row/height changes bump it even when the pane list is unchanged. */
		function getPaneRevision() {
			return revision;
		}
		/** Read the persisted size of one pane. */
		function getPaneSize(sessionId) {
			return state.sizes[sessionId];
		}
		/** Read the persisted row assignment of one pane; absent means the primary row. */
		function getPaneRow(sessionId) {
			return state.rows[sessionId] ?? 0;
		}
		/** Read the persisted composer height of one pane. */
		function getComposerHeight(sessionId) {
			return state.composerHeights[sessionId] ?? 48;
		}
		/** Subscribe to pane list, size, row, or composer-height changes. @returns disposer. */
		function subscribePanes(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
		/** Replace the whole pane list, pruning sizes, rows, and heights of removed panes. */
		function setPanes(next) {
			const sizes = {};
			const rows = {};
			const composerHeights = {};
			for (const id of next) {
				const size = state.sizes[id];
				if (size !== void 0) sizes[id] = size;
				rows[id] = state.rows[id] ?? 0;
				composerHeights[id] = state.composerHeights[id] ?? 48;
			}
			state = {
				panes: next,
				sizes,
				rows,
				composerHeights
			};
			revision += 1;
			persist();
			emit();
		}
		/** Record a pane's user-resized dimensions, clamped to the pane minimums. */
		function setPaneSize(sessionId, size) {
			if (!state.panes.includes(sessionId)) return;
			const top = Math.max(0, Math.round(size.top ?? 0));
			const clamped = {
				width: Math.max(360, Math.round(size.width)),
				height: Math.max(280, Math.round(size.height)),
				...top === 0 ? {} : { top }
			};
			state = {
				...state,
				sizes: {
					...state.sizes,
					[sessionId]: clamped
				}
			};
			revision += 1;
			persist();
			emit();
		}
		/** Record one pane's user-adjusted composer height. */
		function setComposerHeight(sessionId, height) {
			if (!state.panes.includes(sessionId)) return;
			const clamped = Math.min(280, Math.max(48, Math.round(height)));
			if (state.composerHeights[sessionId] === clamped) return;
			state = {
				...state,
				composerHeights: {
					...state.composerHeights,
					[sessionId]: clamped
				}
			};
			revision += 1;
			persist();
			emit();
		}
		/** Append one session id when absent; new panes join the primary row. */
		function addPane(sessionId) {
			if (state.panes.includes(sessionId)) return;
			setPanes([...state.panes, sessionId]);
		}
		/** Remove one session id. */
		function removePane(sessionId) {
			if (!state.panes.includes(sessionId)) return;
			setPanes(state.panes.filter((id) => id !== sessionId));
		}
		/** Width used by the fit computation: persisted width, or the row's even share. */
		function paneFitWidth(sessionId, count, viewportWidth) {
			const persisted = state.sizes[sessionId];
			if (persisted !== void 0) return Math.min(persisted.width, Math.max(360, viewportWidth));
			return Math.max(360, Math.floor((viewportWidth - 0 * (count - 1)) / count));
		}
		/**
		* Recursively move the rightmost pane of any overflowing row to the next row
		* until every row fits the available width. Rows are renumbered contiguously.
		* @param viewportWidth - available grid width in px.
		*/
		function reflowRows(viewportWidth) {
			if (!Number.isFinite(viewportWidth) || viewportWidth <= 0 || state.panes.length === 0) return;
			const rows = /* @__PURE__ */ new Map();
			for (const id of state.panes) {
				const row = state.rows[id] ?? 0;
				const list = rows.get(row) ?? [];
				list.push(id);
				rows.set(row, list);
			}
			let changed = false;
			for (let guard = 0; guard < state.panes.length; guard += 1) {
				const rowNumbers = [...rows.keys()].sort((left, right) => left - right);
				let moved = false;
				for (const row of rowNumbers) {
					const ids = rows.get(row);
					if (ids === void 0 || ids.length <= 1) continue;
					if (ids.reduce((sum, id) => sum + paneFitWidth(id, ids.length, viewportWidth), 0) + 0 * (ids.length - 1) <= viewportWidth) continue;
					const lastId = ids[ids.length - 1];
					if (lastId === void 0) continue;
					ids.splice(ids.length - 1, 1);
					const nextRow = rows.get(row + 1) ?? [];
					nextRow.unshift(lastId);
					rows.set(row + 1, nextRow);
					changed = true;
					moved = true;
					break;
				}
				if (!moved) break;
			}
			if (!changed) return;
			const nextRows = {};
			[...rows.keys()].sort((left, right) => left - right).forEach((row, index) => {
				for (const id of rows.get(row) ?? []) nextRows[id] = index;
			});
			state = {
				...state,
				rows: nextRows
			};
			revision += 1;
			persist();
			emit();
		}
		/**
		* Insert or move one pane into a row at a specific horizontal position.
		* `beforeId` names the pane that should end up after the moved pane; omitted
		* means append to the row.
		* @param sessionId - pane to place (created if absent).
		* @param row - target row.
		* @param beforeId - existing pane that should follow the placed pane.
		*/
		function placePane(sessionId, row, beforeId) {
			const next = state.panes.filter((id) => id !== sessionId);
			const beforeIndex = beforeId === void 0 || beforeId === sessionId ? -1 : next.indexOf(beforeId);
			if (beforeIndex === -1) next.push(sessionId);
			else next.splice(beforeIndex, 0, sessionId);
			const composerHeights = state.composerHeights[sessionId] === void 0 ? state.composerHeights : { ...state.composerHeights };
			state = {
				panes: next,
				sizes: state.sizes,
				rows: {
					...state.rows,
					[sessionId]: row
				},
				composerHeights
			};
			revision += 1;
			persist();
			emit();
		}
		// src/client/language.ts
		/**
		* Shared UI-language reading for the client half.
		*
		* The shell publishes the active language on `<html lang>`; plugins observe it
		* rather than owning a locale preference. Both the page and the pane need it:
		* the page for its own copy, the pane because the shell's `MarkdownText`
		* requires a labels object for its code-block controls.
		*/
		/** Current document language tag, defaulting to English outside a browser. */
		function getDocumentLanguage() {
			return typeof document === "undefined" ? "en" : document.documentElement.lang || "en";
		}
		/** Observe `<html lang>` changes. @returns disposer. */
		function subscribeDocumentLanguage(listener) {
			if (typeof document === "undefined" || typeof MutationObserver === "undefined") return () => {};
			const observer = new MutationObserver(listener);
			observer.observe(document.documentElement, {
				attributes: true,
				attributeFilter: ["lang"]
			});
			return () => {
				observer.disconnect();
			};
		}
		/** Whether a language tag selects a Chinese variant. */
		function isChineseLanguage(language) {
			return language.toLowerCase().split("-")[0] === "zh";
		}
		const MARKDOWN_LABELS_EN = {
			code: {
				copyLabel: "Copy",
				copiedLabel: "Copied"
			},
			footnotes: "Footnotes"
		};
		const MARKDOWN_LABELS_ZH = {
			code: {
				copyLabel: "复制",
				copiedLabel: "已复制"
			},
			footnotes: "脚注"
		};
		/** Labels for one language tag (stable reference per language). */
		function markdownLabelsFor(language) {
			return isChineseLanguage(language) ? MARKDOWN_LABELS_ZH : MARKDOWN_LABELS_EN;
		}
		/** Reactive labels following the active document language. */
		function useMarkdownLabels() {
			return markdownLabelsFor((0, react.useSyncExternalStore)(subscribeDocumentLanguage, getDocumentLanguage, () => "en"));
		}
		// src/client/MiniChatPane.tsx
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
		/**
		* Stable empty Chat snapshot.
		*
		* `useSyncExternalStore` compares snapshots by identity, so a source must never
		* hand back a freshly built object for an unmaterialized target — that spins
		* the render loop. The shell's own Chat consumer falls back to a frozen
		* constant for exactly this reason.
		*/
		const EMPTY_CHAT_SNAPSHOT = { legacy: {
			nodes: [],
			partial: null
		} };
		const EMPTY_STATUS = /* @__PURE__ */ new Map();
		/** Bind a bare observable to React without pulling in the shell's store package. */
		function useObservable$1(source, fallback) {
			const subscribe = (0, react.useMemo)(() => source === void 0 ? () => () => {} : (listener) => source.subscribe(listener), [source]);
			const getSnapshot = (0, react.useMemo)(() => source === void 0 ? () => fallback : () => source.getSnapshot(), [source, fallback]);
			return (0, react.useSyncExternalStore)(subscribe, getSnapshot, () => fallback);
		}
		const COMPOSER_LINE_HEIGHT = 18;
		const IMAGE_MEDIA_TYPES = [
			"image/png",
			"image/jpeg",
			"image/webp",
			"image/gif"
		];
		const MAX_IMAGE_BYTES = 10485760;
		const MAX_IMAGES_PER_MESSAGE = 4;
		let attachmentSeq = 0;
		function imageMediaType(value) {
			if (IMAGE_MEDIA_TYPES.includes(value)) return value;
			throw new Error(`unsupported image media type: ${value || "(empty)"}`);
		}
		function bytesToBase64(data) {
			let binary = "";
			const chunk = 32768;
			for (let offset = 0; offset < data.length; offset += chunk) binary += String.fromCharCode(...data.subarray(offset, offset + chunk));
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
			return content.map((block) => block.type === "text" && block.text !== void 0 ? block.text : "").join("");
		}
		/** First non-empty line of a collapsed tool/call/result/command row. */
		function firstLine(text, max) {
			const line = text.split("\n").find((candidate) => candidate.trim() !== "") ?? "";
			return line.length > max ? `${line.slice(0, max - 1)}…` : line;
		}
		/** 外壳注入到用户消息里的运行时提示（耗时、时区），面板里不显示。 */
		const RUNTIME_NOTICE = /^\s*(Time sampled while preparing|Browser time zone for this request|Elapsed since the preceding)/i;
		function stripRuntimeNotices(text) {
			if (!RUNTIME_NOTICE.test(text)) return text;
			return text.split("\n").filter((line) => !RUNTIME_NOTICE.test(line)).join("\n").trimEnd();
		}
		function visibleNodes(nodes) {
			return nodes.filter((node) => node.kind === "user" || node.kind === "assistant" || node.kind === "steering" || node.kind === "context" || node.kind === "tool-result" || node.kind === "command" || node.kind === "turn-error" || node.kind === "turn-max-tokens");
		}
		/** In-progress or final assistant blocks, rendered with the Harness markdown pipeline. */
		function AssistantBlocksView({ blocks, streaming = false, labels }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: blocks.map((block, index) => {
				const key = `${block.kind}-${index}`;
				switch (block.kind) {
					case "text": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MarkdownText, {
						text: block.text,
						streaming,
						labels
					}, key);
					case "reasoning":
					case "tool-call": return null;
					case "image": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							fontSize: 12,
							color: "var(--dsw-alias-label-primary-dimmed, #656d76)"
						},
						children: "🖼 Image attachment"
					}, key);
					default: return null;
				}
			}) });
		}
		/** 工具名到中文动作的映射，括号里给人看的。 */
		const ACTIVITY_LABELS = {
			bash: "运行命令",
			shell: "运行命令",
			run_command: "运行命令",
			read: "读取文件",
			read_file: "读取文件",
			write: "写入文件",
			write_file: "写入文件",
			edit: "修改文件",
			edit_file: "修改文件",
			multi_edit: "修改文件",
			glob: "查找文件",
			grep: "搜索代码",
			web_search: "搜索网络",
			web_fetch: "读取网页",
			todo_write: "整理任务",
			present: "整理产物",
			subagent: "派发子任务"
		};
		function activityLabel(name) {
			return ACTIVITY_LABELS[name] ?? name;
		}
		/** 当前这一步在做什么，用于「正在处理中…（ ）」里的说明。 */
		function currentActivity(nodes) {
			for (let index = nodes.length - 1; index >= 0; index -= 1) {
				const node = nodes[index];
				if (node.kind === "command") return `/${node.name ?? node.commandId}`;
				if (node.kind === "tool-result") return node.call === void 0 ? null : activityLabel(node.call.name);
				if (node.kind === "assistant") for (let blockIndex = node.blocks.length - 1; blockIndex >= 0; blockIndex -= 1) {
					const block = node.blocks[blockIndex];
					if (block.kind === "tool-call") return activityLabel(block.name);
					if (block.kind === "text" && block.text.trim() !== "") return "正在输出";
				}
				if (node.kind === "user") return null;
			}
			return null;
		}
		/**
		* Render one session's conversation with an input box and live controls.
		*/
		function MiniChatPane({ sessionId, session, chat, sessionStatus, directory, listCommands, permissionOptions, openInMain }) {
			const [draft, setDraft] = (0, react.useState)("");
			const [commands, setCommands] = (0, react.useState)([]);
			const [slashIndex, setSlashIndex] = (0, react.useState)(0);
			const [slashDismissed, setSlashDismissed] = (0, react.useState)(false);
			const inputRef = (0, react.useRef)(null);
			const chatRef = (0, react.useRef)(null);
			const composerRef = (0, react.useRef)(null);
			const [atBottom, setAtBottom] = (0, react.useState)(true);
			const atBottomRef = (0, react.useRef)(true);
			const composerDragRef = (0, react.useRef)(null);
			const [composerLive, setComposerLive] = (0, react.useState)(null);
			const manualComposerHeight = (0, react.useSyncExternalStore)(subscribePanes, () => getComposerHeight(sessionId), () => 48);
			const composerHeight = composerLive ?? manualComposerHeight;
			const [attachments, setAttachments] = (0, react.useState)([]);
			const [attachmentError, setAttachmentError] = (0, react.useState)(null);
			const fileInputRef = (0, react.useRef)(null);
			const subscribeSession = (0, react.useMemo)(() => session === void 0 ? () => () => {} : (listener) => session.subscribe(listener), [session]);
			/** Session lifecycle/control state: running, paging, pending local echoes. */
			const snapshot = (0, react.useSyncExternalStore)(subscribeSession, () => session?.getSnapshot() ?? null, () => session?.getSnapshot() ?? null);
			const subscribeChat = (0, react.useMemo)(() => chat === void 0 ? () => () => {} : (listener) => chat.subscribe(listener), [chat]);
			/** Assembled transcript for this session: materialized nodes and streaming partial. */
			const chatSnapshot = (0, react.useSyncExternalStore)(subscribeChat, () => chat === void 0 ? void 0 : chat.getSnapshot(), () => void 0);
			const queue = useObservable$1((0, react.useMemo)(() => session?.projections.faceOf("inbox"), [session]), void 0)?.["next-turn"] ?? [];
			const pendingQueue = (snapshot?.pendingSubmissions ?? []).filter((item) => item.placement === "queued");
			const status = useObservable$1(sessionStatus, EMPTY_STATUS).get(sessionId);
			(0, react.useEffect)(() => {
				let cancelled = false;
				listCommands(sessionId).then((list) => {
					if (!cancelled) setCommands(list);
				});
				return () => {
					cancelled = true;
				};
			}, [listCommands, sessionId]);
			(0, react.useEffect)(() => {
				setSlashIndex(0);
				setSlashDismissed(false);
			}, [draft]);
			(0, react.useLayoutEffect)(() => {
				const input = inputRef.current;
				if (input === null) return;
				input.style.height = "auto";
				const naturalHeight = Math.min(input.scrollHeight, 120);
				input.style.height = `${Math.max(naturalHeight, composerHeight)}px`;
			}, [composerHeight, draft]);
			const slashQuery = draft.startsWith("/") && !draft.includes(" ") ? draft.slice(1) : null;
			const slashOpen = slashQuery !== null && !slashDismissed;
			const slashCandidates = (0, react.useMemo)(() => {
				if (slashQuery === null) return [];
				const query = slashQuery.toLowerCase();
				return commands.filter((command) => command.name.toLowerCase().includes(query)).slice(0, 8);
			}, [commands, slashQuery]);
			const slashPick = slashCandidates[slashIndex] ?? slashCandidates[0];
			const addFiles = (files) => {
				if (files.length === 0) return;
				const unsupported = files.find((file) => !IMAGE_MEDIA_TYPES.includes(file.type));
				if (unsupported !== void 0) {
					setAttachmentError(`Unsupported file type: ${unsupported.type || "unknown"}. Only PNG/JPEG/WebP/GIF images are supported.`);
					return;
				}
				if (attachments.length + files.length > MAX_IMAGES_PER_MESSAGE) {
					setAttachmentError(`Too many images. Limit is ${MAX_IMAGES_PER_MESSAGE} per message.`);
					return;
				}
				if (files.some((file) => file.size > MAX_IMAGE_BYTES)) {
					setAttachmentError("有图片超过 10 MB 的单张上限。");
					return;
				}
				setAttachmentError(null);
				const next = files.map((file) => {
					attachmentSeq += 1;
					return {
						id: `pane-attachment-${attachmentSeq}`,
						file,
						previewUrl: URL.createObjectURL(file)
					};
				});
				setAttachments((prev) => [...prev, ...next]);
			};
			const removeAttachment = (id) => {
				const target = attachments.find((attachment) => attachment.id === id);
				if (target !== void 0) URL.revokeObjectURL(target.previewUrl);
				setAttachments((prev) => prev.filter((attachment) => attachment.id !== id));
			};
			const submit = (event) => {
				event.preventDefault();
				if (running) return;
				const text = draft.trim();
				if (text === "" && attachments.length === 0 || session === void 0) return;
				if (text.startsWith("/")) {
					session.command(text);
					setDraft("");
					return;
				}
				(async () => {
					const content = [...await Promise.all(attachments.map(async (attachment) => {
						const data = bytesToBase64(new Uint8Array(await attachment.file.arrayBuffer()));
						return {
							type: "image",
							mediaType: imageMediaType(attachment.file.type),
							data,
							...attachment.file.name === "" ? {} : { name: attachment.file.name }
						};
					})), ...text === "" ? [] : [{
						type: "text",
						text
					}]];
					await session.prompt(content, "queue");
					for (const attachment of attachments) URL.revokeObjectURL(attachment.previewUrl);
					setAttachments([]);
					setDraft("");
				})().catch(() => {
					setAttachmentError("附件发送失败。");
				});
			};
			const onComposerKeyDown = (event) => {
				if (slashOpen && slashCandidates.length > 0) {
					if (event.key === "ArrowDown") {
						event.preventDefault();
						setSlashIndex((slashIndex + 1) % slashCandidates.length);
						return;
					}
					if (event.key === "ArrowUp") {
						event.preventDefault();
						setSlashIndex((slashIndex - 1 + slashCandidates.length) % slashCandidates.length);
						return;
					}
					if (event.key === "Enter" && slashPick !== void 0) {
						event.preventDefault();
						setDraft(`/${slashPick.name} `);
						inputRef.current?.focus();
						return;
					}
					if (event.key === "Escape") {
						event.preventDefault();
						setSlashDismissed(true);
						return;
					}
				}
				if (event.key === "Enter" && !event.shiftKey) {
					event.preventDefault();
					event.currentTarget.form?.requestSubmit();
				}
			};
			const updateAtBottom = () => {
				const chat = chatRef.current;
				if (chat === null) return;
				const next = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 24;
				atBottomRef.current = next;
				setAtBottom(next);
			};
			const scrollToBottom = (smooth) => {
				chatRef.current?.scrollTo({
					top: chatRef.current.scrollHeight,
					behavior: smooth ? "smooth" : "auto"
				});
			};
			(0, react.useEffect)(() => {
				if (chatRef.current !== null) {
					scrollToBottom(false);
					updateAtBottom();
				}
			}, []);
			(0, react.useEffect)(() => {
				if (atBottomRef.current) scrollToBottom(false);
			}, [snapshot, chatSnapshot]);
			const startComposerResize = (event) => {
				const composer = composerRef.current;
				if (composer === null) return;
				event.preventDefault();
				event.stopPropagation();
				const rect = composer.getBoundingClientRect();
				composerDragRef.current = {
					pointerId: event.pointerId,
					startY: event.clientY,
					startHeight: rect.height
				};
				setComposerLive(rect.height);
				event.currentTarget.setPointerCapture(event.pointerId);
			};
			const moveComposerResize = (event) => {
				const start = composerDragRef.current;
				if (start === null || start.pointerId !== event.pointerId) return;
				if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
				const height = Math.min(280, Math.max(48, start.startHeight - (event.clientY - start.startY)));
				setComposerLive(height);
			};
			const finishComposerResize = (event, commit) => {
				const start = composerDragRef.current;
				if (start === null || start.pointerId !== event.pointerId) return;
				const height = commit ? composerLive : null;
				composerDragRef.current = null;
				setComposerLive(null);
				if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
				if (commit && height !== null && height !== start.startHeight) setComposerHeight(sessionId, height);
			};
			const nodes = chatSnapshot === void 0 ? [] : visibleNodes(chatSnapshot.legacy.nodes);
			const partial = chatSnapshot?.legacy.partial ?? null;
			const activity = (0, react.useMemo)(() => currentActivity(nodes), [nodes]);
			const running = snapshot?.running ?? false;
			const [waitSeconds, setWaitSeconds] = (0, react.useState)(0);
			(0, react.useEffect)(() => {
				if (!running) {
					setWaitSeconds(0);
					return;
				}
				const startedAt = Date.now();
				setWaitSeconds(0);
				const timer = window.setInterval(() => {
					setWaitSeconds(Math.floor((Date.now() - startedAt) / 1e3));
				}, 1e3);
				return () => {
					window.clearInterval(timer);
				};
			}, [running, sessionId]);
			const hasMore = snapshot?.hasMore ?? false;
			const markdownLabels = useMarkdownLabels();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				"data-ms-chat": true,
				onDragOver: (event) => {
					if (event.dataTransfer.types.includes("Files")) event.preventDefault();
				},
				onDrop: (event) => {
					const files = [...event.dataTransfer?.files ?? []];
					if (files.length > 0) {
						event.preventDefault();
						event.stopPropagation();
						addFiles(files);
					}
				},
				onPasteCapture: (event) => {
					const files = [...event.clipboardData?.files ?? []];
					if (files.length > 0) addFiles(files);
				},
				style: {
					display: "flex",
					flexDirection: "column",
					height: "100%",
					minHeight: 0,
					fontFamily: "var(--dsw-font-family, system-ui, sans-serif)",
					color: "var(--dsw-alias-label-primary, #1f2328)"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: PANE_CSS }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: chatRef,
						"data-ms-chat-scroll": true,
						onScroll: updateAtBottom,
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 8,
							overflow: "auto",
							flex: 1,
							minHeight: 0,
							padding: 10,
							marginRight: 8
						},
						children: [
							hasMore && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-ms-load-older": true,
								onClick: () => {
									session?.loadOlder();
								},
								style: {
									alignSelf: "center",
									padding: "4px 10px",
									fontSize: 12,
									borderRadius: 6,
									border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
									background: "var(--dsw-alias-bg-layer-1, #fff)",
									color: "var(--dsw-alias-label-primary, #1f2328)",
									cursor: "pointer"
								},
								children: "Load older"
							}),
							snapshot === null || chatSnapshot === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: { color: "var(--dsw-alias-label-primary-dimmed, #656d76)" },
								children: [
									"Loading session ",
									sessionId,
									"…"
								]
							}) : nodes.length === 0 && partial === null && queue.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: { color: "var(--dsw-alias-label-primary-dimmed, #656d76)" },
								children: "No messages yet."
							}) : nodes.map((node) => {
								const isUser = node.kind === "user" || node.kind === "steering";
								if (node.kind === "assistant") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										alignSelf: "stretch",
										padding: "2px 0",
										fontSize: 13,
										lineHeight: 1.6
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AssistantBlocksView, {
										blocks: node.blocks,
										labels: markdownLabels
									})
								}, node.seq);
								if (node.kind === "tool-result" || node.kind === "command") return null;
								if (node.kind === "turn-error" || node.kind === "turn-max-tokens") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										alignSelf: "center",
										color: "var(--dsw-alias-state-error-primary, #d1242f)",
										fontSize: 12
									},
									children: node.kind === "turn-error" ? node.message : "输出长度达到上限，回合已停止"
								}, node.seq);
								if (node.kind !== "user" && node.kind !== "steering" && node.kind !== "context") return null;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									style: {
										alignSelf: isUser ? "flex-end" : "flex-start",
										maxWidth: isUser ? "85%" : "96%",
										padding: isUser ? "6px 10px" : "2px 0",
										borderRadius: isUser ? 8 : 0,
										background: isUser ? "var(--dsw-alias-button-primary-dimmed, #e8f0fe)" : "transparent",
										border: isUser ? "1px solid var(--dsw-alias-border-l2, #d0d7de)" : "none",
										color: "var(--dsw-alias-label-primary, #1f2328)",
										whiteSpace: "pre-wrap",
										wordBreak: "break-word",
										fontSize: 13,
										lineHeight: 1.6
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MarkdownText, {
										text: stripRuntimeNotices(textBlocksText(node.content)),
										labels: markdownLabels
									})
								}, node.seq);
							}),
							!running && partial !== null && partial.blocks.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									alignSelf: "stretch",
									padding: "2px 0",
									fontSize: 13,
									lineHeight: 1.6
								},
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AssistantBlocksView, {
									blocks: partial.blocks,
									streaming: true,
									labels: markdownLabels
								})
							}),
							(queue.length > 0 || pendingQueue.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 4
								},
								children: [queue.map((item) => {
									const text = firstLine(stripRuntimeNotices(textBlocksText(item.content)), 120);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											alignSelf: "flex-end",
											maxWidth: "85%",
											padding: "4px 8px",
											borderRadius: 8,
											background: "var(--dsw-alias-bg-mask-drop, rgba(0,0,0,0.04))",
											border: "1px dashed var(--dsw-alias-border-l3, #d0d7de)",
											fontSize: 12,
											display: "flex",
											gap: 8,
											alignItems: "center"
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["⏳ ", text] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Remove queued message ${text}`,
											onClick: () => {
												session?.updateQueue(item.id, { kind: "remove" });
											},
											style: {
												border: 0,
												background: "transparent",
												cursor: "pointer"
											},
											children: "×"
										})]
									}, item.id);
								}), pendingQueue.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										alignSelf: "flex-end",
										maxWidth: "85%",
										padding: "4px 8px",
										borderRadius: 8,
										background: "var(--dsw-alias-bg-mask-drop, rgba(0,0,0,0.04))",
										border: "1px dashed var(--dsw-alias-border-l3, #d0d7de)",
										fontSize: 12,
										color: "var(--dsw-alias-label-primary-dimmed, #656d76)"
									},
									children: ["⏳ ", firstLine(item.text, 120)]
								}, item.requestId))]
							}),
							status?.pendingInteraction !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-ms-open-main": true,
								onClick: openInMain,
								style: {
									alignSelf: "center",
									padding: "6px 10px",
									fontSize: 12,
									borderRadius: 6,
									border: "1px solid var(--dsw-alias-state-warn-primary, #bf8700)",
									background: "var(--dsw-alias-bg-layer-1, #fff)",
									color: "var(--dsw-alias-label-primary, #1f2328)",
									cursor: "pointer"
								},
								children: "Approval / plan review — open in main conversation"
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: composerRef,
						"data-ms-composer": true,
						style: {
							borderTop: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
							padding: 8,
							minHeight: composerHeight,
							boxSizing: "border-box",
							background: "color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 93%, #000)",
							flexShrink: 0,
							position: "relative"
						},
						children: [
							running && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								"data-ms-processing": true,
								style: {
									position: "absolute",
									left: 8,
									bottom: "100%",
									marginBottom: 4,
									padding: "1px 8px",
									borderRadius: 999,
									background: "var(--dsw-alias-bg-layer-2, #f6f8fa)",
									border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
									color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
									fontSize: 11,
									lineHeight: "18px",
									whiteSpace: "nowrap",
									pointerEvents: "none",
									zIndex: 2
								},
								children: `正在处理中…${activity === null ? "" : `（${activity}）`}（${waitSeconds}秒）`
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								"data-ms-composer-resize": true,
								"aria-label": "调整输入框高度",
								title: "上下拖动可调整输入框高度",
								onPointerDown: startComposerResize,
								onPointerMove: moveComposerResize,
								onPointerUp: (event) => finishComposerResize(event, true),
								onPointerCancel: (event) => finishComposerResize(event, false),
								style: {
									position: "absolute",
									top: -4,
									left: 0,
									right: 0,
									height: 8,
									cursor: "ns-resize",
									touchAction: "none",
									zIndex: 4
								}
							}),
							!atBottom && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-ms-scroll-bottom": true,
								"aria-label": "跳到最新消息",
								title: "跳到最新消息",
								onClick: () => scrollToBottom(true),
								style: {
									position: "absolute",
									right: 12,
									top: -34,
									width: 26,
									height: 26,
									borderRadius: "50%",
									border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
									background: "var(--dsw-alias-bg-layer-1, #fff)",
									color: "var(--dsw-alias-label-primary, #1f2328)",
									cursor: "pointer",
									boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
									zIndex: 4
								},
								children: "↓"
							}),
							slashOpen && slashCandidates.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								"data-ms-slash-menu": true,
								role: "listbox",
								"aria-label": "斜杠命令",
								style: {
									position: "absolute",
									left: 8,
									right: 8,
									bottom: "100%",
									marginBottom: 4,
									border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
									borderRadius: 8,
									background: "var(--dsw-alias-bg-layer-1, #fff)",
									boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
									overflow: "hidden",
									zIndex: 5
								},
								children: slashCandidates.map((command, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "option",
									"aria-selected": index === slashIndex,
									onMouseDown: (event) => {
										event.preventDefault();
										setDraft(`/${command.name} `);
										inputRef.current?.focus();
									},
									style: {
										display: "flex",
										alignItems: "baseline",
										gap: 8,
										width: "100%",
										padding: "6px 10px",
										border: 0,
										borderBottom: "1px solid var(--dsw-alias-border-l1, rgba(0,0,0,0.04))",
										background: index === slashIndex ? "var(--dsw-alias-bg-layer-2, #f6f8fa)" : "transparent",
										color: "var(--dsw-alias-label-primary, #1f2328)",
										cursor: "pointer",
										textAlign: "left",
										fontSize: 12
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										style: {
											fontWeight: 600,
											flexShrink: 0
										},
										children: ["/", command.name]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
											overflow: "hidden",
											textOverflow: "ellipsis",
											whiteSpace: "nowrap"
										},
										children: command.hint ?? command.description
									})]
								}, command.name))
							}),
							attachments.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								"data-ms-attachment-rail": true,
								style: {
									display: "flex",
									gap: 6,
									overflowX: "auto",
									marginBottom: 6,
									paddingBottom: 2
								},
								children: attachments.map((attachment) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										position: "relative",
										flexShrink: 0
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
										src: attachment.previewUrl,
										alt: attachment.file.name,
										style: {
											width: 56,
											height: 56,
											objectFit: "cover",
											borderRadius: 6,
											border: "1px solid var(--dsw-alias-border-l2, #d0d7de)"
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": `Remove attachment ${attachment.file.name}`,
										onClick: () => removeAttachment(attachment.id),
										style: {
											position: "absolute",
											top: -4,
											right: -4,
											width: 18,
											height: 18,
											borderRadius: "50%",
											border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
											background: "var(--dsw-alias-bg-layer-1, #fff)",
											color: "var(--dsw-alias-label-primary, #1f2328)",
											cursor: "pointer",
											fontSize: 12,
											lineHeight: 1,
											padding: 0
										},
										children: "×"
									})]
								}, attachment.id))
							}),
							attachmentError !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									marginBottom: 6,
									color: "var(--dsw-alias-state-error-primary, #d1242f)",
									fontSize: 11
								},
								children: attachmentError
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
								onSubmit: submit,
								style: {
									display: "flex",
									gap: 6,
									alignItems: "flex-end"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									ref: fileInputRef,
									type: "file",
									accept: "image/png,image/jpeg,image/webp,image/gif",
									multiple: true,
									style: { display: "none" },
									onChange: (event) => {
										addFiles([...event.target.files ?? []]);
										event.target.value = "";
									}
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										position: "relative",
										flex: 1,
										minWidth: 0,
										display: "flex"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
										ref: inputRef,
										"aria-label": `Message ${sessionId}`,
										value: draft,
										onChange: (event) => setDraft(event.target.value),
										onKeyDown: onComposerKeyDown,
										rows: 2,
										placeholder: "回车发送消息 / shift+回车换行",
										style: {
											flex: 1,
											resize: "none",
											fontSize: 13,
											lineHeight: `${COMPOSER_LINE_HEIGHT}px`,
											padding: "6px 8px 6px 42px",
											borderRadius: 8,
											border: "none",
											outline: "none",
											background: "transparent",
											color: "var(--dsw-alias-label-primary, #1f2328)",
											minWidth: 0,
											overflowY: "auto"
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										"data-ms-composer-action": true,
										...running ? { "data-ms-cancel": true } : { "data-ms-attach": true },
										"aria-label": running ? "中止当前回合" : "上传附件",
										title: running ? "中止" : "上传附件",
										onClick: () => {
											if (running) {
												session?.cancel();
												return;
											}
											fileInputRef.current?.click();
										},
										style: {
											position: "absolute",
											left: 5,
											top: "50%",
											transform: "translateY(-50%)",
											width: 26,
											height: 26,
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											padding: 0,
											borderRadius: running ? 6 : 13,
											border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
											background: "var(--dsw-alias-bg-layer-2, #f6f8fa)",
											color: running ? "var(--dsw-alias-state-error-primary, #d1242f)" : "var(--dsw-alias-label-primary, #1f2328)",
											cursor: "pointer",
											transition: "border-radius 120ms ease, color 120ms ease"
										},
										children: running ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
											width: "10",
											height: "10",
											viewBox: "0 0 10 10",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
												x: "1",
												y: "1",
												width: "8",
												height: "8",
												rx: "1.5",
												fill: "currentColor"
											})
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
											width: "14",
											height: "14",
											viewBox: "0 0 24 24",
											fill: "none",
											stroke: "currentColor",
											strokeWidth: "2",
											strokeLinecap: "round",
											strokeLinejoin: "round",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" })
										})
									})]
								})]
							})
						]
					})
				]
			});
		}
		// src/client/PaneToolbar.tsx
		/**
		* Compact per-pane controls: permission preset, model route, and reasoning
		* effort. All three write through the same public surfaces as the main
		* conversation (session.command('/permission ...') and the shared
		* ModelDirectory), so the pane and the main view stay on one source of truth.
		*/
		const EMPTY_MODELS = {
			current: null,
			routable: null,
			groups: [],
			failures: [],
			status: "idle",
			pending: null,
			error: null
		};
		/** Bind a bare observable to React without pulling in web-react. */
		function useObservable(source, fallback) {
			const subscribe = (0, react.useMemo)(() => source === void 0 ? () => () => {} : (fn) => source.subscribe(fn), [source]);
			const getSnapshot = (0, react.useMemo)(() => source === void 0 ? () => fallback : () => source.getSnapshot(), [source, fallback]);
			return (0, react.useSyncExternalStore)(subscribe, getSnapshot, () => fallback);
		}
		/** Stable key for one provider/model row. */
		function modelKey(providerId, modelId) {
			return `${providerId}\u0000${modelId}`;
		}
		function groupModels(groups) {
			const rows = [];
			for (const group of groups) {
				const models = group.models ?? [];
				for (const model of models) rows.push({
					provider: group.id,
					modelId: model.id,
					name: model.name,
					reasoningEfforts: model.reasoning?.efforts.map((effort) => effort.id) ?? [],
					defaultEffort: model.reasoning?.defaultEffort
				});
			}
			return rows;
		}
		/** Display label for one permission preset option. */
		function permissionLabel(value, name) {
			if (value === "read-only") return "只读";
			if (value === "workspace-write") return "工作区写入";
			if (value === "danger-full-access") return "完全访问";
			return name;
		}
		/** Compact toolbar for the per-pane permission/model/thinking choices. */
		function PaneToolbar({ session, directory, permissionOptions }) {
			const permission = useObservable(session.projections.faceOf("permissions"), void 0);
			const models = useObservable(directory?.store, EMPTY_MODELS);
			const [error, setError] = (0, react.useState)(null);
			(0, react.useEffect)(() => {
				if (directory === void 0) return;
				let cancelled = false;
				directory.load().catch(() => {
					if (!cancelled) setError("模型列表加载失败");
				});
				return () => {
					cancelled = true;
				};
			}, [directory]);
			const rows = (0, react.useMemo)(() => groupModels(models.groups), [models.groups]);
			const currentModel = rows.find((row) => models.current !== null && row.provider === models.current.provider && row.modelId === models.current.model);
			const currentEffort = models.current?.reasoningEffort ?? currentModel?.defaultEffort ?? "";
			const selectPermission = (value) => {
				if (permission?.currentValue === value) return;
				if (value === "danger-full-access" && !window.confirm("为该会话开启完全访问权限？")) return;
				session.command(`/permission ${value}`).then(() => {
					setError(null);
				}, () => {
					setError("切换权限失败");
				});
			};
			const selectModel = async (value) => {
				if (directory === void 0) return;
				const separator = value.indexOf("\0");
				if (separator === -1) return;
				const provider = value.slice(0, separator);
				const modelId = value.slice(separator + 1);
				const row = rows.find((candidate) => candidate.provider === provider && candidate.modelId === modelId);
				if (row === void 0) return;
				const reasoningEffort = models.current?.provider === provider && models.current.model === modelId ? models.current?.reasoningEffort ?? row.defaultEffort : row.defaultEffort;
				const selection = {
					provider,
					model: modelId,
					...reasoningEffort === void 0 ? {} : { reasoningEffort }
				};
				try {
					setError(null);
					await directory.select(selection);
				} catch {
					setError("切换模型失败");
				}
			};
			const selectEffort = async (value) => {
				if (directory === void 0 || models.current === null) return;
				try {
					setError(null);
					await directory.select({
						...models.current,
						reasoningEffort: value
					});
				} catch {
					setError("切换思考模式失败");
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				"data-ms-controls": true,
				style: {
					display: "flex",
					flexWrap: "nowrap",
					gap: 5,
					alignItems: "center",
					padding: 0,
					border: 0,
					background: "transparent",
					fontSize: 11,
					flexShrink: 1,
					minWidth: 0,
					overflow: "hidden"
				},
				children: [
					permission !== void 0 && permissionOptions.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 4,
							minWidth: 0,
							flex: "0 1 auto"
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							"data-ms-permission": true,
							"aria-label": "权限预设",
							value: permission.currentValue,
							onChange: (event) => selectPermission(event.target.value),
							style: blueSelectStyle,
							children: permissionOptions.filter((option) => option.value !== "custom").map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: option.value,
								style: optionStyle,
								children: permissionLabel(option.value, option.name)
							}, option.value))
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 4,
							minWidth: 0,
							flex: "0 1 auto"
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
							"data-ms-model": true,
							"aria-label": "模型",
							value: models.current === null ? "" : modelKey(models.current.provider, models.current.model),
							onChange: (event) => {
								selectModel(event.target.value);
							},
							disabled: directory === void 0 || models.status === "loading" || models.status === "selecting",
							style: blueSelectStyle,
							children: [models.current === null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "",
								style: optionStyle,
								children: "加载中…"
							}), models.groups.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("optgroup", {
								label: group.name,
								style: optionStyle,
								children: group.models.map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
									value: modelKey(group.id, model.id),
									style: optionStyle,
									children: model.name
								}, modelKey(group.id, model.id)))
							}, group.id))]
						})
					}),
					currentModel !== void 0 && currentModel.reasoningEfforts.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 4,
							minWidth: 0,
							flex: "0 1 auto"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: {
								color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
								whiteSpace: "nowrap"
							},
							children: "思考"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							"data-ms-thinking": true,
							"aria-label": "思考模式",
							value: currentEffort,
							onChange: (event) => {
								selectEffort(event.target.value);
							},
							disabled: directory === void 0 || models.status === "loading" || models.status === "selecting",
							style: selectStyle,
							children: currentModel.reasoningEfforts.map((effort) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: effort,
								children: effort
							}, effort))
						})]
					}),
					error !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						style: {
							color: "var(--dsw-alias-state-error-primary, #d1242f)",
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
							maxWidth: 120
						},
						children: error
					})
				]
			});
		}
		const selectStyle = {
			flex: 1,
			minWidth: 0,
			maxWidth: 132,
			padding: "1px 3px",
			fontSize: 11,
			border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
			borderRadius: 5,
			background: "var(--dsw-alias-bg-layer-1, #fff)",
			color: "var(--dsw-alias-label-primary, #1f2328)"
		};
		/** 选择框里「当前值」用蓝色，点开后的选项仍是常规文字色。 */
		const blueSelectStyle = {
			...selectStyle,
			color: "var(--dsw-alias-state-business-primary, #4176e6)"
		};
		const optionStyle = { color: "var(--dsw-alias-label-primary, #1f2328)" };
		// src/client/MultiSessionPage.tsx
		/**
		* 多窗口控制台主页面。
		*
		* Panes live in stable portal hosts inside dynamic horizontal rows, so moving
		* a pane between rows preserves its conversation component and DOM. A row
		* that would overflow the available width moves its rightmost pane to a new
		* row, and a manual header drag can place a pane in any row. Panes with no
		* persisted size split their row's width evenly; each row scrolls horizontally
		* instead of auto-wrapping.
		* Panes are resizable through every edge and corner. Left-edge resizes
		* compensate the previous pane's width; top-edge resizes add a vertical
		* offset inside the row. A bottom-edge resize may grow past the current row:
		* the pane draws on top while dragging and the row height allocation below
		* gives way on commit, so taller panes squeeze the rows underneath instead of
		* being clamped at the row boundary.
		*/
		const PICKER_CSS = `
[data-ms-session-picker] button:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(0, 0, 0, 0.06)); }
`;
		const DROP_PREVIEW_CSS = `
[data-ms-row].ms-drop-target {
  outline: 2px dashed var(--dsw-alias-button-primary-fill, #1f2328);
  outline-offset: -2px;
  border-radius: 8px;
}
[data-ms-row].ms-drop-reject {
  outline: 2px dashed var(--dsw-alias-state-error-primary, #d1242f);
  outline-offset: -2px;
  border-radius: 8px;
  background: rgba(209, 36, 47, 0.06);
}
[data-ms-grid][data-ms-new-row]::after {
  content: '松开以新建一行';
  display: block;
  padding: 10px;
  border: 2px dashed var(--dsw-alias-border-l3, #a8b0b8);
  border-radius: 8px;
  color: var(--dsw-alias-label-primary-dimmed, #656d76);
  font-size: 12px;
  text-align: center;
}
/* While a pane is actively resized its live height may exceed its row, so the
 * row and grid stop clipping and the pane paints above the rows underneath. */
[data-ms-row]:has([data-ms-resizing]),
[data-ms-grid]:has([data-ms-resizing]) {
  overflow: visible !important;
}
[data-ms-pane][data-ms-resizing] {
  z-index: 10;
}
`;
		/**
		* Equal-size default for a pane with no persisted size: the row's width is
		* split evenly across its panes, and the grid height is split evenly across
		* the populated rows.
		* @param count - number of panes in the row.
		* @param viewport - measured rows area, or null before the first measure.
		* @param rowCount - total populated rows.
		* @returns the pane size to use until the user resizes it.
		*/
		function rowDefaultSize(count, viewport, rowCount) {
			if (viewport === null || viewport.width <= 0 || viewport.height <= 0) return FALLBACK_PANE_SIZE;
			const height = Math.max(280, Math.floor((viewport.height - 0 * (rowCount - 1)) / rowCount));
			return {
				width: Math.max(360, Math.floor((viewport.width - 0 * (count - 1)) / count)),
				height
			};
		}
		/**
		* Desired height of each row: never less than its even split of the grid, and
		* grown to fit the tallest persisted pane in that row. Rows with a taller pane
		* therefore push the rows below down; when the rows no longer fit the grid
		* view the grid scrolls vertically instead of clamping the pane.
		* @param rowIdsByNumber - pane ids per row, in row order.
		* @param viewport - measured grid area, or null before the first measure.
		* @returns height per row, in the same order as `rowIdsByNumber`.
		*/
		function desiredRowHeights(rowIdsByNumber, viewport) {
			if (viewport === null || viewport.width <= 0 || viewport.height <= 0) return rowIdsByNumber.map(() => FALLBACK_PANE_SIZE.height);
			const even = Math.max(280, Math.floor((viewport.height - 0 * (rowIdsByNumber.length - 1)) / rowIdsByNumber.length));
			return rowIdsByNumber.map((ids) => {
				let tallest = even;
				for (const id of ids) {
					const persisted = getPaneSize(id);
					if (persisted === void 0) continue;
					const bottom = (persisted.top ?? 0) + persisted.height;
					if (bottom > tallest) tallest = bottom;
				}
				return tallest;
			});
		}
		/** Row container that moves stable pane hosts into the requested DOM order before paint. */
		function PaneRow({ row, ids, hosts, height }) {
			const ref = (0, react.useRef)(null);
			(0, react.useLayoutEffect)(() => {
				const element = ref.current;
				if (element === null) return;
				let cursor = element.firstElementChild;
				for (const id of ids) {
					const host = hosts.get(id);
					if (host === void 0) continue;
					if (host !== cursor) element.insertBefore(host, cursor);
					cursor = host.nextElementSibling;
				}
			}, [hosts, ids]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref,
				"data-ms-row": row,
				style: {
					display: "flex",
					gap: 0,
					alignItems: "stretch",
					overflow: "auto",
					minHeight: 0,
					height,
					flexShrink: 0
				}
			});
		}
		/** One resizable, row-movable pane frame. */
		function ResizablePane({ sessionId, title, cwd, row, defaultSize, rowHeight, session, directory, permissionOptions, onClose, onOpenSingle, children }) {
			const persisted = (0, react.useSyncExternalStore)(subscribePanes, () => getPaneSize(sessionId), () => void 0);
			const frameRef = (0, react.useRef)(null);
			const dragRef = (0, react.useRef)(null);
			const liveRef = (0, react.useRef)(null);
			const [live, setLive] = (0, react.useState)(null);
			const effectiveSize = live ?? persisted ?? defaultSize;
			const top = live?.top ?? persisted?.top ?? 0;
			const size = live !== null ? live : {
				...effectiveSize,
				height: Math.min(effectiveSize.height, rowHeight - top)
			};
			const axisUsesLeft = (axis) => axis === "w" || axis === "nw" || axis === "sw";
			const axisUsesRight = (axis) => axis === "e" || axis === "ne" || axis === "se";
			const axisUsesTop = (axis) => axis === "n" || axis === "ne" || axis === "nw";
			const axisUsesBottom = (axis) => axis === "s" || axis === "se" || axis === "sw";
			const nextSize = (clientX, clientY) => {
				const start = dragRef.current;
				if (start === null) return null;
				let width = start.width;
				let height = start.height;
				let top = start.top;
				let prevWidth;
				if (axisUsesRight(start.axis)) width = Math.max(360, start.width + clientX - start.x);
				else if (axisUsesLeft(start.axis)) {
					if (start.prevElement !== void 0 && start.prevWidth !== void 0) {
						const delta = start.x - clientX;
						width = Math.max(360, start.width + delta);
						prevWidth = Math.max(360, start.prevWidth - delta);
					} else width = Math.max(360, start.width + clientX - start.x);
				}
				if (axisUsesTop(start.axis)) {
					const deltaY = clientY - start.y;
					const maxTop = start.top + start.height - 280;
					top = Math.max(0, Math.min(start.top + deltaY, maxTop));
					height = start.top + start.height - top;
				} else if (axisUsesBottom(start.axis)) height = Math.max(280, start.height + clientY - start.y);
				return {
					size: {
						width,
						height,
						...top === 0 ? {} : { top }
					},
					prevWidth
				};
			};
			const startResize = (event, axis) => {
				event.preventDefault();
				event.stopPropagation();
				const frame = frameRef.current;
				if (frame === null) return;
				const rect = frame.getBoundingClientRect();
				const top = parseFloat(frame.style.marginTop || "0") || 0;
				const start = {
					pointerId: event.pointerId,
					axis,
					x: event.clientX,
					y: event.clientY,
					width: rect.width,
					height: rect.height,
					top
				};
				if (axisUsesLeft(axis)) {
					const prev = frame.parentElement?.previousElementSibling?.querySelector("[data-ms-pane]");
					if (prev instanceof HTMLDivElement && prev.getAttribute("data-ms-pane") !== null) {
						const prevSessionId = prev.getAttribute("data-ms-session");
						if (prevSessionId !== null) {
							const prevRect = prev.getBoundingClientRect();
							start.prevElement = prev;
							start.prevSessionId = prevSessionId;
							start.prevPersisted = getPaneSize(prevSessionId);
							start.prevWidth = prevRect.width;
							start.prevHeight = prevRect.height;
						}
					}
				}
				dragRef.current = start;
				liveRef.current = {
					width: rect.width,
					height: rect.height,
					...top === 0 ? {} : { top }
				};
				setLive(liveRef.current);
				event.currentTarget.setPointerCapture(event.pointerId);
			};
			const moveResize = (event) => {
				if (dragRef.current === null || dragRef.current.pointerId !== event.pointerId) return;
				if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
				const next = nextSize(event.clientX, event.clientY);
				if (next === null) return;
				liveRef.current = next.size;
				setLive(next.size);
				if (next.prevWidth !== void 0 && dragRef.current.prevElement !== void 0) dragRef.current.prevElement.style.width = `${next.prevWidth}px`;
			};
			const finishResize = (event, commit) => {
				const start = dragRef.current;
				if (start === null || start.pointerId !== event.pointerId) return;
				const next = commit ? liveRef.current : null;
				dragRef.current = null;
				liveRef.current = null;
				if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
				const prevElement = start.prevElement;
				const prevWidth = prevElement === void 0 ? void 0 : parseFloat(prevElement.style.width || "0");
				if (prevElement !== void 0) prevElement.style.width = "";
				if (commit && next !== null && (next.width !== start.width || next.height !== start.height || (next.top ?? 0) !== start.top)) setPaneSize(sessionId, next);
				if (commit && prevElement !== void 0 && start.prevSessionId !== void 0 && prevWidth !== void 0 && Number.isFinite(prevWidth) && prevWidth !== start.prevWidth) {
					const prevPersisted = start.prevPersisted;
					setPaneSize(start.prevSessionId, {
						width: prevWidth,
						height: prevPersisted?.height ?? start.prevHeight ?? 280,
						...prevPersisted?.top === void 0 ? {} : { top: prevPersisted.top }
					});
				}
				setLive(null);
			};
			const startPaneDrag = (event) => {
				if (event.target instanceof Element && event.target.closest("button") !== null) {
					event.preventDefault();
					return;
				}
				event.dataTransfer.setData(PANE_DRAG_MIME, sessionId);
				event.dataTransfer.effectAllowed = "move";
				const frame = frameRef.current;
				if (frame !== null) {
					const rect = frame.getBoundingClientRect();
					event.dataTransfer.setDragImage(frame, event.clientX - rect.left, event.clientY - rect.top);
				}
			};
			const edgeStyle = {
				position: "absolute",
				zIndex: 2,
				touchAction: "none"
			};
			const topCornerStyle = {
				position: "absolute",
				zIndex: 3,
				touchAction: "none",
				width: 14,
				height: 6
			};
			const bottomCornerStyle = {
				position: "absolute",
				zIndex: 3,
				touchAction: "none",
				width: 20,
				height: 20
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: frameRef,
				"data-ms-pane": true,
				"data-ms-session": sessionId,
				"data-ms-row": row,
				"data-ms-resizing": live !== null || void 0,
				style: {
					width: size.width,
					height: size.height,
					marginTop: top,
					boxSizing: "border-box",
					flexShrink: 0,
					border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
					borderRadius: 0,
					background: "var(--dsw-alias-bg-layer-1, #fff)",
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
					position: "relative",
					userSelect: live !== null ? "none" : void 0,
					boxShadow: "0 1px 2px rgba(0, 0, 0, 0.06)"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						"data-ms-row-handle": true,
						style: {
							display: "flex",
							alignItems: "center",
							gap: 6,
							padding: "4px 8px",
							borderBottom: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
							background: "color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 93%, #000)",
							flexShrink: 0,
							minHeight: 30,
							boxSizing: "border-box",
							overflow: "hidden"
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
								title: cwd === void 0 ? title : `${title}\n${cwd}`,
								style: {
									fontSize: 12,
									fontWeight: 600,
									color: "var(--dsw-alias-state-business-primary, #4176e6)",
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap",
									minWidth: 48,
									flex: "0 1 auto",
									maxWidth: 200
								},
								children: title
							}),
							session !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PaneToolbar, {
								session,
								directory,
								permissionOptions
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								draggable: true,
								"data-ms-drag-handle": true,
								title: "拖动可在行间移动",
								onDragStart: startPaneDrag,
								style: {
									cursor: "grab",
									color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
									fontSize: 12,
									letterSpacing: 1,
									flexShrink: 0,
									userSelect: "none",
									padding: "0 2px"
								},
								children: "⠿"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
								flex: 1,
								minWidth: 4
							} }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"data-ms-open-single": true,
								"aria-label": `Open ${title} in single conversation view`,
								title: "在单会话视图中打开",
								onClick: onOpenSingle,
								style: {
									border: 0,
									background: "transparent",
									color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
									cursor: "pointer",
									fontSize: 14,
									lineHeight: 1,
									padding: 2,
									flexShrink: 0
								},
								children: "⤢"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-label": `Close ${title}`,
								onClick: onClose,
								style: {
									border: 0,
									background: "transparent",
									color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
									cursor: "pointer",
									fontSize: 16,
									lineHeight: 1,
									padding: 2,
									flexShrink: 0
								},
								children: "×"
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: {
							flex: 1,
							minHeight: 0
						},
						children
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-edge": "e",
						"aria-hidden": "true",
						onPointerDown: (event) => startResize(event, "e"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							...edgeStyle,
							top: 8,
							bottom: 8,
							right: 0,
							width: 8,
							cursor: "ew-resize"
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-edge": "w",
						"aria-hidden": "true",
						onPointerDown: (event) => startResize(event, "w"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							...edgeStyle,
							top: 8,
							bottom: 8,
							left: 0,
							width: 8,
							cursor: "ew-resize"
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-edge": "s",
						"aria-hidden": "true",
						onPointerDown: (event) => startResize(event, "s"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							...edgeStyle,
							left: 8,
							right: 8,
							bottom: 0,
							height: 8,
							cursor: "ns-resize"
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-edge": "n",
						"aria-hidden": "true",
						onPointerDown: (event) => startResize(event, "n"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							...edgeStyle,
							left: 8,
							right: 8,
							top: 0,
							height: 8,
							cursor: "ns-resize"
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-corner": true,
						"data-ms-resize-axis": "nw",
						"aria-label": `Resize ${title} from top-left`,
						title: `Resize ${title} from top-left`,
						onPointerDown: (event) => startResize(event, "nw"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							...topCornerStyle,
							left: 0,
							top: 0,
							cursor: "nwse-resize"
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-corner": true,
						"data-ms-resize-axis": "ne",
						"aria-label": `Resize ${title} from top-right`,
						title: `Resize ${title} from top-right`,
						onPointerDown: (event) => startResize(event, "ne"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							...topCornerStyle,
							right: 0,
							top: 0,
							cursor: "nesw-resize"
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-corner": true,
						"data-ms-resize-axis": "sw",
						"aria-label": `Resize ${title} from bottom-left`,
						title: `Resize ${title} from bottom-left`,
						onPointerDown: (event) => startResize(event, "sw"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							...bottomCornerStyle,
							left: 0,
							bottom: 0,
							cursor: "nesw-resize"
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						"data-ms-resize-handle": true,
						"data-ms-resize-axis": "se",
						"aria-label": `Resize ${title}`,
						title: `Resize ${title}`,
						onPointerDown: (event) => startResize(event, "se"),
						onPointerMove: moveResize,
						onPointerUp: (event) => finishResize(event, true),
						onPointerCancel: (event) => finishResize(event, false),
						style: {
							position: "absolute",
							right: 0,
							bottom: 0,
							width: 22,
							height: 22,
							cursor: "nwse-resize",
							touchAction: "none",
							zIndex: 3
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							style: {
								position: "absolute",
								right: 4,
								bottom: 4,
								width: 12,
								height: 12,
								borderRight: "2px solid var(--dsw-alias-border-l3, #a8b0b8)",
								borderBottom: "2px solid var(--dsw-alias-border-l3, #a8b0b8)",
								borderRadius: "0 0 4px 0"
							}
						})
					})
				]
			});
		}
		const StableMiniChatPane = react.default.memo(MiniChatPane);
		/** Pane frame rendered into a stable host that can move between row containers. */
		function PortalPane({ sessionId, title, cwd, row, defaultSize, rowHeight, session, chat, sessionStatus, directory, listCommands, permissionOptions, openInMain }) {
			const close = (0, react.useCallback)(() => {
				removePane(sessionId);
			}, [sessionId]);
			const openSingle = (0, react.useCallback)(() => {
				openInMain(sessionId);
			}, [openInMain, sessionId]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ResizablePane, {
				sessionId,
				title,
				cwd,
				row,
				defaultSize,
				rowHeight,
				session,
				directory,
				permissionOptions,
				onClose: close,
				onOpenSingle: openSingle,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StableMiniChatPane, {
					sessionId,
					session,
					chat,
					sessionStatus,
					directory,
					listCommands,
					permissionOptions,
					openInMain: openSingle
				})
			});
		}
		/** 多窗口控制台页面：按行排布的多窗口布局。 */
		/** 主区域载体：和「每日汇总」一样是普通面板，切走即隐藏。 */
		function MultiSessionMainPanel(props) {
			if (typeof props.useSessions !== "function" || typeof props.getSession !== "function") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				style: {
					padding: 24,
					color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
					fontSize: 13
				},
				children: "当前外壳没有向主面板提供会话数据源，无法显示多窗口控制台。"
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MultiSessionPage, { ...props });
		}
		function MultiSessionPage({ useSessions, getSession, getChat, getSessionStatus, getModelDirectory, listCommands, listPermissionOptions, openInMain }) {
			const sessions = useSessions((s) => s);
			/** Process-wide permission presets, loaded once for every pane toolbar. */
			const [permissionOptions, setPermissionOptions] = (0, react.useState)([]);
			(0, react.useEffect)(() => {
				let cancelled = false;
				listPermissionOptions().then((options) => {
					if (!cancelled) setPermissionOptions(options);
				});
				return () => {
					cancelled = true;
				};
			}, [listPermissionOptions]);
			const paneRevision = (0, react.useSyncExternalStore)(subscribePanes, getPaneRevision, () => 0);
			const panes = (0, react.useSyncExternalStore)(subscribePanes, getPanes, getPanes);
			const gridRef = (0, react.useRef)(null);
			const paneHostsRef = (0, react.useRef)(/* @__PURE__ */ new Map());
			const [viewport, setViewport] = (0, react.useState)(null);
			const availableIds = (0, react.useMemo)(() => sessions.ids.filter((id) => !panes.includes(id)), [sessions.ids, panes]);
			const [pickerOpen, setPickerOpen] = (0, react.useState)(false);
			(0, react.useEffect)(() => {
				const grid = gridRef.current;
				if (grid === null) return;
				const measure = () => {
					setViewport({
						width: grid.clientWidth,
						height: grid.clientHeight
					});
				};
				measure();
				const observer = new ResizeObserver(measure);
				observer.observe(grid);
				return () => {
					observer.disconnect();
				};
			}, []);
			(0, react.useEffect)(() => {
				if (viewport === null || panes.length === 0) return;
				reflowRows(viewport.width);
			}, [
				paneRevision,
				panes,
				viewport
			]);
			for (const id of panes) {
				if (paneHostsRef.current.has(id)) continue;
				const host = document.createElement("div");
				host.dataset.msPaneHost = id;
				host.style.display = "contents";
				paneHostsRef.current.set(id, host);
			}
			(0, react.useEffect)(() => {
				const active = new Set(panes);
				for (const [id, host] of paneHostsRef.current) {
					if (active.has(id)) continue;
					host.remove();
					paneHostsRef.current.delete(id);
				}
			}, [panes]);
			const rowMap = /* @__PURE__ */ new Map();
			for (const id of panes) {
				const row = getPaneRow(id);
				const list = rowMap.get(row) ?? [];
				list.push(id);
				rowMap.set(row, list);
			}
			const rowNumbers = [...rowMap.keys()].sort((left, right) => left - right);
			const rowCount = rowNumbers.length;
			const rowIdsByNumber = rowNumbers.map((row) => rowMap.get(row) ?? []);
			const rowHeights = desiredRowHeights(rowIdsByNumber, viewport);
			const rowLayout = /* @__PURE__ */ new Map();
			rowNumbers.forEach((row, index) => {
				const ids = rowIdsByNumber[index] ?? [];
				rowLayout.set(row, {
					defaultSize: rowDefaultSize(ids.length, viewport, rowCount),
					height: rowHeights[index] ?? FALLBACK_PANE_SIZE.height
				});
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					padding: "0 24px 24px",
					boxSizing: "border-box",
					fontFamily: "var(--dsw-font-family, system-ui, sans-serif)",
					height: "100%",
					minHeight: 0,
					background: "var(--dsw-alias-bg-base, #fff)",
					color: "var(--dsw-alias-label-primary, #1f2328)",
					overflow: "hidden"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: DROP_PREVIEW_CSS }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: PICKER_CSS }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							position: "relative",
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-end",
							height: 38,
							boxSizing: "border-box",
							flexShrink: 0,
							marginBottom: 6
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							"data-ms-add-pane": true,
							"aria-label": "添加窗口",
							title: "添加窗口",
							onClick: () => setPickerOpen((open) => !open),
							style: {
								width: 28,
								height: 28,
								display: "inline-flex",
								alignItems: "center",
								justifyContent: "center",
								padding: 0,
								border: "none",
								borderRadius: "var(--dsw-radius-sm, 6px)",
								background: "transparent",
								color: "var(--dsw-alias-label-secondary, #6b6f76)",
								cursor: "pointer",
								fontSize: 18,
								lineHeight: 1,
								flex: "none"
							},
							children: "+"
						}), pickerOpen && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							onClick: () => setPickerOpen(false),
							style: {
								position: "fixed",
								inset: 0,
								zIndex: 30
							}
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							"data-ms-session-picker": true,
							style: {
								position: "absolute",
								top: 32,
								right: 0,
								zIndex: 31,
								minWidth: 260,
								maxWidth: 380,
								maxHeight: 320,
								overflowY: "auto",
								padding: 4,
								borderRadius: 8,
								border: "1px solid var(--dsw-alias-border-l2, #d0d7de)",
								background: "var(--dsw-alias-bg-layer-1, #fff)",
								boxShadow: "0 12px 32px rgba(0, 0, 0, 0.18)"
							},
							children: availableIds.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								style: {
									padding: "8px 10px",
									fontSize: 12,
									color: "var(--dsw-alias-label-primary-dimmed, #656d76)"
								},
								children: "没有可添加的会话"
							}) : availableIds.map((id) => {
								const summary = sessions.byId[id];
								const label = summary?.title ?? summary?.displayTitle ?? id;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									"data-ms-session-row": true,
									onClick: () => {
										addPane(id);
										setPickerOpen(false);
									},
									style: {
										display: "block",
										width: "100%",
										textAlign: "left",
										padding: "7px 10px",
										border: 0,
										borderRadius: 6,
										background: "transparent",
										color: "inherit",
										cursor: "pointer",
										fontSize: 12,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									},
									children: label
								}, id);
							})
						})] })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: gridRef,
						"data-ms-grid": true,
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 0,
							flex: 1,
							minHeight: 0,
							overflowY: "auto",
							overflowX: "hidden"
						},
						children: [panes.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							style: {
								color: "var(--dsw-alias-label-primary-dimmed, #656d76)",
								margin: 0
							},
							children: "将左侧边栏中的对话拖到这里，即可开始多窗口视图。"
						}) : rowNumbers.map((row, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PaneRow, {
							row,
							ids: rowIdsByNumber[index] ?? [],
							hosts: paneHostsRef.current,
							height: rowLayout.get(row)?.height ?? FALLBACK_PANE_SIZE.height
						}, row)), panes.map((sessionId) => {
							const host = paneHostsRef.current.get(sessionId);
							if (host === void 0) return null;
							const row = getPaneRow(sessionId);
							const layout = rowLayout.get(row);
							const summary = sessions.byId[sessionId];
							return (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PortalPane, {
								sessionId,
								title: summary?.title ?? summary?.displayTitle ?? sessionId,
								cwd: summary?.cwd,
								row,
								defaultSize: layout?.defaultSize ?? FALLBACK_PANE_SIZE,
								rowHeight: layout?.height ?? FALLBACK_PANE_SIZE.height,
								session: getSession(sessionId),
								chat: getChat(sessionId),
								sessionStatus: getSessionStatus(),
								directory: getModelDirectory(sessionId),
								listCommands,
								permissionOptions,
								openInMain
							}), host, sessionId);
						})]
					})
				]
			});
		}
		// src/client/navigation.ts
		/** 创建一个插件生命周期内的导航控制器。 */
		function createMultiSessionNavigation() {
			let open = false;
			return {
				open: () => {
					open = true;
				},
				close: () => {
					open = false;
				},
				isOpen: () => open
			};
		}
		// src/client/index.ts
		const PAGE_ID = "multiple-session";
		/**
		* Services this plugin reads through proxies.
		*
		* Cordis evaluates nested service reads of a called service against the
		* CALLER's fiber, so the dotted Remote namespaces consumed indirectly through
		* the Model Directory (`remote.session`) and the permission catalog
		* (`remote.permissionPresets`) must be declared here as well.
		*/
		const inject = [
			"slots",
			"layout",
			"sessions",
			"modelDirectories",
			"remote",
			"remote.commands",
			"remote.session",
			"remote.permissionPresets"
		];
		/**
		* A drop belongs to an open grid, the legacy center, or the current center column.
		*
		* Four shell generations are recognised, tried from the most specific to the
		* most generic so a drop is still accepted when one generation's anchor is
		* absent:
		*  - an open multi-session grid owns the drop;
		*  - the pre-0.1.1 shell's `centerSurface` class;
		*  - the 0.1.1-era `[data-slot="conversation"]` inside a collapsible center;
		*  - the 0.1.5-era `[data-dsh-center-col]` conversation column;
		*  - the 0.2 shell, where the conversation root sits in
		*    `[data-slot="main.conversation"]` and the centre column is that slot's
		*    nearest rendered ancestor (the slot element itself is `display: contents`
		*    and therefore has no box).
		*/
		function dropSurface(target) {
			if (!(target instanceof Element)) return null;
			const grid = target.closest("[data-ms-grid]");
			if (grid !== null) return grid;
			const legacy = target.closest("[class*=\"centerSurface\"]");
			if (legacy !== null) return legacy;
			const conversation = target.closest("[data-phase]");
			if (conversation === null) return null;
			const collapsibleCenter = conversation.closest("[data-slot=\"conversation\"]")?.parentElement;
			if (collapsibleCenter instanceof HTMLElement && collapsibleCenter.parentElement?.hasAttribute("data-details-collapsed") === true) return collapsibleCenter;
			const oldCenter = conversation.closest("[data-dsh-center-col]");
			if (oldCenter !== null) return oldCenter;
			const center = conversation.closest("[data-slot=\"main\"]")?.parentElement;
			return center instanceof HTMLElement && center.clientWidth > 0 ? center : null;
		}
		function gridRowElement(grid, row) {
			return grid.querySelector(`:scope > [data-ms-row="${row}"]`);
		}
		/** Horizontal insertion point in one row, expressed as the pane that follows it. */
		function beforeIdForDrop(rowElement, clientX, excludeId) {
			const panes = [...rowElement.querySelectorAll("[data-ms-pane]")];
			for (const pane of panes) {
				const sessionId = pane.getAttribute("data-ms-session");
				if (sessionId === null || sessionId === excludeId) continue;
				const rect = pane.getBoundingClientRect();
				if (clientX < rect.left + rect.width / 2) return sessionId;
			}
		}
		/** Width a pane will claim when it sits on a row: persisted size, else its DOM width. */
		function paneGridWidth(pane, sessionId) {
			const persisted = getPaneSize(sessionId);
			if (persisted !== void 0) return persisted.width;
			return pane.getBoundingClientRect().width;
		}
		/** Whether inserting `draggedId` at `beforeId` fits the row's available width. */
		function rowFitsAfterInsert(rowElement, draggedId, draggedWidth, beforeId) {
			const ids = [];
			for (const pane of rowElement.querySelectorAll("[data-ms-pane]")) {
				const sessionId = pane.getAttribute("data-ms-session");
				if (sessionId === null || sessionId === draggedId) continue;
				if (beforeId === sessionId) ids.push(draggedId);
				ids.push(sessionId);
			}
			if (beforeId === void 0) ids.push(draggedId);
			return ids.reduce((sum, id, index) => {
				if (id === draggedId) return sum + draggedWidth;
				const pane = rowElement.querySelector(`[data-ms-session="${CSS.escape(id)}"]`);
				return sum + (pane === null ? 0 : paneGridWidth(pane, id));
			}, 0 * Math.max(0, ids.length - 1)) <= rowElement.clientWidth + 1;
		}
		/** Row chosen by the drop point; below the last row creates a new row. */
		function rowForDrop(grid, clientY) {
			const rows = [...grid.querySelectorAll(":scope > [data-ms-row]")].sort((left, right) => Number(left.getAttribute("data-ms-row")) - Number(right.getAttribute("data-ms-row")));
			if (rows.length === 0) return 0;
			for (const row of rows) if (clientY < row.getBoundingClientRect().bottom - 12) return Number(row.getAttribute("data-ms-row") ?? 0);
			return Number(rows[rows.length - 1]?.getAttribute("data-ms-row") ?? 0) + 1;
		}
		/** Clear any drag-over row preview class left by a cancelled drag. */
		function clearDropPreview() {
			const grid = document.querySelector("[data-ms-grid]");
			if (grid !== null) {
				delete grid.dataset.msNewRow;
				for (const row of grid.querySelectorAll(":scope > [data-ms-row]")) {
					row.classList.remove("ms-drop-target");
					row.classList.remove("ms-drop-reject");
				}
			}
		}
		function apply(ctx) {
			const navigation = createMultiSessionNavigation();
			const layout = ctx.layout;
			const legacyShell = typeof layout.openPrimaryPage === "function";
			/** One identity-stable Chat source per session, so pane subscriptions never churn. */
			const chatSources = /* @__PURE__ */ new Map();
			/**
			* Live Session references held for open panes.
			*
			* DSH 0.2 replaced the implicit `binding(id)` auto-staging of 0.1 with an
			* explicit retain/release ledger: `ctx.sessions.binding()` now only borrows an
			* already-retained generation. A pane therefore retains its session for as
			* long as it is open and drops the reference when the pane closes, which is
			* also what opens the history window (replacing the old internal `open()`
			* bridge).
			*/
			const retained = /* @__PURE__ */ new Map();
			const acquire = (sessionId) => {
				const existing = retained.get(sessionId);
				if (existing !== void 0) return existing;
				try {
					const reference = ctx.sessions.retain(sessionId, { source: "multipleChatPanels" });
					retained.set(sessionId, reference);
					return reference;
				} catch {
					return;
				}
			};
			const release = (sessionId) => {
				const reference = retained.get(sessionId);
				if (reference === void 0) return;
				retained.delete(sessionId);
				chatSources.delete(sessionId);
				try {
					reference.release();
				} catch {}
			};
			const open = () => {
				if (typeof layout.openPrimaryPage === "function") {
					layout.openPrimaryPage(PAGE_ID);
					return;
				}
				if (typeof layout.selectPanel === "function") try {
					layout.selectPanel(PAGE_ID);
					return;
				} catch {}
				navigation.open();
			};
			const close = () => {
				if (typeof layout.closePrimaryPage === "function") {
					layout.closePrimaryPage();
					return;
				}
				if (typeof layout.selectPanel === "function") try {
					layout.selectPanel(null);
					return;
				} catch {}
				navigation.close();
			};
			const pageFace = () => ({
				getSession: (sessionId) => {
					try {
						return acquire(sessionId)?.binding.session;
					} catch {
						return;
					}
				},
				getChat: (sessionId) => {
					const cached = chatSources.get(sessionId);
					if (cached !== void 0) return cached;
					try {
						const uiConversation = ctx.get?.("uiConversation");
						if (uiConversation === void 0) return void 0;
						const sessionBinding = acquire(sessionId)?.binding;
						if (sessionBinding === void 0) return void 0;
						const target = uiConversation.binding(sessionBinding).target("chat");
						const source = {
							getSnapshot: () => target.getSnapshot() ?? EMPTY_CHAT_SNAPSHOT,
							subscribe: (listener) => target.subscribe(listener)
						};
						chatSources.set(sessionId, source);
						return source;
					} catch {
						return;
					}
				},
				getSessionStatus: () => {
					try {
						return (ctx.get?.("uiSession"))?.sessionStatus;
					} catch {
						return;
					}
				},
				getModelDirectory: (sessionId) => {
					try {
						return ctx.modelDirectories.directoryFor(sessionId);
					} catch {
						return;
					}
				},
				listCommands: async (sessionId) => {
					try {
						const result = await ctx.remote.commands.list(sessionId);
						if (!result.ok) return [];
						return result.value.map((command) => ({
							name: command.name,
							description: command.description,
							...command.input?.hint === void 0 ? {} : { hint: command.input.hint }
						}));
					} catch {
						return [];
					}
				},
				listPermissionOptions: async () => {
					try {
						const result = await ctx.remote.permissionPresets.catalog();
						if (!result.ok) return [];
						return result.value.options.map((option) => ({
							value: option.value,
							name: option.name
						}));
					} catch {
						return [];
					}
				},
				openInMain: (sessionId) => {
					const uiWorkspace = ctx.get?.("uiWorkspace");
					if (typeof uiWorkspace?.openSession === "function") uiWorkspace.openSession(sessionId);
					else ctx.sessions.open?.call(ctx.sessions, sessionId);
					close();
				}
			});
			if (legacyShell) {
				ctx.slots.inject("main.page", () => ctx.slots.register({
					name: "main.page",
					key: PAGE_ID,
					inject: pageFace
				}, MultiSessionPage));
				ctx.slots.inject("sidebar.primary.action", () => ctx.slots.register({
					name: "sidebar.primary.action",
					id: PAGE_ID,
					order: 30,
					inject: () => ({
						pageId: PAGE_ID,
						open
					})
				}, MultiSessionNav));
			} else {
				ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
					name: "sidebar.panellist",
					id: PAGE_ID,
					order: 88,
					label: "多窗口控制台"
				}, MultiSessionGlyph));
				ctx.slots.inject("main", () => ctx.slots.register({
					name: "main",
					key: PAGE_ID,
					inject: () => pageFace()
				}, MultiSessionMainPanel));
			}
			ctx.effect(() => {
				const sync = () => {
					const panes = new Set(getPanes());
					for (const sessionId of [...retained.keys()]) if (!panes.has(sessionId)) release(sessionId);
				};
				sync();
				const unsubscribe = subscribePanes(sync);
				return () => {
					unsubscribe();
					for (const sessionId of [...retained.keys()]) release(sessionId);
				};
			}, "dsh-multiple-session: pane retention");
			const onDragOver = (event) => {
				if (dropSurface(event.target) === null) return;
				if (event.dataTransfer === null) return;
				if (!event.dataTransfer.types.includes("text/plain") && !event.dataTransfer.types.includes("application/x-ms-pane")) return;
				event.preventDefault();
				if (!event.dataTransfer.types.includes("application/x-ms-pane")) return;
				const grid = document.querySelector("[data-ms-grid]");
				if (grid === null) return;
				const row = rowForDrop(grid, event.clientY);
				for (const rowElement of grid.querySelectorAll(":scope > [data-ms-row]")) {
					rowElement.classList.remove("ms-drop-target");
					rowElement.classList.remove("ms-drop-reject");
				}
				delete grid.dataset.msNewRow;
				const target = gridRowElement(grid, row);
				if (target === null) {
					grid.dataset.msNewRow = "1";
					return;
				}
				const draggedId = event.dataTransfer.getData(PANE_DRAG_MIME);
				const before = beforeIdForDrop(target, event.clientX, draggedId);
				const draggedPane = document.querySelector(`[data-ms-session="${CSS.escape(draggedId)}"]`);
				if (rowFitsAfterInsert(target, draggedId, draggedPane === null ? getPaneSize(draggedId)?.width ?? 360 : draggedPane.getBoundingClientRect().width, before)) target.classList.add("ms-drop-target");
				else target.classList.add("ms-drop-reject");
			};
			const onDrop = (event) => {
				const surface = dropSurface(event.target);
				if (surface === null) return;
				if (event.dataTransfer === null) return;
				const paneDragged = event.dataTransfer.types.includes(PANE_DRAG_MIME);
				const dragged = paneDragged ? event.dataTransfer.getData(PANE_DRAG_MIME) : event.dataTransfer.getData("text/plain");
				if (dragged === "") return;
				event.preventDefault();
				clearDropPreview();
				const current = (ctx.get?.("uiSession"))?.adapter?.current.getSnapshot().key;
				const grid = document.querySelector("[data-ms-grid]");
				if (grid === null) {
					if (!paneDragged && current !== void 0 && current !== dragged) placePane(current, 0);
					const center = surface.getBoundingClientRect();
					placePane(dragged, 0, current !== void 0 && center !== void 0 && event.clientX < center.left + center.width / 2 ? current : void 0);
					open();
					return;
				}
				const row = rowForDrop(grid, event.clientY);
				const rowElement = gridRowElement(grid, row);
				const before = rowElement === null ? void 0 : beforeIdForDrop(rowElement, event.clientX, dragged);
				if (paneDragged && rowElement !== null) {
					const draggedPane = document.querySelector(`[data-ms-session="${CSS.escape(dragged)}"]`);
					if (!rowFitsAfterInsert(rowElement, dragged, draggedPane === null ? getPaneSize(dragged)?.width ?? 360 : draggedPane.getBoundingClientRect().width, before)) return;
				}
				placePane(dragged, row, before);
			};
			ctx.effect(() => {
				document.addEventListener("dragover", onDragOver);
				document.addEventListener("drop", onDrop);
				document.addEventListener("dragend", clearDropPreview);
				return () => {
					document.removeEventListener("dragover", onDragOver);
					document.removeEventListener("drop", onDrop);
					document.removeEventListener("dragend", clearDropPreview);
				};
			}, "dsh-multiple-session: drag-drop");
		}
		exports.PAGE_ID = PAGE_ID;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map