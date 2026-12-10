/**
 * dsh-multiple-session 的 host 半。
 *
 * 插件的能力全在浏览器端（见 `src/client/`），host 侧不注入任何服务；
 * 但 cordis 要求插件对象必须带 `apply`，否则条目会在启动时判定为
 * invalid plugin、整条 bundle 激活失败（表现为 Web 端侧栏面板列表消失）。
 */
export const name = 'dsh-multiple-session';
export function apply() {
    // 无 host 侧行为：客户端 bundle 由 dsh.client 声明。
}
//# sourceMappingURL=index.js.map