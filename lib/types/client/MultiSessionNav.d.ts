/** 侧栏入口图标与旧版外壳的一级入口按钮。 */
import React from 'react';
/** 注册侧传入的导航动作。 */
export interface MultiSessionNavInjected {
    readonly pageId: string;
    readonly open: () => void;
}
/** 旧版外壳（`sidebar.primary.action`）传入的属性。 */
export interface MultiSessionNavProps extends MultiSessionNavInjected {
    readonly wide: boolean;
    readonly primaryPage?: string;
}
/** 侧栏面板列表里的图标，规格与其他面板一致。 */
export declare function MultiSessionGlyph({ size }: {
    size?: number;
}): React.JSX.Element;
/** 旧版外壳的一级入口按钮；新版外壳直接用 `sidebar.panellist` 行。 */
export declare function MultiSessionNav({ wide, primaryPage, pageId, open }: MultiSessionNavProps): React.JSX.Element;
