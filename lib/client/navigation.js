/** 创建一个插件生命周期内的导航控制器。 */
export function createMultiSessionNavigation() {
    let open = false;
    return {
        open: () => { open = true; },
        close: () => { open = false; },
        isOpen: () => open,
    };
}
//# sourceMappingURL=navigation.js.map